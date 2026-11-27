const groPlayUrl = 'https://groplay.com/games-apps/';
// The first image is the cover. Add more { src, alt } entries to enable the gallery.
const projects = [
  {
    name: 'Art Logo Maker',
    motif: 'Aa',
    landmark: { x: 62, y: 108 },
    type: 'iOS',
    label: 'NATIVE iOS · GRAPHICS',
    images: [
      {
        src: 'https://logofly.app/images/1x/3307802075-home-pic_.webp',
        alt: 'Art Logo Maker artwork from Logofly',
      },
    ],
    short: 'A native graphic design app for iOS.',
    role: 'Primary / Senior iOS Developer · Logofly · 2014–present',
    body: 'I built and maintain most of the codebase, from image processing and graphics performance to App Store releases. I’ve gradually introduced Swift and SwiftUI into the original Objective-C and UIKit application.',
    tags: ['Swift', 'SwiftUI', 'Core Image', 'UIKit'],
    url: 'https://logofly.app/',
  },
  {
    name: 'JerryMaya Detective Agency',
    motif: '⌕',
    landmark: { x: 79, y: 20 },
    type: 'Games',
    label: 'UNITY · MOBILE GAME',
    images: [
      {
        src: 'https://groplay.com/wp-content/uploads/2022/07/LasseMajas_JerryMaya-400x225.avif',
        alt: 'JerryMaya Detective Agency game artwork from Gro Play',
      },
    ],
    short: 'An educational mobile game from Gro Play.',
    role: 'Unity Developer / Game Programmer · Gro Play',
    body: 'I contributed to JerryMaya Detective Agency as part of a small multidisciplinary team developing educational games for iOS and Android.',
    tags: ['Unity', 'C#', 'iOS', 'Android'],
    url: groPlayUrl,
  },
  {
    name: 'Cook-Out',
    motif: '◈',
    landmark: { x: 179, y: 136, light: 'lanterns' },
    type: 'VR',
    label: 'VR · PLATFORM PORT',
    images: [
      {
        src: 'https://www.resolutiongames.com/_astro/website-game-header-cookout.DsIOBF1A_Z2rb0OL.webp',
        alt: 'Cook-Out game artwork from Resolution Games',
      },
    ],
    short: 'Bringing a VR cooking game to Pico.',
    role: 'Unity Developer · Gro Play / Resolution Games',
    body: 'I contributed to the Pico port of Cook-Out through Gro Play’s collaboration with Resolution Games.',
    tags: ['Unity', 'VR', 'Pico'],
    url: 'https://www.resolutiongames.com/cookout',
  },
  {
    name: 'Grow Planet',
    motif: '◉',
    landmark: { x: 179, y: 21 },
    type: 'Games',
    label: 'UNITY · EDUCATION',
    images: [
      {
        src: 'https://groplay.com/wp-content/uploads/2021/09/planet-16.9-400x225.avif',
        alt: 'Grow Planet game artwork from Gro Play',
      },
    ],
    short: 'Game development for learning through play.',
    role: 'Unity Developer / Game Programmer · Gro Play',
    body: 'Grow Planet was one of the educational titles I worked on at Gro Play, building mobile experiences in Unity and C#.',
    tags: ['Unity', 'C#', 'Education'],
    url: groPlayUrl,
  },
  {
    name: 'Orro World',
    motif: '◌',
    landmark: { x: 238, y: 107 },
    type: '3D',
    label: 'UNITY · INTERACTIVE 3D',
    images: [
      {
        src: 'https://orroworld.com/new-head-logo.webp',
        alt: 'Orro World logo from the developer',
      },
    ],
    short: 'An interactive 3D meditation and wellness app.',
    role: 'Sole programmer · Orro World · 2018–2024',
    body: 'I implemented the application systems, interactive features, and platform functionality for Orro World’s Unity-based meditation experience.',
    tags: ['Unity', 'C#', 'Interactive 3D'],
    url: 'https://orroworld.com/',
  },
  {
    name: 'Grow Forest',
    motif: '△',
    landmark: { x: 36, y: 79 },
    type: 'Games',
    label: 'UNITY · MOBILE GAME',
    images: [
      {
        src: 'https://groplay.com/wp-content/uploads/2017/06/growforest_feature-400x225.avif',
        alt: 'Grow Forest artwork from Gro Play',
      },
    ],
    short: 'An educational game for mobile devices.',
    role: 'Unity Developer / Game Programmer · Gro Play',
    body: 'I worked on Grow Forest as part of Gro Play’s educational games team. Other credits include Play 123, Alfie Atkins, Find Adventure Alfie Atkins, and Grow Flowers Bees.',
    tags: ['Unity', 'C#', 'iOS', 'Android'],
    url: groPlayUrl,
  },
  groPlayGame({
    name: 'Play 123, Alfie Atkins',
    images: [
      {
        src: 'https://groplay.com/wp-content/uploads/2019/12/alfie123_feature-1-400x225.avif',
        alt: 'Play 123, Alfie Atkins artwork from Gro Play',
      },
    ],
    short: 'Playing with numbers and maths alongside Alfie.',
    motif: '123',
    landmark: { x: 116, y: 81, light: 'pink' },
  }),
  groPlayGame({
    name: 'Find Adventure! Alfie Atkins',
    images: [
      {
        src: 'https://groplay.com/wp-content/uploads/2015/06/splash-169b-720p-1-400x225.avif',
        alt: 'Find Adventure! Alfie Atkins artwork from Gro Play',
      },
    ],
    short: 'Exploring new worlds with Alfie.',
    motif: '☼',
    landmark: { x: 111, y: 142 },
  }),
  groPlayGame({
    name: 'Grow Flowers & Bees',
    images: [
      {
        src: 'https://groplay.com/wp-content/uploads/2014/07/Gro_Flowers_169-720p-400x225.avif',
        alt: 'Grow Flowers & Bees artwork from Gro Play',
      },
    ],
    short: 'An educational mobile game from Gro Play.',
    motif: '✿',
    landmark: { x: 132, y: 25 },
  }),
];

function groPlayGame({ name, images, short, motif, landmark }) {
  return {
    name,
    motif,
    landmark,
    type: 'Games',
    label: 'UNITY · MOBILE GAME',
    images,
    short,
    role: 'Unity Developer / Game Programmer · Gro Play',
    body: 'I contributed to ' + name + ' during my work on educational mobile games at Gro Play.',
    tags: ['Unity', 'C#', 'Mobile'],
    url: groPlayUrl,
  };
}
