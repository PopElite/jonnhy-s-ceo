export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;

export const cameraModes = {
  exploration: { zoom: 1.45, label: 'Explore' },
  management: { zoom: 0.95, label: 'Manage' },
  empire: { zoom: 0.58, label: 'Empire' },
};

export function getPlayerWorld(player) {
  return player.position ?? { x: player.x ?? 0, y: player.y ?? 0 };
}

export function project(worldX, worldY, cameraOffsetX = 0, cameraOffsetY = 0) {
  return {
    x: (worldX - worldY) * (TILE_WIDTH / 2) + cameraOffsetX,
    y: (worldX + worldY) * (TILE_HEIGHT / 2) + cameraOffsetY,
  };
}

export function makeCamera(mode, player, canvas) {
  const zoom = cameraModes[mode].zoom;
  const world = getPlayerWorld(player);
  const p = project(world.x, world.y);
  return {
    zoom,
    ox: canvas.width / 2 - p.x * zoom,
    oy: canvas.height * 0.56 - p.y * zoom,
  };
}

export function screenPoint(world, cam) {
  const p = project(world.x, world.y);
  return { x: p.x * cam.zoom + cam.ox, y: p.y * cam.zoom + cam.oy };
}
