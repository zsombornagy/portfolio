const shore = [
  [8, 45],
  [15, 36],
  [18, 32],
  [29, 22],
  [34, 19],
  [44, 11],
  [48, 9],
  [61, 8],
  [67, 8],
  [82, 9],
  [87, 9],
  [100, 6],
  [106, 6],
  [121, 7],
  [127, 8],
  [141, 14],
  [146, 15],
  [154, 13],
  [158, 12],
  [168, 7],
  [172, 6],
  [184, 7],
  [188, 8],
  [196, 15],
  [198, 18],
  [200, 29],
  [200, 33],
  [202, 41],
  [203, 44],
  [211, 47],
  [215, 48],
  [223, 46],
  [226, 45],
  [232, 41],
  [234, 40],
  [241, 42],
  [244, 43],
  [250, 50],
  [252, 53],
  [256, 60],
  [257, 63],
  [254, 70],
  [252, 72],
  [242, 77],
  [238, 78],
  [227, 81],
  [223, 81],
  [212, 79],
  [208, 78],
  [198, 72],
  [194, 71],
  [185, 68],
  [181, 68],
  [168, 68],
  [163, 69],
  [153, 72],
  [150, 74],
  [144, 78],
  [143, 80],
  [145, 87],
  [146, 91],
  [150, 102],
  [151, 105],
  [154, 112],
  [155, 115],
  [161, 122],
  [164, 125],
  [177, 130],
  [182, 131],
  [192, 131],
  [196, 130],
  [205, 126],
  [208, 123],
  [215, 114],
  [218, 111],
  [221, 103],
  [224, 100],
  [232, 97],
  [235, 95],
  [242, 88],
  [245, 87],
  [252, 89],
  [255, 90],
  [257, 97],
  [258, 100],
  [255, 105],
  [256, 107],
  [263, 111],
  [266, 113],
  [275, 121],
  [278, 125],
  [280, 134],
  [280, 137],
  [274, 144],
  [272, 147],
  [264, 156],
  [261, 160],
  [254, 171],
  [251, 174],
  [245, 176],
  [242, 177],
  [231, 175],
  [226, 174],
  [216, 169],
  [212, 167],
  [200, 161],
  [194, 160],
  [180, 158],
  [174, 157],
  [160, 154],
  [155, 153],
  [145, 154],
  [141, 155],
  [130, 157],
  [126, 158],
  [117, 161],
  [113, 160],
  [105, 158],
  [102, 156],
  [94, 152],
  [91, 150],
  [86, 145],
  [83, 144],
  [75, 141],
  [72, 140],
  [66, 136],
  [64, 133],
  [62, 125],
  [60, 122],
  [56, 116],
  [54, 114],
  [48, 109],
  [45, 107],
  [34, 104],
  [29, 102],
  [16, 100],
  [12, 98],
  [8, 93],
  [8, 91],
  [11, 84],
  [13, 81],
  [16, 78],
  [16, 76],
  [12, 71],
  [12, 69],
  [14, 62],
  [14, 60],
  [11, 56],
  [10, 54],
  [7, 48],
];

function onLand(x, y) {
  let inside = false;
  for (let i = 0, j = shore.length - 1; i < shore.length; j = i++) {
    const [ax, ay] = shore[i],
      [bx, by] = shore[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

const harbor = {
  landing: { x: 52, y: 118 },
  berth: { x: 43, y: 126 },
  deckOffset: { x: 3, y: -2 },
};

// Pull the chart back while aboard so the whole hull can clear all four coasts.
const seaView = { x: -24, y: -15, width: 336, height: 211 };

function createSeaNavigator() {
  const { x: left, y: top, width, height } = seaView;
  const water = new Uint8Array(width * height);
  // Leave room for the sprite at the chart edges and for the hull along the coast.
  for (let row = 11; row < height - 3; row++) {
    water.fill(1, row * width + 8, (row + 1) * width - 8);
  }
  for (let y = 0; y < 181; y++) {
    const crossings = [];
    for (let i = 0, j = shore.length - 1; i < shore.length; j = i++) {
      const [ax, ay] = shore[j];
      const [bx, by] = shore[i];
      if (ay > y !== by > y) crossings.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
    }
    crossings.sort((a, b) => a - b);
    for (let i = 0; i < crossings.length; i += 2) {
      for (let dy = -2; dy <= 2; dy++) {
        const row = (y - top + dy) * width;
        water.fill(
          0,
          row + Math.ceil(crossings[i]) - left - 7,
          row + Math.ceil(crossings[i + 1]) - left + 7,
        );
      }
    }
  }

  const parents = new Int32Array(water.length);
  const queue = new Int32Array(water.length);
  const directions = [-1, 1, -width, width, -width - 1, -width + 1, width - 1, width + 1];

  function routeTo(ship, target) {
    const x = Math.round(target.x) - left;
    const y = Math.round(target.y) - top;
    if (x < 0 || y < 0 || x >= width || y >= height) return null;
    const end = y * width + x;
    if (!water[end]) return null;
    const start = (Math.round(ship.y) - top) * width + Math.round(ship.x) - left;
    parents.fill(-1);
    queue[0] = start;
    parents[start] = start;
    let count = 1;
    for (let i = 0; i < count && parents[end] === -1; i++) {
      const current = queue[i];
      for (const delta of directions) {
        const next = current + delta;
        if (!water[next] || parents[next] !== -1) continue;
        // A diagonal move must clear both sides of the corner.
        if (Math.abs(delta) > 1 && Math.abs(delta) !== width) {
          const vertical = Math.sign(delta) * width;
          if (!water[current + vertical] || !water[next - vertical]) continue;
        }
        parents[next] = current;
        queue[count++] = next;
      }
    }
    if (parents[end] === -1) return null;
    const route = [];
    for (let cell = end; ; cell = parents[cell]) {
      route.push({ x: left + (cell % width), y: top + Math.floor(cell / width) });
      if (cell === start) break;
    }
    return route.reverse();
  }
  return routeTo;
}
