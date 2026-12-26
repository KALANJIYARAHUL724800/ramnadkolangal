import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const VIRTUAL_MODULE_ID = 'virtual:kolam-sequences'
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_MODULE_ID

const FOLDER_META = [
  {
    folder: '1-every-1s',
    stageNumber: 'I',
    title: 'Sacred Dots & White Outline',
    subtitle: 'Rice-flour lines trace the lotus geometry across the courtyard floor.',
  },
  {
    folder: '2-every-1s',
    stageNumber: 'II',
    title: 'Lamps & Lotus Heart',
    subtitle: 'Earthen diyas are lit as vibrant magenta petals bloom from the center.',
  },
  {
    folder: '3-every-1s',
    stageNumber: 'III',
    title: 'Emerald Ring & Foliage',
    subtitle: 'Deep green mineral powder anchors the mandala in rhythmic balance.',
  },
  {
    folder: '4-every-1s',
    stageNumber: 'IV',
    title: 'Saffron, Marigold & Violet',
    subtitle: 'Warm festival pigments crown the outer petals in auspicious layers.',
  },
  {
    folder: '5-every-1s',
    stageNumber: 'V',
    title: 'Threshold Celebration',
    subtitle: 'Marigold garlands, brass lanterns, and sparklers complete the offering.',
  },
]

function naturalCompare(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
}

function readKolamSequences(rootDir) {
  const imagesRoot = path.resolve(rootDir, 'public', 'images')
  const folders = []
  let globalIndex = 0

  for (let i = 0; i < FOLDER_META.length; i += 1) {
    const meta = FOLDER_META[i]
    const dirPath = path.join(imagesRoot, meta.folder)
    if (!fs.existsSync(dirPath)) continue

    const files = fs
      .readdirSync(dirPath, { withFileTypes: true })
      .filter((entry) => entry.isFile() && /\.(jpe?g)$/i.test(entry.name))
      .map((entry) => entry.name)
      .sort(naturalCompare)

    const frames = files.map((filename, localIndex) => {
      const frame = {
        index: globalIndex,
        folderIndex: i,
        localIndex,
        folder: meta.folder,
        filename,
        src: `/images/${meta.folder}/${filename}`,
      }
      globalIndex += 1
      return frame
    })

    folders.push({
      ...meta,
      folderIndex: i,
      count: frames.length,
      startIndex: frames.length > 0 ? frames[0].index : 0,
      endIndex: frames.length > 0 ? frames[frames.length - 1].index : 0,
      frames,
    })
  }

  return {
    folders,
    totalFrames: globalIndex,
  }
}

function kolamSequencePlugin() {
  let rootDir = process.cwd()

  return {
    name: 'kolam-sequence-manifest',
    configResolved(config) {
      rootDir = config.root
    },
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_ID
      }
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_ID) {
        const data = readKolamSequences(rootDir)
        return `export default ${JSON.stringify(data)};`
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react(), kolamSequencePlugin()],
})
