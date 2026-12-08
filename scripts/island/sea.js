const shore = [
  [18, 73], [29, 65], [32, 52], [46, 48], [54, 33],
  [69, 29], [79, 19], [99, 23], [113, 16], [133, 18],
  [150, 10], [169, 14], [177, 24], [193, 23], [203, 32],
  [225, 31], [239, 41], [241, 52], [255, 59], [265, 78],
  [256, 87], [263, 103], [251, 113], [250, 133], [235, 145],
  [229, 161], [208, 168], [193, 159], [189, 143], [177, 132],
  [181, 119], [169, 105], [176, 95], [190, 86], [187, 76],
  [174, 69], [154, 71], [143, 84], [143, 99], [130, 108],
  [124, 125], [110, 130], [100, 146], [84, 144], [78, 133],
  [65, 130], [60, 120], [51, 116], [46, 105], [29, 103],
  [19, 90],
];

function shoreCrossings(y) {
  const crossings = [];
  for (let i = 0, j = shore.length - 1; i < shore.length; j = i++) {
    const [ax, ay] = shore[j];
    const [bx, by] = shore[i];
    if (ay > y !== by > y) crossings.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
  }
  return crossings.sort((a, b) => a - b);
}

function onLand(x, y) {
  const crossings = shoreCrossings(y);
  for (let i = 0; i < crossings.length; i += 2) {
    if (x >= crossings[i] && x < crossings[i + 1]) return true;
  }
  return false;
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
    const crossings = shoreCrossings(y);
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
