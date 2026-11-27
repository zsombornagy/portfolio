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
  let hoverPointer = null;
  const instructions = document.querySelector('#instructions');
  const walkingInstructions = instructions.textContent;
  const shipAction = document.querySelector('#ship-action');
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
  const landing = nearest(harbor.landing.x, harbor.landing.y);
  const ship = { ...harbor.berth, facing: 1, steps: 0 };
  let findSeaRoute;
  let mode = 'walking';
  function aboard() {
    return mode === 'sailing' || mode === 'returning';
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
    if (hoverPointer) {
      const { x, y } = mapPoint(hoverPointer);
      hovered = targetAt(x, y);
    }
    shownLabel = -2;
  }
  applyZoom();
  const draw = createIslandRenderer(ctx, projects, visitedProjects, reduced);
  const reward = document.querySelector('#reward');
  const mapLabel = map.querySelector('.map-label');
  let shownLabel = -2;
  function updateMapLabel() {
    if (shownLabel === hovered) return;
    shownLabel = hovered;
    mapLabel.hidden = hovered === -1;
    if (mapLabel.hidden) return;
    const atPort = hovered === 'port';
    const { x, y } = atPort ? harbor.landing : stops[hovered];
    mapLabel.textContent = atPort ? 'Southwest dock' : projects[hovered].name;
    const left = ((x - view.x) * map.clientWidth) / view.width - mapLabel.offsetWidth / 2;
    mapLabel.style.left =
      Math.max(4, Math.min(map.clientWidth - mapLabel.offsetWidth - 4, left)) + 'px';
    mapLabel.style.top =
      Math.min(
        ((y - view.y + 5) * map.clientHeight) / view.height,
        map.clientHeight - mapLabel.offsetHeight - 3,
      ) + 'px';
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
    let title =
      destination >= 0
        ? 'Walking to ' + projects[destination].name
        : name + (visitedProjects.has(name) ? ' · ✓ Visited' : '');
    let help = walkingInstructions;
    let action = 'Board ship';
    if (mode === 'boarding') title = 'Walking to The Scope Creep';
    if (mode === 'disembarking') title = 'Going ashore';
    if (aboard()) {
      if (moored()) {
        title = 'On deck at the southwest dock';
        help = 'Choose open water to set sail, or go ashore here.';
        action = 'Go ashore';
      } else {
        title =
          mode === 'returning' ? 'Returning to the southwest dock' : 'At sea on The Scope Creep';
        help = 'Choose open water to sail. Select the southwest dock to return.';
        action = 'Return to port';
      }
    } else if (visitedProjects.size === projects.length) {
      help = 'Choose a landmark to visit, or board your ship at the southwest dock.';
    }
    if (instructions.textContent !== help) instructions.textContent = help;
    if (place.textContent !== title) place.textContent = title;
    const earned = visitedProjects.size === projects.length;
    const busy = mode === 'boarding' || mode === 'returning' || mode === 'disembarking';
    if (shipAction.hidden !== !earned) shipAction.hidden = !earned;
    if (shipAction.disabled !== busy) shipAction.disabled = busy;
    if (shipAction.textContent !== action) shipAction.textContent = action;
    const progress = visitedProjects.size + ' / ' + projects.length + ' visited';
    if (score.textContent !== progress) score.textContent = progress;
    const hint = earned
      ? 'Captain of The Scope Creep'
      : 'Visit all nine landmarks to earn your own pirate ship.';
    if (reward.textContent !== hint) reward.textContent = hint;
  }
  function travel(end, project = -1) {
    if (!end) return;
    const start = route[0]?.links ? route[0] : nearest(player.x, player.y);
    route = pathBetween(start, end);
    mode = 'walking';
    destination = project;
    updateStatus();
  }
  function boardShip() {
    travel(landing);
    route.push({
      x: harbor.berth.x + harbor.deckOffset.x,
      y: harbor.berth.y + harbor.deckOffset.y,
    });
    mode = 'boarding';
    hovered = -1;
    updateStatus();
  }

  function sailTo(target, returning = false) {
    findSeaRoute ??= createSeaNavigator();
    const course = findSeaRoute(ship, target);
    if (!course) {
      instructions.textContent = 'Choose open water with room for the hull.';
      return;
    }
    route = course;
    mode = returning ? 'returning' : 'sailing';
    updateStatus();
  }

  function usePort() {
    if (visitedProjects.size !== projects.length) return;
    if (!aboard()) {
      boardShip();
    } else if (moored()) {
      player.x = ship.x + ship.facing * harbor.deckOffset.x;
      player.y = ship.y + harbor.deckOffset.y;
      route = [landing];
      mode = 'disembarking';
      ship.facing = 1;
      hovered = -1;
      updateStatus();
    } else {
      sailTo(harbor.berth, true);
    }
  }
  shipAction.addEventListener('click', usePort);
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
    if (aboard()) {
      advance(ship, route, dt * 48);
      if (!route.length) {
        if (moored()) ship.facing = 1;
        mode = 'sailing';
        updateStatus();
      }
      return;
    }
    advance(player, route, dt * 38);
    if (!route.length && mode === 'boarding') {
      mode = 'sailing';
      hovered = -1;
    } else if (!route.length && mode === 'disembarking') {
      mode = 'walking';
    } else if (!route.length && destination >= 0) {
      const arrived = destination;
      destination = -1;
      hovered = -1;
      visitProject(projects[arrived]);
    }
    updateStatus();
  }
  function mapPoint(e) {
    const r = map.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * view.width) / r.width + view.x,
      y: ((e.clientY - r.top) * view.height) / r.height + view.y,
    };
  }
  function landmarkAt(x, y) {
    return stops.findIndex((h) => Math.abs(h.x - x) <= 9 && y >= h.y - 15 && y <= h.y + 4);
  }
  function targetAt(x, y) {
    if (visitedProjects.size === projects.length) {
      const dock = Math.abs(x - harbor.landing.x) <= 9 && Math.abs(y - harbor.landing.y) <= 5;
      const berthedShip =
        ship.x === harbor.berth.x &&
        ship.y === harbor.berth.y &&
        Math.abs(x - ship.x) <= 10 &&
        y >= ship.y - 12 &&
        y <= ship.y + 4;
      if (dock || berthedShip) return 'port';
    }
    return aboard() ? -1 : landmarkAt(x, y);
  }
  map.onpointermove = (e) => {
    hoverPointer = e.pointerType === 'touch' ? null : { clientX: e.clientX, clientY: e.clientY };
    const { x, y } = mapPoint(e);
    hovered = targetAt(x, y);
  };
  map.onpointerleave = () => {
    hoverPointer = null;
    hovered = -1;
  };
  map.onclick = (e) => {
    const { x, y } = mapPoint(e),
      index = targetAt(x, y);
    if (index === 'port') {
      usePort();
    } else if (aboard()) {
      sailTo({ x, y });
    } else if (index >= 0) {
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
    updateZoom(dt);
    if (!reduced.matches) {
      clock += dt;
      if (!dialog.open) roam(dt);
    }
    draw(player, pirates, clock, ship, aboard());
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
  draw(player, pirates, clock, ship, aboard());
  updateMapLabel();
  resume();
}
