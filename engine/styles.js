// engine/styles.js — colour moods + switchable visual styles.
// A MOOD is the lighting situation of a location (day, dusk, night, storm, interiors, void).
// A STYLE re-grades every mood (palette overrides + a lift/gamma/gain colour grade on the final frame + post settings).
// grade: contrast (around mid-grey), sat (saturation), lift/gamma/gain per RGB channel (lift tints shadows, gain tints highlights).
// Scenes must take colours from mood()/S() so a style switch re-themes the whole video.

export const BASE_MOODS = {
  day:          { sky: ['#8fb0d8', '#cfdcea', '#efe3d2'], ambient: '#6f7d96', key: '#fff3dc', rim: '#fff1d6', wall: '#8d8496', floor: '#5f5866', dark: '#2f2a36', practical: '#ffe2a8', grass: '#4f8a55', road: '#5d5a66', fog: '#dfe4f0' },
  golden:       { sky: ['#6b5a8e', '#e89a6a', '#f9d49c'], ambient: '#4a3a50', key: '#ffcf8f', rim: '#ffc68a', wall: '#5a3a34', floor: '#45302a', dark: '#2a1814', practical: '#ffe7b0', grass: '#4d6b3c', road: '#4a3c40', fog: '#f0c49a' },
  dusk:         { sky: ['#3d3360', '#8a5a86', '#e8956b', '#f7cf98'], ambient: '#3b2b3d', key: '#ffc68a', rim: '#ffc68a', wall: '#4a3646', floor: '#3d2c38', dark: '#231a27', practical: '#ffd59a', grass: '#3d5a48', road: '#3a3040', fog: '#c08a8a' },
  night:        { sky: ['#0b1028', '#1d2550', '#3a3570'], ambient: '#1e2444', key: '#c9d4ff', rim: '#a9b8ff', wall: '#262a46', floor: '#1b1e33', dark: '#0f1122', practical: '#ffb860', grass: '#22433a', road: '#24263a', fog: '#3a4270' },
  storm:        { sky: ['#141a33', '#2a3358', '#3d4670'], ambient: '#232a48', key: '#dfe6ff', rim: '#cfd9ff', wall: '#2b3150', floor: '#1c2238', dark: '#0d1020', practical: '#bcd0ff', grass: '#25483e', road: '#232838', fog: '#4a5580' },
  interiorWarm: { sky: ['#c98a74', '#f2b585', '#f7cf98'], ambient: '#4a3646', key: '#ffd59a', rim: '#ffcf8f', wall: '#4f3a40', floor: '#3a2a2e', dark: '#21171c', practical: '#ffd28a', grass: '#3d5a48', road: '#3a3040', fog: '#a87a70' },
  interiorCool: { sky: ['#2a3560', '#5a6aa0'], ambient: '#2a2c48', key: '#cbd6ff', rim: '#b8c6ff', wall: '#2e3150', floor: '#22243a', dark: '#121426', practical: '#9fe0ff', grass: '#22433a', road: '#24263a', fog: '#4a5080' },
  void:         { sky: ['#0a0e1a', '#121a2e'], ambient: '#151c30', key: '#ffffff', rim: '#8fb8e8', wall: '#121a2e', floor: '#0d1322', dark: '#070a12', practical: '#ffd47e', grass: '#1d3a33', road: '#151a28', fog: '#1d2740' },
  // ---- ocean moods (Abyss Studio). Extra keys: water[] (top->bottom), ray, caustic, particle, sun, seaTop, foam, grid ----
  surface:   { sky: ['#bcd9e6', '#93c3d8', '#6fb0cc'], water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], ambient: '#2f7f92', key: '#fff6e0', rim: '#eafcff', wall: '#1d6f82', floor: '#0e4a5c', dark: '#062a38', practical: '#fff1c8', grass: '#3d8a6a', road: '#2a5a66', fog: '#3aa6b6', ray: '#e6fdff', caustic: '#c9f7f3', particle: '#d6f3f5', sun: '#fffaf0', seaTop: '#3fb7c0', foam: '#f4ffff', grid: 'rgba(160,230,240,.08)' },
  midwater:  { sky: ['#a9cfe0', '#7fb6cf', '#5a9fbd'], water: ['#2a8ea3', '#166a82', '#0b3e55', '#051e2e'], ambient: '#1b5a6e', key: '#e8fbff', rim: '#c9f2ff', wall: '#14526a', floor: '#0a3346', dark: '#041c28', practical: '#ffe6b0', grass: '#2f6a5a', road: '#1d4656', fog: '#1f7088', ray: '#bff0f8', caustic: '#a6e8ee', particle: '#a9d9e2', sun: '#f6fdff', seaTop: '#2b9fb2', foam: '#e8fbff', grid: 'rgba(140,210,230,.07)' },
  deep:      { sky: ['#1a3340', '#10242f', '#0a1820'], water: ['#123441', '#0b2330', '#06141d', '#02080d'], ambient: '#0c2230', key: '#dff3ff', rim: '#9fd0e6', wall: '#0b2230', floor: '#06141d', dark: '#02080d', practical: '#fff4d6', grass: '#123a33', road: '#0c1c26', fog: '#0f2a36', ray: '#d2f0ff', caustic: '#5f9fb2', particle: '#7f9fae', sun: '#e8f6ff', seaTop: '#1d4a58', foam: '#cfe8f0', grid: 'rgba(130,190,210,.06)' },
  sunsetSea: { sky: ['#3d3a5e', '#8e6680', '#e9a27c', '#ffe0ae'], water: ['#2c7a83', '#1c525f', '#0f2d3a', '#06151d'], ambient: '#2a3a4a', key: '#ffd9a0', rim: '#ffe2bb', wall: '#244452', floor: '#132c37', dark: '#08161d', practical: '#ffd59a', grass: '#30584a', road: '#2a3440', fog: '#a07a80', ray: '#ffe9c8', caustic: '#f2d2a8', particle: '#f0dcc4', sun: '#fff3d0', seaTop: '#3d8790', foam: '#fff2e0', grid: 'rgba(255,220,180,.06)' },
  nightSea:  { sky: ['#070d1c', '#111c34', '#22304e'], water: ['#123046', '#0b2034', '#061221', '#02070e'], ambient: '#0f1c30', key: '#cfe0ff', rim: '#a9c4ff', wall: '#10203a', floor: '#08132a', dark: '#030810', practical: '#ffd28a', grass: '#123a33', road: '#0e1a2a', fog: '#1a2c48', ray: '#c8dcff', caustic: '#6f8fbf', particle: '#8fa6c8', sun: '#e8efff', seaTop: '#1d3b56', foam: '#d8e6ff', grid: 'rgba(150,180,230,.06)' },
  info:      { sky: ['#123040', '#0b1f2b', '#06121a'], water: ['#0f2a38', '#0a1d28', '#06121a', '#03090e'], ambient: '#0d2230', key: '#ffffff', rim: '#bfe6f2', wall: '#0b1d28', floor: '#08161f', dark: '#03090e', practical: '#f2cf5b', grass: '#123a33', road: '#0c1c26', fog: '#0f2a36', ray: '#d2f0ff', caustic: '#5f9fb2', particle: '#6f8f9e', sun: '#e8f6ff', seaTop: '#1d4a58', foam: '#cfe8f0', grid: 'rgba(150,215,235,.075)' },
  // ---- land / air / city worlds (keys used by engine/worlds.js: sky[], far, mid, near, ground, fog, sun, + per-world extras) ----
  jungle: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#d9ead0', '#9cc79c', '#5a9468'], far: '#6f9f7c', mid: '#3a7050', near: '#1d4630', ground: '#22402a', fog: '#b8d8b8', sun: '#fff6d0', leaf: '#2f7d47', leafLight: '#62b25e', trunk: '#4a3626', accent: '#e8b23a', river: '#4f9f9a', particle: '#fff8d8', ray: '#fff4c8' },
  jungleNight: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#0c1a1a', '#14302a', '#1f4436'], far: '#1c3a30', mid: '#112a22', near: '#08190f', ground: '#0b1a12', fog: '#2c5a4a', sun: '#e8f0ff', leaf: '#123c26', leafLight: '#2a6a44', trunk: '#1e160f', accent: '#b6f06a', river: '#1c4a4a', particle: '#c8ff9a', ray: '#cfe0ff' },
  sky: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#2f6fb8', '#6ea8dc', '#b9daf1', '#eaf4fb'], far: '#7f9e86', mid: '#5f8a6a', near: '#3f6a4a', ground: '#6f8f6a', fog: '#dcebf6', sun: '#fffdf2', cloud: '#ffffff', cloudShade: '#b6cde2', particle: '#ffffff', ray: '#ffffff' },
  skySunset: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#262a58', '#6f5288', '#e48c6c', '#ffd49a'], far: '#5a4a6a', mid: '#3e3550', near: '#2a2238', ground: '#3a3048', fog: '#e8b8a0', sun: '#fff1c8', cloud: '#ffe2c8', cloudShade: '#b07a98', particle: '#ffe8d0', ray: '#ffe2b8' },
  cityDay: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#8fbde2', '#c9e0f0', '#eef4f7'], far: '#a3b4c4', mid: '#74879a', near: '#45525f', ground: '#525a62', road: '#3b4047', fog: '#dfe9f1', sun: '#fffaf0', window: '#d6ecf8', windowOff: '#5d6e7e', lamp: '#fff3d0', accent: '#e8553f', particle: '#ffffff', ray: '#fff8e6' },
  cityDusk: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#2b2d55', '#6a4a7a', '#e0846a', '#ffcf94'], far: '#5c5679', mid: '#3e3b5e', near: '#25243b', ground: '#2b2939', road: '#1f1e2b', fog: '#c08a8a', sun: '#fff1c8', window: '#ffcf7a', windowOff: '#33304a', lamp: '#ffd59a', accent: '#ff6f61', particle: '#ffe8c8', ray: '#ffd9a8' },
  cityNight: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#04071a', '#0e1636', '#1d2954'], far: '#1a2244', mid: '#121934', near: '#0b1025', ground: '#10142a', road: '#0c0f1f', fog: '#2a3460', sun: '#eef2ff', window: '#ffc766', windowOff: '#161d36', lamp: '#ffd28a', accent: '#5fd6ff', particle: '#cfd8ff', ray: '#ffe0a8' },
  desert: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#6fa6d6', '#c8dfea', '#f6e6c6'], far: '#dcae74', mid: '#cc9155', near: '#ab6d37', ground: '#bb7e43', fog: '#f4dfbc', sun: '#fff8e2', rock: '#8a5a36', particle: '#f6dfb8', ray: '#fff4d8' },
  savanna: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#4f78ad', '#e5ad78', '#ffd99e'], far: '#9c7c55', mid: '#c4924d', near: '#7a5a2f', ground: '#b68844', fog: '#f0c99a', sun: '#fff0c4', grass: '#d8a752', tree: '#2a2018', particle: '#ffe2b0', ray: '#ffe6b4' },
  snow: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#6b9ccf', '#b8d4eb', '#eef5fb'], far: '#a7bdd2', mid: '#7f97af', near: '#e9f1f7', ground: '#f2f7fb', fog: '#e6eef6', sun: '#ffffff', snowShade: '#c3d5e6', rock: '#4a5866', particle: '#ffffff', ray: '#ffffff' },
  cave: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#120f0c', '#221b15', '#33291f'], far: '#2c241c', mid: '#1c1712', near: '#0e0b08', ground: '#241c15', fog: '#4a3a2a', sun: '#ffd9a0', accent: '#7fe0d0', rock: '#3a2f25', particle: '#ffe6c0', ray: '#ffdca0' },
  space: { ambient: '#2a3340', key: '#fff3dc', rim: '#fff1d6', wall: '#3a4250', floor: '#2a303a', dark: '#11151c', practical: '#ffd59a', grass: '#4f8a55', road: '#3a3f45', ray: '#fff6d8', particle: '#ffffff', foam: '#ffffff', grid: 'rgba(160,230,240,.08)', water: ['#56c3c8', '#2896a8', '#0f5d75', '#072f40'], seaTop: '#3fb7c0', caustic: '#c9f7f3', sky: ['#02030a', '#070b1f', '#130f30'], far: '#1a1440', mid: '#0e0b26', near: '#06050f', ground: '#1a1a22', fog: '#2a2058', sun: '#ffffff', nebula: ['#6a2a9a', '#1f6aa0'], planet: '#d48a5a', particle: '#ffffff', ray: '#ffffff' },
};

const UI = { card: 'rgba(18,28,48,.94)', cardLine: 'rgba(150,180,230,.25)', text: '#9fb6d8', sub: '#6f84a6', accent: '#ff6f61', gold: '#ffd47e', cream: '#fff1dc', blueprint: '#8fb8e8', bpBg: '#0b1324', good: '#5fd39a' };

const OUI = { card: 'rgba(6,14,20,.92)', cardLine: 'rgba(170,220,235,.25)', text: '#e9f3f6', sub: '#9fb8c2', accent: '#ff5a4f', gold: '#f2cf5b', cream: '#eef6f7', blueprint: '#8fd3e6', bpBg: '#0a1b25', good: '#5fd39a', pill: 'rgba(8,10,14,.92)', you: '#ff7a1a', stamp: '#e2453c' };

export const STYLES = {
  abyss: {
    name: 'Abyss (default ocean explainer)', desc: 'Clean cartoon-documentary look: cut-out creatures with ink outlines, teal-to-black water, god rays, marine snow, crisp white caps labels, gold numbers, coral alarms. Almost no grain.',
    ink: '#0b1216', inkFar: '#1f2c33', feature: '#f4f8f9', rimWidth: 3, ui: OUI,
    grade: { contrast: 1.03, sat: 1.0, lift: [0, 0.004, 0.012], gamma: [1, 1, 1], gain: [1, 1, 1], vignette: 0.42, grain: 0.018, bloom: 0.5 },
    moods: {},
  },
  prehistoric: {
    name: 'Prehistoric Shallows', desc: 'Warmer, sunnier and more saturated: turquoise shallows, peach skies, golden rays. For ancient-ocean / dinosaur-era chapters.',
    ink: '#11100e', inkFar: '#2f2a24', feature: '#fff8ec', rimWidth: 3, ui: { ...OUI, gold: '#ffd166' },
    grade: { contrast: 1.05, sat: 1.12, lift: [0.012, 0.006, 0], gamma: [1.04, 1.02, 0.98], gain: [1.05, 1.01, 0.94], vignette: 0.38, grain: 0.02, bloom: 0.6 },
    moods: { surface: { sky: ['#f2d9b8', '#bcd9df', '#8cc3d4'] } },
  },
  arctic: {
    name: 'Arctic Deep', desc: 'Colder and more desaturated: ice-blue highlights, blue-black shadows. For polar seas, ice holes and the deep.',
    ink: '#0a0f14', inkFar: '#1c2630', feature: '#f2f8ff', rimWidth: 3, ui: { ...OUI, gold: '#ffe08a', accent: '#ff6a5a' },
    grade: { contrast: 1.06, sat: 0.82, lift: [0, 0.01, 0.03], gamma: [0.97, 1.0, 1.05], gain: [0.94, 0.99, 1.08], vignette: 0.5, grain: 0.02, bloom: 0.55 },
    moods: {},
  },

  dusk: {
    name: 'Cinematic Dusk', desc: 'Reference look: mauve-purple shadows, amber key light, cream rim light, soft grain, 2:1 letterbox.',
    ink: '#0e0b12', inkFar: '#2b2333', feature: '#f4efe6', rimWidth: 4, ui: UI,
    grade: { contrast: 1.0, sat: 1.0, lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], vignette: 0.55, grain: 0.055, bloom: 0.55 },
    moods: {},
  },
  midnight: {
    name: 'Midnight Blue', desc: 'Cold navy world, blue-white rim light, sodium-orange practical lights, rain-friendly, higher contrast.',
    ink: '#0a0c16', inkFar: '#232a40', feature: '#eef3ff', rimWidth: 4, ui: { ...UI, accent: '#ff8a5c', gold: '#ffc66e' },
    grade: { contrast: 1.06, sat: 0.8, lift: [0.0, 0.025, 0.09], gamma: [0.92, 0.98, 1.08], gain: [0.84, 0.95, 1.15], vignette: 0.65, grain: 0.06, bloom: 0.7 },
    moods: { dusk: { sky: ['#141a3a', '#2c3470', '#5a5aa0', '#c08aa0'], key: '#d8dcff', rim: '#b8c8ff', wall: '#2a2c4a', floor: '#1e2036' }, golden: { rim: '#ffd6a8' }, interiorWarm: { wall: '#3a3448', sky: ['#5a5a90', '#c09ab0'] } },
  },
  golden: {
    name: 'Golden Hour', desc: 'Warm orange-and-teal daylight, big sun glows, brighter mid-tones, warm cream rim light.',
    ink: '#120c0a', inkFar: '#3a2a26', feature: '#fff6e6', rimWidth: 4.5, ui: { ...UI, card: 'rgba(30,26,40,.92)', accent: '#ff7a4a' },
    grade: { contrast: 1.04, sat: 1.18, lift: [0.035, 0.015, 0.0], gamma: [1.1, 1.04, 0.94], gain: [1.12, 1.02, 0.8], vignette: 0.45, grain: 0.045, bloom: 0.75 },
    moods: { night: { sky: ['#14183a', '#2e2c5a', '#6a4a6a'], rim: '#ffcf9a' }, dusk: { sky: ['#4a3a6a', '#d0786a', '#f2a46a', '#fbd8a0'] } },
  },
  neon: {
    name: 'Neon Noir', desc: 'Deep blacks, magenta + teal two-tone rim lights, glowing signage, strong bloom, cool shadows.',
    ink: '#07060c', inkFar: '#1e1830', feature: '#f6f0ff', rimWidth: 4, ui: { ...UI, card: 'rgba(14,10,28,.94)', cardLine: 'rgba(200,120,255,.3)', text: '#c9a8ff', accent: '#ff4fa3', gold: '#5ff2e8', blueprint: '#7fe8ff' },
    grade: { contrast: 1.15, sat: 1.4, lift: [0.01, 0.0, 0.04], gamma: [1.0, 0.9, 1.06], gain: [1.12, 0.86, 1.18], vignette: 0.7, grain: 0.06, bloom: 0.9 },
    moods: { dusk: { sky: ['#120a2a', '#3a1a5a', '#a03a8a', '#ff7a9a'], rim: '#ff6ac8', key: '#ff8ad0', practical: '#5ff2e8' }, night: { sky: ['#06061a', '#140f3a', '#2a1a5a'], rim: '#5ff2e8', practical: '#ff4fa3' }, interiorWarm: { rim: '#ff7ab8', practical: '#5ff2e8', wall: '#2a1e3a' }, day: { rim: '#7ff0ff' } },
  },
  storybook: {
    name: 'Soft Storybook', desc: 'Lighter pastel palette, lower contrast, lavender shadows, gentle paper grain — friendlier, family tone.',
    ink: '#1a1622', inkFar: '#4a4258', feature: '#fffaf0', rimWidth: 5, ui: { ...UI, card: 'rgba(40,36,60,.9)', accent: '#ff8a7a', gold: '#ffd98a' },
    grade: { contrast: 0.92, sat: 0.92, lift: [0.07, 0.055, 0.085], gamma: [1.12, 1.1, 1.06], gain: [1.06, 1.03, 0.98], vignette: 0.3, grain: 0.07, bloom: 0.45 },
    moods: { night: { sky: ['#2a2f5a', '#4a4f80', '#6a6aa0'], wall: '#3e4266' }, dusk: { sky: ['#6a5a90', '#c08aa8', '#f2b0a0', '#fbe0b8'] } },
  },
};
export const STYLE_IDS = Object.keys(STYLES);
