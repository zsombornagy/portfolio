function createRoadNetwork(landmarks) {
  const roads = [
    [
      [62, 111],
      [harbor.landing.x, harbor.landing.y],
    ],
    [
      [36, 82],
      [43, 66],
      [46, 53],
      [53, 36],
      [62, 28],
      [79, 23],
      [98, 22],
      [116, 23],
      [132, 28],
      [148, 29],
      [164, 26],
      [179, 24],
      [191, 24],
    ],
    [
      [36, 82],
      [50, 82],
      [66, 80],
      [82, 80],
      [101, 81],
      [116, 84],
    ],
    [
      [50, 82],
      [60, 87],
      [79, 89],
      [96, 93],
      [110, 100],
      [121, 110],
      [138, 119],
      [149, 127],
      [165, 135],
      [179, 139],
      [197, 141],
      [213, 141],
      [225, 134],
      [232, 121],
      [238, 110],
    ],
    [
      [121, 110],
      [119, 126],
      [116, 136],
      [111, 145],
    ],
    [
      [36, 82],
      [34, 95],
      [41, 100],
      [54, 103],
      [62, 111],
    ],
  ];
  // Follow the same centerlines used to paint the roads in the terrain images.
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
