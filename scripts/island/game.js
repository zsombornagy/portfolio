function startIsland(projects, dialog, island, pirateChat) {
  const map = document.querySelector('#map');
  const canvas = map.querySelector('canvas');
  const returnButton = map.querySelector('.return-to-island');
  let drawProjectPreview = null;
  function closeProjectPreview() {
    drawProjectPreview = null;
    returnButton.hidden = true;
    canvas.setAttribute('aria-label', island.description);
  }
  const walkingWidth = canvas.width;
  const walkingHeight = canvas.height;
  const view = { x: 0, y: 0, width: walkingWidth, height: walkingHeight };
  const screen = createCrtScreen(canvas, view, island.crt_curvature ?? 0.04);
  let zoomProgress = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const landmarks = projects.map((project) => project.landmark);
  const player = { x: 50, y: 82, facing: 1, steps: 0 };
  let destinationProjectIndex = -1,
    route = [],
    clock = 30;

  const { landmarkEntrances, nearestRoadNode, findRoadPath } = createRoadNetwork(landmarks);
  const landing = nearestRoadNode(harbor.landing.x, harbor.landing.y);
  const ship = { ...harbor.berth, facing: 1, steps: 0 };
  let findSeaRoute;
  let meetingPirate = null;
  let mode = 'walking';
  function aboard() {
    return mode === 'sailing';
  }
  function moored() {
    return ship.x === harbor.berth.x && ship.y === harbor.berth.y && !route.length;
  }
  // Expand the visible world around the center of the walking view.
  function applyZoom() {
    const t = zoomProgress * zoomProgress * (3 - 2 * zoomProgress);
    view.x = seaView.x * t;
    view.y = seaView.y * t;
    view.width = walkingWidth + (seaView.width - walkingWidth) * t;
    view.height = walkingHeight + (seaView.height - walkingHeight) * t;
  }
  function updateZoom(dt) {
    const target = aboard() ? 1 : 0;
    if (zoomProgress === target) return;
    const step = dt / island.zoom_seconds;
    zoomProgress = reduced.matches
      ? target
      : Math.max(0, Math.min(1, zoomProgress + Math.sign(target - zoomProgress) * step));
    applyZoom();
  }
  applyZoom();
  const draw = createIslandRenderer(screen.ctx, projects, reduced, island.terrain);
  function walkToRoadNode(endNode, projectIndex = -1) {
    if (!endNode) return;
    const start = route[0]?.links ? route[0] : nearestRoadNode(player.x, player.y);
    route = findRoadPath(start, endNode);
    mode = 'walking';
    destinationProjectIndex = projectIndex;
  }
  function boardShip() {
    walkToRoadNode(landing);
    route.push({
      x: harbor.berth.x + harbor.deckOffset.x,
      y: harbor.berth.y + harbor.deckOffset.y,
    });
    mode = 'boarding';
  }

  function walkToPirate() {
    walkToRoadNode(nearestRoadNode(meetingPirate.x, meetingPirate.y));
    // A roaming pirate can stop between two road nodes.
    route.push({ x: meetingPirate.x, y: meetingPirate.y });
  }

  function sailTo(target) {
    findSeaRoute ??= createSeaNavigator();
    const course = findSeaRoute(ship, target);
    if (!course) return;
    route = course;
  }

  function usePort() {
    if (!aboard()) {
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
  const availableStartingIndices = [];
  const pirates = (landmarkEntrances.length ? island.pirates : []).map(({ name, band }, i) => {
    if (!availableStartingIndices.length) availableStartingIndices.push(...landmarkEntrances.keys());
    const [landmarkIndex] = availableStartingIndices.splice(Math.floor(Math.random() * availableStartingIndices.length), 1);
    return {
      name,
      x: landmarkEntrances[landmarkIndex].x,
      y: landmarkEntrances[landmarkIndex].y,
      landmarkIndex,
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
      if (pirate === meetingPirate) continue;
      if (!pirate.path.length) {
        pirate.wait -= dt;
        if (pirate.wait > 0) continue;
        const nextLandmarkIndex =
          (pirate.landmarkIndex + 1 + Math.floor(Math.random() * (landmarkEntrances.length - 1))) % landmarkEntrances.length;
        pirate.path = findRoadPath(landmarkEntrances[pirate.landmarkIndex], landmarkEntrances[nextLandmarkIndex]);
        pirate.landmarkIndex = nextLandmarkIndex;
        pirate.wait = 1.5 + Math.random() * 5;
      }
      advance(pirate, pirate.path, dt * pirate.speed);
    }
  }
  function move(dt) {
    if (!route.length) return;
    if (aboard()) {
      advance(ship, route, dt * island.sailing_speed);
      if (moored()) {
        ship.facing = 1;
        if (meetingPirate) {
          usePort();
          walkToPirate();
        }
      }
      return;
    }
    advance(player, route, dt * island.walking_speed);
    if (!route.length && mode === 'boarding') {
      mode = 'sailing';
    } else if (!route.length && meetingPirate) {
      const arrived = meetingPirate;
      meetingPirate = null;
      pirateChat.open(arrived.name);
    } else if (!route.length && destinationProjectIndex >= 0) {
      const arrived = destinationProjectIndex;
      destinationProjectIndex = -1;
      drawProjectPreview = createIslandProjectPreview(projects[arrived], screen.ctx, view, canvas);
      returnButton.hidden = false;
    }
  }
  function landmarkIndexAt(x, y) {
    return landmarks.findIndex(landmark =>
      Math.abs(landmark.x - x) <= 9 && y >= landmark.y - 15 && y <= landmark.y + 4);
  }
  function targetAt(x, y) {
    const dock = Math.abs(x - harbor.landing.x) <= 9 && Math.abs(y - harbor.landing.y) <= 5;
    const overShip = Math.abs(x - ship.x) <= 9 && y >= ship.y - 11 && y <= ship.y + 2;
    if (overShip) return 'ship';
    if (dock) return 'dock';
    return aboard() ? -1 : landmarkIndexAt(x, y);
  }
  function pirateAt(x, y) {
    return pirates.findLast((p) => Math.abs(p.x - x) <= 2 && y >= p.y - 5 && y <= p.y + 1);
  }
  const pointer = createMapPointer(map, screen, view, island.touch_label_ms, ({ x, y }) => {
    const pirate = pirateAt(x, y);
    if (pirate) return pirate.name;
    const target = targetAt(x, y);
    if (target === 'ship') return island.ship_name;
    if (target === 'dock') return island.dock_label;
    if (target >= 0) return projects[target].name;
    if (!aboard()) {
      const road = nearestRoadNode(x, y);
      if (road.links.size > 2 && Math.hypot(road.x - x, road.y - y) <= 3) return island.fork_label;
    }
    return '';
  });
  map.onclick = (e) => {
    if (drawProjectPreview) {
      closeProjectPreview();
      return;
    }
    const point = screen.mapPoint(e);
    if (!point) return;
    const { x, y } = point;
    meetingPirate = pirateAt(x, y);
    if (meetingPirate) {
      if (aboard()) sailTo(harbor.berth);
      else walkToPirate();
      return;
    }
    const target = targetAt(x, y);
    if (target === 'dock' || (target === 'ship' && (!aboard() || moored()))) {
      usePort();
    } else if (aboard()) {
      sailTo({ x, y });
    } else if (target >= 0) {
      walkToRoadNode(landmarkEntrances[target], target);
    } else {
      walkToRoadNode(nearestRoadNode(x, y));
    }
  };
  // A conversation started from the page button supersedes a pending map encounter.
  pirateChat.dialog.addEventListener('close', () => {
    meetingPirate = null;
  });

  const controls = map.parentElement.querySelectorAll('.monitor-control');
  let scanlines = true;
  for (const button of controls) {
    button.addEventListener('click', () => {
      const pressed = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(pressed));
      if (button.dataset.control === 'scanlines') scanlines = pressed;
      if (button.dataset.control === 'power') {
        map.inert = !pressed;
        for (const other of controls) {
          if (other !== button) other.disabled = !pressed;
        }
        if (pressed) resume();
      }
    });
  }

  let previous = 0,
    frame = 0,
    visible = true;
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || map.inert) return;
    const elapsedMs = now - previous;
    const dt = Math.min(0.035, elapsedMs / 1000);
    previous = now;
    const inDialog = dialog.open || pirateChat.dialog.open;
    if (!inDialog && !drawProjectPreview) {
      if (!reduced.matches) roam(dt);
      move(dt);
    }
    updateZoom(dt);
    if (!reduced.matches) {
      clock += dt;
    }
    if (drawProjectPreview && !drawProjectPreview()) closeProjectPreview();
    if (!drawProjectPreview) draw(player, pirates, clock, ship, aboard());
    pointer.draw(clock, inDialog || !!drawProjectPreview);
    screen.present(scanlines);
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    if (visible && !document.hidden && !map.inert && !frame) {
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
  screen.present();
  resume();
}
