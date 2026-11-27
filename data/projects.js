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
        src: 'assets/images/projects/art-logo-maker/template-library.webp',
        alt: 'A tablet and phone displaying a grid of logo templates.',
      },
      {
        src: 'assets/images/projects/art-logo-maker/logo-categories.webp',
        alt: 'Three overlapping phones showing logo categories and designs.',
      },
      {
        src: 'assets/images/projects/art-logo-maker/design-examples.webp',
        alt: 'Bright Glyphs stationery, poster templates and the mobile graphic editor.',
      },
    ],
    short: 'A native iOS design app I’ve worked on since 2014.',
    role: 'Senior iOS Developer · Logofly · 2014–present',
    body: 'I built and maintain most of Art Logo Maker’s codebase. Since 2014, my work has ranged from image processing and graphics performance to App Store releases. I introduced Swift and SwiftUI into the original Objective-C and UIKit app.',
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
        src: 'assets/images/projects/jerrymaya/cafe-investigation.webp',
        alt: 'Two young detectives meet a woman beside a coffee urn and a locked cabinet.',
      },
      {
        src: 'assets/images/projects/jerrymaya/portrait-gallery.webp',
        alt: 'The detectives explore a staircase beneath a wall of portraits.',
      },
      {
        src: 'assets/images/projects/jerrymaya/suspect-board.webp',
        alt: 'A case board with suspect portraits, crossed-out leads and a mystery silhouette.',
      },
    ],
    short: 'Investigate clues with Jerry and Maya and narrow down the suspects.',
    role: 'Unity Developer · Gro Play',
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
        src: 'assets/images/projects/cook-out/kitchen-counter.webp',
        alt: 'A first-person view across a busy VR kitchen with sandwich ingredients and waiting customers.',
      },
      {
        src: 'assets/images/projects/cook-out/sandwich-order.webp',
        alt: 'A cook reaches across the counter with a sandwich order in progress.',
      },
      {
        src: 'assets/images/projects/cook-out/dinner-service.webp',
        alt: 'A line of colorful fantasy diners waiting at the kitchen window.',
      },
    ],
    short: 'Bringing a VR cooking game to Pico.',
    role: 'Unity Developer · Gro Play / Resolution Games',
    body: 'I helped port Cook-Out to Pico through Gro Play’s collaboration with Resolution Games.',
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
        src: 'assets/images/projects/grow-planet/village-harbor.webp',
        alt: 'A wooden jetty and boat on blue water beside a colorful village.',
      },
      {
        src: 'assets/images/projects/grow-planet/block-dog.webp',
        alt: 'A three-dimensional dog built from blocks in the blue grid editor.',
      },
      {
        src: 'assets/images/projects/grow-planet/garden-program.webp',
        alt: 'A grid of garden plots above a visual programming sequence.',
      },
    ],
    short: 'Explore a village, build with blocks, and program a garden robot.',
    role: 'Unity Developer · Gro Play',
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
        src: 'assets/images/projects/orro-world/meditation-worlds.webp',
        alt: 'Three Orro screens with sound gardens, floating spheres and a guided meditation player.',
      },
      {
        src: 'assets/images/projects/orro-world/cloud-tree.webp',
        alt: 'Pearlescent clouds growing from a branching sculpture above blue water.',
      },
      {
        src: 'assets/images/projects/orro-world/dream-gardens.webp',
        alt: 'Orro’s meditative gardens and pink dreamscape shown on paired phone screens.',
      },
    ],
    short: 'A meditation app with 3D sound gardens, built in Unity.',
    role: 'Sole programmer · Orro World · 2018–2024',
    body: 'From 2018 to 2024, I was the sole programmer on Orro World. I built the systems that let people explore its 3D sound gardens and listen to guided meditations.',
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
        src: 'assets/images/projects/grow-forest/planting-trees.webp',
        alt: 'A small flying character carries soil beside a birch tree on a green hillside.',
      },
      {
        src: 'assets/images/projects/grow-forest/wood-workshop.webp',
        alt: 'Clear tubes loop above a bowl in the wood workshop.',
      },
      {
        src: 'assets/images/projects/grow-forest/forest-home.webp',
        alt: 'A rabbit in a wood-floored house with a bed, chairs and a chest.',
      },
    ],
    short: 'Plant trees and follow the wood from the forest to the workshop.',
    role: 'Unity Developer · Gro Play',
    body: 'I worked on Grow Forest as part of Gro Play’s educational games team.',
    tags: ['Unity', 'C#', 'iOS', 'Android'],
    url: groPlayUrl,
  },
  groPlayGame({
    name: 'Play 123, Alfie Atkins',
    images: [
      {
        src: 'assets/images/projects/play-123/alfie-at-lunch.webp',
        alt: 'Alfie at the kitchen table with a plate of food.',
      },
      {
        src: 'assets/images/projects/play-123/candy-two.webp',
        alt: 'Wrapped sweets arranged in the shape of the number two.',
      },
      {
        src: 'assets/images/projects/play-123/measuring-jugs.webp',
        alt: 'Three graduated measuring jugs with different quantities of liquid.',
      },
    ],
    short: 'Practice counting and measuring in Alfie’s kitchen.',
    body: 'At Gro Play, I worked on this Unity game about everyday maths. Children form numbers with sweets and compare quantities using measuring jugs.',
    motif: '123',
    landmark: { x: 116, y: 81, light: 'pink' },
  }),
  groPlayGame({
    name: 'Find Adventure! Alfie Atkins',
    images: [
      {
        src: 'assets/images/projects/find-adventure/alfies-helicopter.webp',
        alt: 'Alfie pilots a yellow homemade helicopter above an illustrated craft table.',
      },
      {
        src: 'assets/images/projects/find-adventure/vehicle-workshop.webp',
        alt: 'A multicolored homemade vehicle with a propeller in Alfie’s workshop.',
      },
      {
        src: 'assets/images/projects/find-adventure/space-castle.webp',
        alt: 'Alfie’s craft approaches a castle on a red planet in a starry sky.',
      },
    ],
    short: 'Build a vehicle with Alfie and fly it to other worlds.',
    body: 'I worked on this mobile adventure at Gro Play. It moves between Alfie’s craft table, where players assemble a flying machine, and the worlds they visit in it.',
    motif: '☼',
    landmark: { x: 111, y: 142 },
  }),
  groPlayGame({
    name: 'Grow Flowers & Bees',
    images: [
      {
        src: 'assets/images/projects/grow-flowers/flower-designer.webp',
        alt: 'A smiling flower with multicolored petals in the flower designer.',
      },
      {
        src: 'assets/images/projects/grow-flowers/meadow.webp',
        alt: 'A rabbit and a bee among flowers in a green meadow.',
      },
      {
        src: 'assets/images/projects/grow-flowers/garden-title.webp',
        alt: 'Bees hover around the flower-covered Grow Flowers title.',
      },
    ],
    short: 'Design colorful flowers and watch bees visit them.',
    body: 'I was part of the Gro Play team behind this garden game. Children choose the shape and color of petals for flowers that grow in their meadow.',
    motif: '✿',
    landmark: { x: 132, y: 25 },
  }),
];

function groPlayGame({ name, images, short, body, motif, landmark }) {
  return {
    name,
    motif,
    landmark,
    type: 'Games',
    label: 'UNITY · MOBILE GAME',
    images,
    short,
    role: 'Unity Developer · Gro Play',
    body,
    tags: ['Unity', 'C#', 'Mobile'],
    url: groPlayUrl,
  };
}
