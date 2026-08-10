export const bounds = { minX: 120, minY: 130, maxX: 1040, maxY: 690 };
export const blockers = [{ x: 295, y: 250, w: 210, h: 130 }, { x: 820, y: 205, w: 230, h: 135 }, { x: 670, y: 500, w: 210, h: 120 }];
export function moveWithCollisions(pos, input, dt, sprint = false) {
  const speed = (sprint ? 210 : 135) * dt;
  let next = { x: pos.x + input.x * speed, y: pos.y + input.y * speed };
  next.x = Math.max(bounds.minX, Math.min(bounds.maxX, next.x)); next.y = Math.max(bounds.minY, Math.min(bounds.maxY, next.y));
  if (blockers.some(b => next.x > b.x && next.x < b.x + b.w && next.y > b.y && next.y < b.y + b.h)) return pos;
  return next;
}
export function near(a, b, d = 80) { return Math.hypot(a.x - b.x, a.y - b.y) < d; }
