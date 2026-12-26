import sequenceManifest from 'virtual:kolam-sequences'

export const FOLDERS = sequenceManifest.folders || []
export const ALL_FRAMES = FOLDERS.flatMap((folder) => folder.frames)
export const TOTAL_FRAMES = ALL_FRAMES.length
export const FINAL_FRAME = ALL_FRAMES[ALL_FRAMES.length - 1] || null
export const IMAGE_ASPECT_RATIO = 16 / 9
export const NATURAL_WIDTH = 1280
export const NATURAL_HEIGHT = 720

function pickFrame(folderIndex, localIndex) {
  const folder = FOLDERS[folderIndex]
  if (!folder || folder.frames.length === 0) return null
  const clamped = Math.min(Math.max(0, localIndex), folder.frames.length - 1)
  return folder.frames[clamped]
}

export const GALLERY_DESIGNS = [
  {
    id: 'stage-1-outline',
    frame: pickFrame(0, 3),
    stage: 'Stage I · White Rice-Flour',
    title: 'Pulli & Sikku Foundation',
    description:
      'Hand-drawn white rice-flour arcs establish symmetric lotus petals across the freshly washed courtyard.',
  },
  {
    id: 'stage-2-diyas',
    frame: pickFrame(1, 0),
    stage: 'Stage II · Threshold Lamps',
    title: 'Earthen Diyas & Marigold',
    description:
      'Clay oil lamps and fresh blossoms frame the sacred geometry before the first mineral pigments are poured.',
  },
  {
    id: 'stage-2-lotus',
    frame: pickFrame(1, 9),
    stage: 'Stage II · Inner Sanctum',
    title: 'Crimson Lotus Heart',
    description:
      'Vibrant pink and turmeric-gold powders fill the eight central petals with luminous hand-sifted texture.',
  },
  {
    id: 'stage-3-emerald',
    frame: pickFrame(2, 9),
    stage: 'Stage III · Foliate Ring',
    title: 'Emerald Canopy Bloom',
    description:
      'A verdant green ring anchors the lotus core and extends outward into sixteen rhythmic leaf crests.',
  },
  {
    id: 'stage-4-royal',
    frame: pickFrame(3, 9),
    stage: 'Stage IV · Festive Pigments',
    title: 'Saffron, Ochre & Violet',
    description:
      'Layered saffron, marigold yellow, and deep royal purple crown the outer petals with contrasting white borders.',
  },
  {
    id: 'stage-5-celebration',
    frame: pickFrame(4, 9),
    stage: 'Stage V · Grand Offering',
    title: 'Threshold in Full Radiance',
    description:
      'Toran garlands, brass lanterns, and festive sparklers illuminate the finished Ramnad Kolam at the doorway.',
  },
].filter((item) => Boolean(item.frame))

export const CULTURAL_PILLARS = [
  {
    number: '01',
    tamil: 'புள்ளி கோலம்',
    title: 'Sacred Mathematics in Dots',
    body: 'Every Ramnad Kolam begins with a measured constellation of dots (pulli). Continuous lines (kambi) weave around them in symmetrical harmony, symbolizing cosmic order and mindful precision.',
  },
  {
    number: '02',
    tamil: 'அரிசி மாவு',
    title: 'An Offering at Dawn',
    body: 'Traditionally drawn at sunrise with finely ground rice flour, the Kolam welcomes guests into the home while feeding ants, sparrows, and tiny creatures—an everyday gesture of coexistence.',
  },
  {
    number: '03',
    tamil: 'மங்கள அலங்காரம்',
    title: 'Pigments of Celebration',
    body: 'During temple festivals and auspicious mornings, saffron, turmeric, kumkum maroon, and emerald powders transform the threshold into a living tapestry of joy and reverence.',
  },
]
