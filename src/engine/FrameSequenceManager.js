/**
 * FrameSequenceManager
 *
 * Progressive, folder-aware image sequence loader and bounded bitmap cache.
 * - Preloads only the essential initial frames before the experience unlocks.
 * - Lazy-loads remaining folders sequentially (Folder 2 -> 3 -> 4 -> 5) once active.
 * - Maintains a bounded sliding window of decoded ImageBitmaps / Images around the
 *   active frame, releasing distant bitmaps to prevent mobile memory exhaustion.
 */
export class FrameSequenceManager {
  constructor(frames, options = {}) {
    this.frames = frames
    this.totalFrames = frames.length
    this.initialPreloadCount = Math.min(options.initialPreloadCount ?? 6, this.totalFrames)

    const isLowMemoryDevice =
      typeof navigator !== 'undefined' &&
      ((typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4) ||
        (typeof window !== 'undefined' && window.innerWidth < 768))

    this.windowBehind = options.windowBehind ?? (isLowMemoryDevice ? 6 : 12)
    this.windowAhead = options.windowAhead ?? (isLowMemoryDevice ? 8 : 16)
    this.maxConcurrent = options.maxConcurrent ?? (isLowMemoryDevice ? 2 : 3)
    this.supportsBitmap = typeof createImageBitmap === 'function'

    this.cache = new Map() // index -> { kind: 'bitmap'|'image', resource, width, height }
    this.inFlight = new Map() // index -> AbortController
    this.failed = new Set()
    this.retryCount = new Map()
    this.activeFolderQueueAllowed = false
    this.currentFocusIndex = 0
    this.disposed = false
    this.onFrameReady = options.onFrameReady || null
  }

  async preloadInitial(onProgress) {
    if (this.totalFrames === 0) {
      onProgress?.(1, 0, 0)
      return { loaded: 0, errors: 0 }
    }

    let completed = 0
    let errors = 0
    const count = this.initialPreloadCount

    const tasks = []
    for (let i = 0; i < count; i += 1) {
      tasks.push(
        this.loadFrame(i).then((ok) => {
          if (!ok) errors += 1
          completed += 1
          onProgress?.(completed / count, completed, count)
        }),
      )
    }

    await Promise.all(tasks)
    return { loaded: completed - errors, errors }
  }

  activateLazyFolders() {
    if (this.disposed) return
    this.activeFolderQueueAllowed = true
    this.scheduleWindow(this.currentFocusIndex)
  }

  setFocusIndex(index) {
    if (this.disposed || this.totalFrames === 0) return
    const clamped = Math.max(0, Math.min(this.totalFrames - 1, Math.round(index)))
    this.currentFocusIndex = clamped
    this.scheduleWindow(clamped)
  }

  scheduleWindow(centerIndex) {
    if (this.disposed || this.totalFrames === 0) return

    const start = Math.max(0, centerIndex - this.windowBehind)
    const end = Math.min(this.totalFrames - 1, centerIndex + this.windowAhead)

    // Release distant decoded frames to keep GPU/RAM footprint small
    for (const [idx, entry] of this.cache.entries()) {
      const isPinned = idx === 0
      if (!isPinned && (idx < start - 3 || idx > end + 3)) {
        this.releaseEntry(entry)
        this.cache.delete(idx)
      }
    }

    // Build priority queue: current frame first, then forward lookahead, then behind
    const candidates = []
    candidates.push(centerIndex)
    for (let offset = 1; offset <= this.windowAhead; offset += 1) {
      if (centerIndex + offset < this.totalFrames) candidates.push(centerIndex + offset)
      if (centerIndex - offset >= start) candidates.push(centerIndex - offset)
    }

    // If lazy folder loading is active and the immediate window is satisfied,
    // steadily warm upcoming folders in strict 1 -> 2 -> 3 -> 4 -> 5 order
    // within memory limits (never exceeding window size).
    if (this.activeFolderQueueAllowed) {
      for (let idx = end + 1; idx < Math.min(this.totalFrames, end + 6); idx += 1) {
        candidates.push(idx)
      }
    }

    for (const idx of candidates) {
      if (this.inFlight.size >= this.maxConcurrent) break
      if (this.cache.has(idx) || this.inFlight.has(idx)) continue
      if (this.failed.has(idx) && (this.retryCount.get(idx) || 0) >= 2) continue
      // Before lazy activation, only allow initialPreloadCount frames
      if (!this.activeFolderQueueAllowed && idx >= this.initialPreloadCount) continue
      this.loadFrame(idx)
    }
  }

  async loadFrame(index) {
    if (this.disposed) return false
    if (this.cache.has(index)) return true
    if (this.inFlight.has(index)) return false

    const frame = this.frames[index]
    if (!frame) return false

    const controller = new AbortController()
    this.inFlight.set(index, controller)

    try {
      let entry = null

      if (this.supportsBitmap) {
        const response = await fetch(frame.src, {
          signal: controller.signal,
          cache: 'force-cache',
        })
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} loading ${frame.src}`)
        }
        const blob = await response.blob()
        if (this.disposed) return false
        const bitmap = await createImageBitmap(blob)
        if (this.disposed) {
          bitmap.close()
          return false
        }
        entry = {
          kind: 'bitmap',
          resource: bitmap,
          width: bitmap.width,
          height: bitmap.height,
        }
      } else {
        const img = await new Promise((resolve, reject) => {
          const el = new Image()
          el.decoding = 'async'
          el.onload = () => {
            if (typeof el.decode === 'function') {
              el.decode().then(() => resolve(el)).catch(() => resolve(el))
            } else {
              resolve(el)
            }
          }
          el.onerror = () => reject(new Error(`Image load error for ${frame.src}`))
          el.src = frame.src
        })
        if (this.disposed) return false
        entry = {
          kind: 'image',
          resource: img,
          width: img.naturalWidth,
          height: img.naturalHeight,
        }
      }

      this.cache.set(index, entry)
      this.failed.delete(index)
      this.onFrameReady?.(index)
      return true
    } catch (err) {
      if (err?.name !== 'AbortError') {
        this.failed.add(index)
        this.retryCount.set(index, (this.retryCount.get(index) || 0) + 1)
      }
      return false
    } finally {
      this.inFlight.delete(index)
      if (!this.disposed) {
        // Trigger next queued item if needed
        queueMicrotask(() => this.scheduleWindow(this.currentFocusIndex))
      }
    }
  }

  getDrawable(index) {
    const exact = this.cache.get(index)
    if (exact) return { entry: exact, resolvedIndex: index, isExact: true }

    // Fallback to nearest cached frame (preferring earlier frame so sequence stays coherent)
    for (let delta = 1; delta < this.totalFrames; delta += 1) {
      if (index - delta >= 0 && this.cache.has(index - delta)) {
        return {
          entry: this.cache.get(index - delta),
          resolvedIndex: index - delta,
          isExact: false,
        }
      }
      if (index + delta < this.totalFrames && this.cache.has(index + delta)) {
        return {
          entry: this.cache.get(index + delta),
          resolvedIndex: index + delta,
          isExact: false,
        }
      }
    }

    return null
  }

  hasErrorsForAll() {
    return this.cache.size === 0 && this.failed.size > 0
  }

  releaseEntry(entry) {
    if (!entry) return
    if (entry.kind === 'bitmap' && typeof entry.resource?.close === 'function') {
      try {
        entry.resource.close()
      } catch {
        // Ignore already-closed bitmap
      }
    }
  }

  dispose() {
    this.disposed = true
    for (const controller of this.inFlight.values()) {
      controller.abort()
    }
    this.inFlight.clear()
    for (const entry of this.cache.values()) {
      this.releaseEntry(entry)
    }
    this.cache.clear()
  }
}
