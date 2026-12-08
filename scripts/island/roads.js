function createRoadNetwork(landmarks) {
  const roads = [
    [
      [52, 118], [62, 111], [66, 101], [59, 93], [50, 82],
      [61, 73], [79, 71], [94, 60], [113, 55], [128, 47],
      [149, 48], [163, 43], [183, 48], [201, 54], [216, 66],
      [224, 79], [216, 99], [222, 114], [216, 130], [214, 148],
    ],
    [[66, 101], [83, 107], [96, 124]],
    [[79, 71], [77, 57], [68, 47]],
    [[113, 55], [119, 41], [126, 33]],
    [[149, 48], [154, 58]],
    [[216, 99], [203, 102], [194, 106]],
  ];
  // Follow the same centerlines used to paint the roads in the terrain image.
  const nodes = new Map();
  function roadNode(x, y) {
    const key = y * 288 + x;
    if (!nodes.has(key)) nodes.set(key, { x, y, links: new Set() });
    return nodes.get(key);
  }
  for (const road of roads) {
    let previous = null;
    for (let i = 1; i < road.length; i++) {
      const [x, y] = road[i - 1],
        [u, v] = road[i],
        length = Math.max(Math.abs(u - x), Math.abs(v - y));
      for (let k = 0; k <= length; k++) {
        const next = roadNode(
          Math.round(x + ((u - x) * k) / length),
          Math.round(y + ((v - y) * k) / length),
        );
        if (previous && previous !== next) {
          previous.links.add(next);
          next.links.add(previous);
        }
        previous = next;
      }
    }
  }
  function nearestRoadNode(x, y) {
    let best = null,
      distance = Infinity;
    for (const n of nodes.values()) {
      const d = (x - n.x) ** 2 + (y - n.y) ** 2;
      if (d <= distance) {
        best = n;
        distance = d;
      }
    }
    return best;
  }
  const landmarkEntrances = landmarks.map(({ x, y }) => nearestRoadNode(x, y + 3));
  function findRoadPath(start, end) {
    const queue = [start],
      parents = new Map([[start, null]]);
    for (let i = 0; i < queue.length && !parents.has(end); i++) {
      for (const next of queue[i].links)
        if (!parents.has(next)) {
          parents.set(next, queue[i]);
          queue.push(next);
        }
    }
    if (!parents.has(end)) return [];
    const path = [];
    for (let n = end; n; n = parents.get(n)) path.push(n);
    return path.reverse();
  }

  return { landmarkEntrances, nearestRoadNode, findRoadPath };
}
