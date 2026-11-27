function createIslandRenderer(ctx, projects, visitedProjects, reduced) {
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
  const moonlit = {
    '#28556e': '#111854',
    '#346780': '#24358b',
    '#498099': '#174383',
    '#257d8b': '#15549a',
    '#5dbbb5': '#1198b2',
    '#a7e0ce': '#63dbd9',
    '#83ac72': '#21467a',
    '#719c66': '#173768',
    '#a0bc78': '#34598b',
    '#bca578': '#605493',
    '#305f51': '#191947',
    '#68a376': '#266089',
    '#4a8155': '#1b245c',
    '#538d56': '#244076',
    '#92bb67': '#36768b',
    '#a7d8d1': '#ffbf56',
    '#86afb7': '#ffdc86',
    '#ac936e': '#42346d',
    '#dec199': '#6f569c',
    '#b39571': '#473879',
    '#e5cda1': '#795fa8',
    '#7759a3': '#121047',
    '#b18bdb': '#343277',
    '#f28b5a': '#43364c',
    '#dce6da': '#543f94',
    '#edf0dd': '#7967b4',
    '#7ee1ba': '#f6dd95',
    '#194b3e': '#153a55',
    '#2a8767': '#16896f',
    '#fffbd8': '#ffffc2',
    '#ffed99': '#ffed99',
    '#b98946': '#d68d45',
    '#775638': '#774337',
  };
  const nightColors = new Map(Object.entries(moonlit));
  function shade(hex) {
    if (!nightColors.has(hex)) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      const luma = r * 0.25 + g * 0.6 + b * 0.15;
      nightColors.set(
        hex,
        'rgb(' +
          [2 + luma * 0.09, 3 + luma * 0.09, 13 + luma * 0.28].map(Math.round).join(',') +
          ')',
      );
    }
    return nightColors.get(hex);
  }
  function box(x, y, w, h, color) {
    ctx.fillStyle = shade(color);
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  const terrain = new Image();
  terrain.src = 'assets/images/project-island.png';
  const ripples = Array.from({ length: 220 }, (_, i) => ({
    x: (i * 79) % 288,
    y: (i * 107) % 181,
    i,
  })).filter((p) => !onLand(p.x, p.y) && !onLand(p.x + 6, p.y));
  function ground(clock) {
    ctx.fillStyle = '#010419';
    ctx.fillRect(0, 0, 288, 181);
    if (terrain.complete && terrain.naturalWidth) ctx.drawImage(terrain, 0, 0);
    for (const { x, y, i } of ripples) {
      const swell = Math.sin(clock * 1.6 + i * 0.7);
      ctx.globalAlpha = 0.055 + 0.1 * Math.max(0, swell);
      box(x + Math.sin(clock * 0.85 + i) * 1.4, y, 2 + Math.round(1 + swell), 1, '#498099');
    }
    ctx.globalAlpha = 1;
  }
  function drawLandmark(project) {
    const { x, y, light } = project.landmark;
    // The emporium's lanterns hang between uneven masts along the southern road.
    if (light === 'lanterns') {
      ctx.fillStyle = '#2b202c';
      ctx.fillRect(x - 10, y, 21, 4);
      ctx.fillStyle = '#945726';
      ctx.fillRect(x - 10, y + 2, 21, 1);
      for (let n = 0; n < 10; n++) {
        const left = x - 10 + n * 2,
          sag = n > 2 && n < 8 ? 1 : 0;
        ctx.fillStyle = '#9c5422';
        ctx.fillRect(left, y - 2 + sag, 2, 5);
        ctx.fillStyle = n % 3 ? '#ffb324' : '#ffe37f';
        ctx.fillRect(left, y - 2 + sag, 1, 2);
        ctx.fillStyle = '#ffcc49';
        ctx.fillRect(left + 1, y + 2, 1, 1);
      }
      for (const [dx, h] of [
        [-10, 5],
        [-4, 8],
        [5, 4],
        [10, 6],
      ]) {
        ctx.fillStyle = '#53402f';
        ctx.fillRect(x + dx, y - h, 1, h);
        ctx.fillStyle = '#eea138';
        ctx.fillRect(x + dx, y - h, 1, 1);
      }
    } else {
      ctx.fillStyle = light === 'pink' ? '#82116b' : '#794124';
      ctx.fillRect(x - 1, y - 2, 3, 4);
      ctx.fillStyle = light === 'pink' ? '#f22b98' : '#ffab20';
      ctx.fillRect(x, y - 2, 2, 2);
      ctx.fillStyle = light === 'pink' ? '#ffbadd' : '#ffed9e';
      ctx.fillRect(x, y - 2, 1, 1);
    }
    if (visitedProjects.has(project.name)) {
      ctx.fillStyle = '#acd5ae';
      ctx.fillRect(x + 4, y, 1, 1);
      ctx.fillRect(x + 5, y + 1, 1, 1);
      ctx.fillRect(x + 6, y, 1, 1);
      ctx.fillRect(x + 7, y - 1, 1, 1);
    }
  }
  function animalSky(t) {
    for (const [offset, y, speed] of [
      [9, 9, 1.4],
      [145, 52, 0.95],
      [205, 102, 1.1],
    ]) {
      const x = ((offset + t * speed) % 337) - 24;
      ctx.globalAlpha = 0.18;
      box(x, y, 21, 3, '#dce6da');
      box(x + 3, y - 3, 14, 4, '#edf0dd');
      box(x + 7, y - 5, 6, 3, '#edf0dd');
      ctx.globalAlpha = 1;
    }
    for (const [offset, base, speed] of [
      [55, 16, 13],
      [43, 20, 13],
      [188, 72, 9],
    ]) {
      const x = ((offset + t * speed) % 305) - 8,
        y = base + Math.sin(t * 1.9 + offset) * 3,
        wing = Math.sin(t * 8 + offset) > 0 ? -2 : 1;
      box(x - 3, y + wing, 2, 1, '#3e5153');
      box(x - 1, y, 3, 1, '#f8ecd2');
      box(x + 2, y + wing, 2, 1, '#3e5153');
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
        box(px, py, 5, 2, '#f2be85');
        box(px - 2, py - 1, 2, 3, '#d6886e');
        box(px + 3, py, 1, 1, '#284858');
      } else if (phase < 1.65) {
        const spread = (phase - 1.2) * 9;
        box(x + 8 - spread, y, 3, 1, '#9ed3cf');
        box(x + 11 + spread, y, 3, 1, '#9ed3cf');
      }
    }
  }
  function onLand(x, y) {
    let inside = false;
    for (let i = 0, j = shore.length - 1; i < shore.length; j = i++) {
      const [ax, ay] = shore[i],
        [bx, by] = shore[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    }
    return inside;
  }
  function drawWalker(walker, band) {
    const x = Math.round(walker.x) - 1,
      y = Math.round(walker.y);
    const step = Math.floor(walker.steps / 3) % 2;
    ctx.fillStyle = '#09080e';
    ctx.fillRect(x - 1, y - 4, 4, 5);
    ctx.fillStyle = '#fff6df';
    ctx.fillRect(x, y - 4, 2, 1);
    ctx.fillStyle = band;
    ctx.fillRect(x, y - 3, 2, 1);
    ctx.fillStyle = '#b67528';
    ctx.fillRect(x + step, y - 1, 1, 1);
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
    for (let i = 0; i < 21; i++) {
      const x = 34 + ((i * 53) % 209) + 5 * Math.sin(t * 0.42 + i * 2);
      const y = 20 + ((i * 37) % 106) + 3 * Math.cos(t * 0.61 + i);
      const brightness = 0.56 + 0.38 * Math.sin(t * 1.6 + i * 2.3);
      glow(x, y, 3.5, brightness * 0.5);
      ctx.fillStyle = 'rgba(244,255,162,' + brightness + ')';
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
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
      ctx.fillStyle = i % 2 ? '#59432e' : '#78553a';
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = '#332937';
    ctx.fillRect(50, 117, 9, 4);
    ctx.fillStyle = '#86613b';
    ctx.fillRect(50, 118, 9, 1);
    for (const [x, y] of [
      [50, 118],
      [54, 117],
      [58, 118],
    ]) {
      glow(x + 0.5, y, 2.2, 0.25);
      ctx.fillStyle = '#7c4827';
      ctx.fillRect(x, y, 1, 4);
      ctx.fillStyle = '#ffa62a';
      ctx.fillRect(x, y - 2, 1, 2);
      ctx.fillStyle = '#fff0ac';
      ctx.fillRect(x, y - 2, 1, 1);
    }
  }
  function drawPrizeShip(clock) {
    if (visitedProjects.size !== projects.length) return;
    const bob = reduced.matches ? 0 : Math.round(Math.sin(clock * 1.4) * 0.7);
    ctx.fillStyle = '#17304c';
    ctx.fillRect(37, 128, 13, 1);
    shipSprite.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = shipColors[row[x]];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(35 + x, 116 + y + bob, 1, 1);
        }
      }
    });
  }
  function draw(player, pirates, clock) {
    ground(clock);
    fish(clock);
    drawDock();
    drawPrizeShip(clock);
    for (const pirate of pirates) drawWalker(pirate, pirate.band);
    let drawn = false;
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
