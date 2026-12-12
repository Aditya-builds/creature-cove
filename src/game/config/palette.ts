/** Authored sRGB colors. Rendering converts vertex colors to linear. */
export const PALETTE = {
  skyTop: '#7ec4f6',
  skyMid: '#e5f5ff',
  skyHorizon: '#d4eefb',
  skyWarm: '#ffe3c0',
  sun: '#fff4cc',
  sunGlow: '#ffd59a',
  fog: '#d4eefb',

  waterShallow: '#5fd4d4',
  waterMid: '#2eabc4',
  waterDeep: '#1a7eae',
  waterSand: '#e4d0a0',
  foam: '#f3fffc',

  sand: ['#f7d9aa', '#f0c890', '#e8bc82', '#fbe3bc'],
  grass: ['#8fd56e', '#73c85b', '#9adf78', '#5eaf4c', '#82cc64'],
  forestFloor: ['#4c9848', '#3e8840', '#5aaa50', '#458a44'],
  path: ['#dbb27c', '#d0a46e', '#e4c08c', '#c89862'],
  plaza: ['#f4e7d6', '#e8d8c4', '#f0e2d0', '#dfd0ba'],
  rock: ['#d0bfab', '#bba890', '#ddd0be', '#a8907c'],
  rockDark: ['#8f7564', '#7d6556', '#a08470', '#6e584c'],
  moss: ['#6aaa58', '#7fbe64', '#58964a'],

  trunk: '#a56b43',
  trunkDark: '#8a5736',
  leaf: ['#3fa85a', '#56c46c', '#2f8f4c', '#48b060'],
  leafLight: ['#6ad47e', '#88e090', '#52c068'],
  pine: ['#2b8750', '#217244', '#389e5c', '#1c6840'],
  blossom: ['#f3a3bc', '#f7c0d0', '#e989a8', '#ffd0dc'],
  blossomLeaf: ['#b7e2a4', '#8ed18f', '#c6ebae'],

  cottageCoral: '#f6b6c4',
  roofClay: '#e36a54',
  doorCoral: '#8c4538',
  accentCoral: '#fff8ef',

  cottageButter: '#ffe08a',
  roofTeal: '#3eb6b4',
  doorButter: '#7a4e32',
  accentButter: '#ef6d58',

  cottageLilac: '#d2c2f6',
  roofApricot: '#f39968',
  doorLilac: '#5c4578',
  accentLilac: '#ffe39a',

  trim: '#fff8ef',
  foundation: '#c9ae90',
  window: '#def6ff',
  windowGlow: '#ffd48a',
  knob: '#f0c85a',
  chimney: '#8d5a48',
  chimneyCap: '#6e4638',

  soil: '#b5835a',
  pumpkin: '#f08a3c',
  sprout: '#5cb454',

  wood: '#e8c79a',
  woodDark: '#c49262',
  woodPost: '#a86b42',

  boat: '#ef7464',
  boatTrim: '#fff6ea',
  boatInside: '#f6ddc0',

  blanket: '#f3a4b8',
  cushionA: '#fff6ea',
  cushionB: '#c9b6f2',

  flower: ['#f48fb4', '#ffe073', '#fffdf8', '#c9b3f5', '#ffb07a', '#ff8f8f', '#9ad8ff'],
  bush: ['#3e9a4e', '#4caf60', '#2f8644', '#67b85a', '#348848'],
  reed: '#a3c56a',
  mushroomCap: '#e25b55',
  mushroomStem: '#f4e6d0',
  mushroomCapTan: '#e0a15a',
  shell: ['#fff8f2', '#f6cdc2', '#f3e2c4', '#ffe8a8'],

  lanternPost: '#a86b42',
  lanternHead: '#f6e2b8',
  lanternGlow: '#ffcc66',
  metal: '#8d97a3',

  cloud: '#f8fcff',
  bird: '#f7f5f1',
  birdWing: '#d5dee8',
  beak: '#f0a04a',
  smoke: '#f4f7fb',

  ink: '#5c4636',
  cream: '#fff8ee',
} as const;

export type Palette = typeof PALETTE;
