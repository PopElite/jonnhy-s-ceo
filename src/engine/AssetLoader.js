const SOURCE_PACKS = {
  environment: 'Kenney Isometric City / OpenGameArt urban isometric packs',
  vehicles: 'Kenney Isometric Vehicles / OpenGameArt isometric cars',
  characters: 'LPC / Universal LPC Spritesheet compatible character bases',
};

export const assetManifest = {
  buildings: {
    garage: '/assets/buildings/johnnys-garage.png',
    market: '/assets/buildings/car-market.png',
    blackstone: '/assets/buildings/blackstone-motors.png',
    sarah: '/assets/buildings/sarah-listings.png',
  },
  vehicles: {
    muscle: '/assets/vehicles/red-muscle.png',
    hatch: '/assets/vehicles/white-hatchback.png',
    sedan: '/assets/vehicles/green-sedan.png',
    luxury: '/assets/vehicles/black-luxury-sedan.png',
  },
  characters: {
    johnny: '/assets/characters/johnny-black-hoodie.png',
    npc: '/assets/characters/lpc-npc.png',
  },
  props: {
    lamp: '/assets/props/streetlamp.png',
    container: '/assets/props/container.png',
    billboard: '/assets/props/billboard.png',
    crane: '/assets/props/port-crane.png',
  },
};

function makeCanvas(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  draw(ctx, width, height);
  return canvas;
}

function pixelRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function buildingSprite(spec) {
  return makeCanvas(180, 160, (ctx) => {
    pixelRect(ctx, 28, 76, 118, 58, 'rgba(0,0,0,.28)');
    pixelRect(ctx, 36, 52, 100, 74, spec.wall);
    pixelRect(ctx, 52, 32, 100, 24, spec.roof);
    pixelRect(ctx, 36, 52, 16, 74, '#0004');
    for (let i = 0; i < 5; i += 1) pixelRect(ctx, 58 + i * 16, 64, 9, 12, spec.glass);
    pixelRect(ctx, 46, 89, 80, 17, spec.accent);
    pixelRect(ctx, 58, 94, 54, 4, '#111');
    if (spec.garage) {
      pixelRect(ctx, 62, 100, 44, 26, '#111827');
      pixelRect(ctx, 66, 105, 36, 3, '#f97316');
      pixelRect(ctx, 66, 113, 36, 3, '#f97316');
    }
  });
}

function vehicleSprite(body, roof) {
  return makeCanvas(92, 46, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,.26)';
    ctx.beginPath();
    ctx.ellipse(46, 35, 36, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(10, 27); ctx.lineTo(31, 13); ctx.lineTo(76, 20); ctx.lineTo(58, 36); ctx.closePath(); ctx.fill();
    pixelRect(ctx, 38, 9, 25, 12, roof);
    pixelRect(ctx, 20, 32, 10, 6, '#0a0a0a');
    pixelRect(ctx, 62, 32, 10, 6, '#0a0a0a');
    pixelRect(ctx, 72, 20, 8, 4, '#ffe08a');
  });
}

function characterSprite({ hoodie = '#334155', crest = '#f6c85f' } = {}) {
  return makeCanvas(44, 64, (ctx) => {
    pixelRect(ctx, 10, 55, 24, 5, 'rgba(0,0,0,.3)');
    pixelRect(ctx, 17, 18, 10, 10, '#5a3825');
    pixelRect(ctx, 13, 12, 18, 9, '#151515');
    pixelRect(ctx, 15, 28, 14, 22, hoodie);
    pixelRect(ctx, 20, 34, 4, 8, crest);
    pixelRect(ctx, 15, 49, 6, 10, '#0f172a');
    pixelRect(ctx, 24, 49, 6, 10, '#0f172a');
    pixelRect(ctx, 14, 59, 8, 3, '#f8fafc');
    pixelRect(ctx, 23, 59, 8, 3, '#f8fafc');
  });
}

function propSprite(kind) {
  return makeCanvas(96, 96, (ctx) => {
    if (kind === 'lamp') { pixelRect(ctx, 45, 24, 5, 55, '#475569'); ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(47, 20, 9, 0, Math.PI * 2); ctx.fill(); }
    if (kind === 'container') { pixelRect(ctx, 18, 50, 60, 27, '#2563eb'); for (let i = 0; i < 6; i += 1) pixelRect(ctx, 22 + i * 9, 54, 5, 18, '#93c5fd'); }
    if (kind === 'crane') { ctx.strokeStyle = '#d97706'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(26, 78); ctx.lineTo(43, 12); ctx.lineTo(84, 22); ctx.stroke(); }
    if (kind === 'billboard') { pixelRect(ctx, 20, 26, 58, 36, '#111827'); pixelRect(ctx, 29, 36, 40, 5, '#f5c542'); pixelRect(ctx, 29, 47, 30, 5, '#f5c542'); }
  });
}

function fallbackAssets() {
  return {
    meta: { sourcePacks: SOURCE_PACKS, usingFallbacks: true },
    buildings: {
      garage: buildingSprite({ wall: '#8b4a2f', roof: '#3f312d', accent: '#e35d2f', glass: '#ffd16655', garage: true }),
      market: buildingSprite({ wall: '#455a64', roof: '#263238', accent: '#f5c542', glass: '#dbeafe88' }),
      blackstone: buildingSprite({ wall: '#111827', roof: '#030712', accent: '#d4af37', glass: '#8ecae688' }),
      sarah: buildingSprite({ wall: '#263238', roof: '#101820', accent: '#8ecae6', glass: '#fbcfe888' }),
    },
    vehicles: {
      muscle: vehicleSprite('#b23a48', '#6d1f2a'),
      hatch: vehicleSprite('#f1f5f9', '#94a3b8'),
      sedan: vehicleSprite('#4f772d', '#31572c'),
      luxury: vehicleSprite('#0b0f19', '#374151'),
    },
    characters: {
      johnny: characterSprite({ hoodie: '#111827', crest: '#d4af37' }),
      npc: characterSprite({ hoodie: '#334155', crest: '#93c5fd' }),
    },
    props: {
      lamp: propSprite('lamp'),
      container: propSprite('container'),
      billboard: propSprite('billboard'),
      crane: propSprite('crane'),
    },
  };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export async function preloadAssets(manifest = assetManifest) {
  const fallback = fallbackAssets();
  const loaded = { meta: { sourcePacks: SOURCE_PACKS, usingFallbacks: false }, buildings: {}, vehicles: {}, characters: {}, props: {} };
  await Promise.all(Object.entries(manifest).flatMap(([group, entries]) => Object.entries(entries).map(async ([key, src]) => {
    try {
      loaded[group][key] = await loadImage(src);
    } catch {
      loaded.meta.usingFallbacks = true;
      loaded[group][key] = fallback[group][key];
    }
  })));
  return loaded;
}
