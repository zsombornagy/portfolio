function createIslandRenderer(ctx, projects, reduced, terrainUrl) {
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  const terrain = new Image();
  terrain.src = terrainUrl;
  const ripples = Array.from({ length: 220 }, (_, i) => ({
    x: (i * 79) % 288,
    y: (i * 107) % 181,
    i,
  })).filter((p) => !onLand(p.x, p.y) && !onLand(p.x + 6, p.y));
  function ground(clock) {
    box(seaView.x, seaView.y, seaView.width, seaView.height, '#02051b');
    if (terrain.complete && terrain.naturalWidth) {
      ctx.drawImage(terrain, 0, 0);
      glow(212, 16, 2.5, 0.45);
      box(211, 15, 1, 1, '#ffc260');
    }
    for (const { x, y, i } of ripples) {
      const swell = Math.sin(clock * 1.6 + i * 0.7);
      ctx.globalAlpha = 0.055 + 0.1 * Math.max(0, swell);
      box(x + Math.sin(clock * 0.85 + i) * 1.4, y, 2 + Math.round(1 + swell), 1, '#174383');
    }
    ctx.globalAlpha = 1;
  }
  function drawLandmark(project) {
    const { x, y, light } = project.landmark;
    // The emporium's lanterns hang between uneven masts along the southern road.
    if (light === 'lanterns') {
      box(x - 10, y, 21, 4, '#2b202c');
      box(x - 10, y + 2, 21, 1, '#945726');
      for (let n = 0; n < 10; n++) {
        const left = x - 10 + n * 2,
          sag = n > 2 && n < 8 ? 1 : 0;
        box(left, y - 2 + sag, 2, 5, '#9c5422');
        box(left, y - 2 + sag, 1, 2, n % 3 ? '#ffb324' : '#ffe37f');
        box(left + 1, y + 2, 1, 1, '#ffcc49');
      }
      for (const [dx, h] of [
        [-10, 5],
        [-4, 8],
        [5, 4],
        [10, 6],
      ]) {
        box(x + dx, y - h, 1, h, '#53402f');
        box(x + dx, y - h, 1, 1, '#eea138');
      }
    } else {
      box(x - 1, y - 2, 3, 4, light === 'pink' ? '#82116b' : '#794124');
      box(x, y - 2, 2, 2, light === 'pink' ? '#f22b98' : '#ffab20');
      box(x, y - 2, 1, 1, light === 'pink' ? '#ffbadd' : '#ffed9e');
    }
  }
  function animalSky(t) {
    for (const [offset, base, speed] of [
      [55, 16, 13],
      [43, 20, 13],
      [188, 72, 9],
    ]) {
      const x = ((offset + t * speed) % 305) - 8,
        y = base + Math.sin(t * 1.9 + offset) * 3,
        wing = Math.sin(t * 8 + offset) > 0 ? -2 : 1;
      box(x - 3, y + wing, 2, 1, '#090a22');
      box(x - 1, y, 3, 1, '#17184f');
      box(x + 2, y + wing, 2, 1, '#090a22');
    }
  }
  function fish(t) {
    for (const [x, y, offset, cycle] of [
      [5, 77, 0.4, 4.7],
      [269, 103, 2.4, 5.8],
      [271, 39, 0.1, 6.4],
    ]) {
      const phase = (t + offset) % cycle;
      if (phase < 1.2) {
        const f = phase / 1.2,
          px = x + f * 9,
          py = y - 11 * Math.sin(f * Math.PI);
        box(px, py, 5, 2, '#141543');
        box(px - 2, py - 1, 2, 3, '#101137');
        box(px + 3, py, 1, 1, '#080920');
      } else if (phase < 1.65) {
        const spread = (phase - 1.2) * 9;
        box(x + 8 - spread, y, 3, 1, '#141544');
        box(x + 11 + spread, y, 3, 1, '#141544');
      }
    }
  }
  function drawWalker(walker, band) {
    const x = Math.round(walker.x) - 1,
      y = Math.round(walker.y);
    const step = Math.floor(walker.steps / 3) % 2;
    box(x - 1, y - 4, 4, 5, '#09080e');
    box(x, y - 4, 2, 1, '#fff6df');
    box(x, y - 3, 2, 1, band);
    box(x + step, y - 1, 1, 1, '#b67528');
  }
  const scenery = [...projects].sort((a, b) => a.landmark.y - b.landmark.y);
  function glow(x, y, radius, intensity) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, 'rgba(255,222,115,' + intensity + ')');
    light.addColorStop(1, 'rgba(255,202,92,0)');
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  function fireflies(clock) {
    const t = reduced.matches ? 22 : clock;
    for (let i = 0; i < 7; i++) {
      const x = 34 + ((i * 53) % 209) + 5 * Math.sin(t * 0.42 + i * 2);
      const y = 20 + ((i * 37) % 106) + 3 * Math.cos(t * 0.61 + i);
      const brightness = 0.56 + 0.38 * Math.sin(t * 1.6 + i * 2.3);
      glow(x, y, 2, brightness * 0.25);
      box(x, y, 1, 1, 'rgba(244,255,162,' + brightness + ')');
    }
  }
  const shipSprite = [
    '       fff       ',
    '       mff       ',
    '       m         ',
    '    sssm s       ',
    '   ssssm ss      ',
    '  SSSssm sss     ',
    '   SSSsm ssss    ',
    '       m         ',
    ' hhwwwwmwww   hh ',
    '  hhhhhhhhhhhhh  ',
    '   HHHHHHHHHHH   ',
    '     HHHHHHH     ',
  ];
  const shipColors = {
    f: '#b74138',
    m: '#b89060',
    s: '#d8ccac',
    S: '#8987a0',
    w: '#dbac6c',
    h: '#91583f',
    H: '#4d3550',
  };
  function drawDock() {
    // A short gangway leads from the coastal lookout to the lit landing.
    for (let i = 0; i < 11; i++) {
      const x = 62 - i,
        y = 111 + Math.round(i * 0.68);
      box(x, y, 2, 2, i % 2 ? '#59432e' : '#78553a');
    }
    box(50, 117, 9, 4, '#332937');
    box(50, 118, 9, 1, '#86613b');
    for (const [x, y] of [
      [50, 118],
      [54, 117],
      [58, 118],
    ]) {
      glow(x + 0.5, y, 2.2, 0.25);
      box(x, y, 1, 4, '#7c4827');
      box(x, y - 2, 1, 2, '#ffa62a');
      box(x, y - 2, 1, 1, '#fff0ac');
    }
  }
  function drawShip(ship, aboard, clock) {
    const bob = reduced.matches ? 0 : Math.round(Math.sin(clock * 1.4) * 0.7);
    if (ship.x === harbor.berth.x && ship.y === harbor.berth.y) {
      // Bridge the last few pixels between the landing and the deck.
      for (let i = 0; i <= 6; i++) {
        box(harbor.landing.x - i, harbor.landing.y + i, 2, 1, i % 2 ? '#78553a' : '#59432e');
      }
    }
    const center = Math.round(ship.x);
    const waterline = Math.round(ship.y);
    box(center - 6, waterline + 2, 13, 1, '#17304c');
    shipSprite.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = shipColors[row[x]];
        if (color) {
          box(center + ship.facing * (x - 8), waterline - 10 + y + bob, 1, 1, color);
        }
      }
    });
    if (aboard) {
      drawWalker(
        {
          x: center + ship.facing * harbor.deckOffset.x,
          y: waterline + harbor.deckOffset.y + bob,
          steps: 0,
        },
        '#c63c26',
      );
    }
  }
  function draw(player, pirates, clock, ship, aboard) {
    ground(clock);
    fish(clock);
    drawDock();
    drawShip(ship, aboard, clock);
    for (const pirate of pirates) drawWalker(pirate, pirate.band);
    let drawn = aboard;
    for (const project of scenery) {
      if (!drawn && project.landmark.y > player.y) {
        drawWalker(player, '#c63c26');
        drawn = true;
      }
      drawLandmark(project);
    }
    if (!drawn) drawWalker(player, '#c63c26');
    animalSky(clock);
    fireflies(clock);
  }

  return draw;
}
