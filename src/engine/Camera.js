export const cameraModes = { exploration: { zoom: 1.55, label: 'Explore' }, management: { zoom: 1.05, label: 'Manage' }, empire: { zoom: 0.68, label: 'Empire' } };
export function project(x, y) { return { x: (x - y) * 0.86, y: (x + y) * 0.43 }; }
export function makeCamera(mode, player, canvas) {
  const zoom = cameraModes[mode].zoom;
  const p = project(player.x, player.y);
  return { zoom, ox: canvas.width / 2 - p.x * zoom, oy: canvas.height / 2 - p.y * zoom };
}
export function screenPoint(world, cam) { const p = project(world.x, world.y); return { x: p.x * cam.zoom + cam.ox, y: p.y * cam.zoom + cam.oy }; }
