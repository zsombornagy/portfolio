function startIsland(projects, { visitedProjects, visitProject, dialog }) {
  const map = document.querySelector('#map');
  const canvas = map.querySelector('canvas');
  const walkingWidth = canvas.width;
  const walkingHeight = canvas.height;
  canvas.width = seaView.width;
  canvas.height = seaView.height;
  const ctx = canvas.getContext('2d');
  ctx.translate(-seaView.x, -seaView.y);
  const view = { x: 0, y: 0, width: walkingWidth, height: walkingHeight };
  let zoomProgress = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stops = projects.map((project) => project.landmark);
  const player = { x: 50, y: 82, facing: 1, steps: 0 };
  let destination = -1,
    route = [],
    clock = 30;

  const { doors, nearest, pathBetween } = createRoadNetwork(stops);
  const landing = nearest(harbor.landing.x, harbor.landing.y);
  const ship = { ...harbor.berth, facing: 1, steps: 0 };
  let findSeaRoute;
  let mode = 'walking';
  function aboard() {
    return mode === 'sailing';
  }
  function moored() {
    return ship.x === harbor.berth.x && ship.y === harbor.berth.y && !route.length;
  }
  // Keep the chart at its native pixel resolution and scale the visible window around its center.
  function applyZoom() {
    const t = zoomProgress * zoomProgress * (3 - 2 * zoomProgress);
    view.x = seaView.x * t;
    view.y = seaView.y * t;
    view.width = walkingWidth + (seaView.width - walkingWidth) * t;
    view.height = walkingHeight + (seaView.height - walkingHeight) * t;
    canvas.style.transform = `scale(${seaView.width / view.width}, ${seaView.height / view.height})`;
  }
  function updateZoom(dt) {
    const target = aboard() ? 1 : 0;
    if (zoomProgress === target) return;
    const step = dt / 0.65;
    zoomProgress = reduced.matches
      ? target
      : Math.max(0, Math.min(1, zoomProgress + Math.sign(target - zoomProgress) * step));
    applyZoom();
  }
  applyZoom();
  const draw = createIslandRenderer(ctx, projects, visitedProjects, reduced);
  function travel(end, project = -1) {
    if (!end) return;
    const start = route[0]?.links ? route[0] : nearest(player.x, player.y);
    route = pathBetween(start, end);
    mode = 'walking';
    destination = project;
  }
  function boardShip() {
    travel(landing);
    route.push({
      x: harbor.berth.x + harbor.deckOffset.x,
      y: harbor.berth.y + harbor.deckOffset.y,
    });
    mode = 'boarding';
  }

  function sailTo(target) {
    findSeaRoute ??= createSeaNavigator();
    const course = findSeaRoute(ship, target);
    if (!course) return;
    route = course;
  }

  function usePort() {
    if (visitedProjects.size !== projects.length) {
      travel(landing);
    } else if (!aboard()) {
      boardShip();
    } else if (moored()) {
      player.x = ship.x + ship.facing * harbor.deckOffset.x;
      player.y = ship.y + harbor.deckOffset.y;
      route = [landing];
      mode = 'walking';
      ship.facing = 1;
    } else {
      sailTo(harbor.berth);
    }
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
  const startingPorts = doors.map((_, index) => index);
  const pirates = [
    { name: 'Bloodthirsty Pirate', band: '#fff39a' },
    { name: 'Dirty Rotten Pirate', band: '#fce67a' },
    { name: 'Stinking Pirate', band: '#fff0a4' },
    { name: 'Ugly Pirate', band: '#efd481' },
  ].map(({ name, band }, i) => {
    const [port] = startingPorts.splice(Math.floor(Math.random() * startingPorts.length), 1);
    return {
      name,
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
    if (aboard()) {
      advance(ship, route, dt * 48);
      if (moored()) ship.facing = 1;
      return;
    }
    advance(player, route, dt * 38);
    if (!route.length && mode === 'boarding') {
      mode = 'sailing';
    } else if (!route.length && destination >= 0) {
      const arrived = destination;
      destination = -1;
      visitProject(projects[arrived]);
    }
  }
  function landmarkAt(x, y) {
    return stops.findIndex((h) => Math.abs(h.x - x) <= 9 && y >= h.y - 15 && y <= h.y + 4);
  }
  function targetAt(x, y) {
    const dock = Math.abs(x - harbor.landing.x) <= 9 && Math.abs(y - harbor.landing.y) <= 5;
    const overShip = Math.abs(x - ship.x) <= 9 && y >= ship.y - 11 && y <= ship.y + 2;
    if (visitedProjects.size === projects.length && overShip) return 'ship';
    if (dock) return 'dock';
    return aboard() ? -1 : landmarkAt(x, y);
  }
  const pointer = createMapPointer(map, ctx, view, ({ x, y }) => {
    const pirate = pirates.findLast((p) => Math.abs(p.x - x) <= 2 && y >= p.y - 5 && y <= p.y + 1);
    if (pirate) return pirate.name;
    const target = targetAt(x, y);
    if (target === 'ship' || target === 'dock') return target;
    if (target >= 0) return projects[target].name;
    if (!aboard()) {
      const road = nearest(x, y);
      if (road.links.size > 2 && Math.hypot(road.x - x, road.y - y) <= 3) return 'fork';
    }
    return '';
  });
  map.onclick = (e) => {
    const { x, y } = pointer.mapPoint(e),
      index = targetAt(x, y);
    if (index === 'dock' || (index === 'ship' && (!aboard() || moored()))) {
      usePort();
    } else if (aboard()) {
      sailTo({ x, y });
    } else if (index >= 0) {
      travel(doors[index], index);
    } else {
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
    updateZoom(dt);
    if (!reduced.matches) {
      clock += dt;
      if (!dialog.open) roam(dt);
    }
    draw(player, pirates, clock, ship, aboard());
    pointer.draw(clock, dialog.open);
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
  draw(player, pirates, clock, ship, aboard());
  resume();
}
