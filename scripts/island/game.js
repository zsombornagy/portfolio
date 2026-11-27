function startIsland(projects, { visitedProjects, visitProject, dialog }) {
  const map = document.querySelector('#map');
  const ctx = map.querySelector('canvas').getContext('2d');
  const place = document.querySelector('#place');
  const score = document.querySelector('#score');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stops = projects.map((project) => project.landmark);
  const player = { x: 50, y: 82, facing: 1, steps: 0 };
  let hovered = -1,
    destination = -1,
    route = [],
    clock = 30;

  const { doors, nearest, pathBetween } = createRoadNetwork(stops);
  const draw = createIslandRenderer(ctx, projects, visitedProjects, reduced);
  const reward = document.querySelector('#reward');
  const mapLabel = map.querySelector('.map-label');
  let shownLabel = -2;
  function updateMapLabel() {
    if (shownLabel === hovered) return;
    shownLabel = hovered;
    mapLabel.hidden = hovered < 0;
    if (mapLabel.hidden) return;
    const { x, y } = stops[hovered];
    mapLabel.textContent = projects[hovered].name;
    const left = (x * map.clientWidth) / 288 - mapLabel.offsetWidth / 2;
    mapLabel.style.left =
      Math.max(4, Math.min(map.clientWidth - mapLabel.offsetWidth - 4, left)) + 'px';
    mapLabel.style.top =
      Math.min(((y + 5) * map.clientHeight) / 181, map.clientHeight - mapLabel.offsetHeight - 3) +
      'px';
  }
  new ResizeObserver(() => {
    shownLabel = -2;
    updateMapLabel();
  }).observe(map);
  function updateStatus() {
    const near = stops.findIndex(
      (h) => Math.abs(player.x - h.x) <= 6 && player.y >= h.y + 1 && player.y <= h.y + 8,
    );
    const name = near < 0 ? 'Exploring the island' : projects[near].name;
    const title =
      destination >= 0
        ? 'Walking to ' + projects[destination].name
        : name + (visitedProjects.has(name) ? ' · ✓ Visited' : '');
    if (place.textContent !== title) place.textContent = title;
    const earned = visitedProjects.size === projects.length;
    const progress = visitedProjects.size + ' / ' + projects.length + ' visited';
    if (score.textContent !== progress) score.textContent = progress;
    const hint = earned
      ? 'Captain of The Scope Creep'
      : 'Visit all nine landmarks to earn your own pirate ship.';
    if (reward.textContent !== hint) reward.textContent = hint;
  }
  function travel(end, project = -1) {
    if (!end) return;
    route = pathBetween(route[0] || nearest(player.x, player.y), end);
    destination = project;
    updateStatus();
  }
  function advance(walker, path, distance) {
    while (path.length && distance > 0) {
      const next = path[0],
        dx = next.x - walker.x,
        dy = next.y - walker.y,
        len = Math.hypot(dx, dy);
      if (dx) walker.facing = Math.sign(dx);
      const step = Math.min(len, distance);
      walker.steps += step;
      distance -= step;
      if (step === len) {
        walker.x = next.x;
        walker.y = next.y;
        path.shift();
      } else {
        walker.x += (dx * step) / len;
        walker.y += (dy * step) / len;
      }
    }
  }
  const pirates = ['#fff39a', '#fce67a', '#fff0a4'].map((band, i) => {
    const port = Math.floor(Math.random() * 3) + 3 * i;
    return {
      x: doors[port].x,
      y: doors[port].y,
      port,
      band,
      path: [],
      wait: Math.random() + i * 0.5,
      facing: 1,
      steps: 0,
      speed: 6 + Math.random() * 4,
    };
  });
  function roam(dt) {
    for (const pirate of pirates) {
      if (!pirate.path.length) {
        pirate.wait -= dt;
        if (pirate.wait > 0) continue;
        const next =
          (pirate.port + 1 + Math.floor(Math.random() * (doors.length - 1))) % doors.length;
        pirate.path = pathBetween(doors[pirate.port], doors[next]);
        pirate.port = next;
        pirate.wait = 1.5 + Math.random() * 5;
      }
      advance(pirate, pirate.path, dt * pirate.speed);
    }
  }
  function move(dt) {
    if (!route.length || dialog.open) return;
    advance(player, route, dt * 38);
    if (!route.length && destination >= 0) {
      const arrived = destination;
      destination = -1;
      hovered = -1;
      visitProject(projects[arrived]);
    }
    updateStatus();
  }
  function mapPoint(e) {
    const r = map.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * 288) / r.width, y: ((e.clientY - r.top) * 181) / r.height };
  }
  function landmarkAt(x, y) {
    return stops.findIndex((h) => Math.abs(h.x - x) <= 9 && y >= h.y - 15 && y <= h.y + 4);
  }
  map.onpointermove = (e) => {
    const { x, y } = mapPoint(e);
    hovered = landmarkAt(x, y);
  };
  map.onpointerleave = () => {
    hovered = -1;
  };
  map.onclick = (e) => {
    const { x, y } = mapPoint(e),
      index = landmarkAt(x, y);
    if (index >= 0) {
      hovered = index;
      travel(doors[index], index);
    } else {
      hovered = -1;
      travel(nearest(x, y));
    }
  };

  let previous = 0,
    frame = 0,
    visible = true;
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.035, (now - previous) / 1000);
    previous = now;
    move(dt);
    if (!reduced.matches) {
      clock += dt;
      if (!dialog.open) roam(dt);
    }
    draw(player, pirates, clock);
    updateMapLabel();
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    if (visible && !document.hidden && !frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  }).observe(map);
  document.addEventListener('visibilitychange', resume);
  updateStatus();
  draw(player, pirates, clock);
  updateMapLabel();
  resume();
}
