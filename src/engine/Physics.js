export const bounds = { minX: 4, minY: 4, maxX: 38, maxY: 30 };
export const blockers = [
  { x: 9, y: 11, w: 7, h: 5 },
  { x: 27, y: 8, w: 8, h: 5 },
  { x: 22, y: 20, w: 7, h: 4 },
];

function inside(point, box) {
  return point.x > box.x && point.x < box.x + box.w && point.y > box.y && point.y < box.y + box.h;
}

function clampToWorld(position) {
  return {
    x: Math.max(bounds.minX, Math.min(bounds.maxX, position.x)),
    y: Math.max(bounds.minY, Math.min(bounds.maxY, position.y)),
  };
}

function resolveAxis(position, candidate) {
  return blockers.some((box) => inside(candidate, box)) ? position : candidate;
}

export function moveWithCollisions(position, input, dt, sprint = false) {
  const length = Math.hypot(input.x, input.y) || 1;
  const speed = (sprint ? 6.2 : 4.25) * dt;
  const delta = { x: (input.x / length) * speed, y: (input.y / length) * speed };
  const xStep = clampToWorld({ x: position.x + delta.x, y: position.y });
  const afterX = resolveAxis(position, xStep);
  const yStep = clampToWorld({ x: afterX.x, y: afterX.y + delta.y });
  return resolveAxis(afterX, yStep);
}

export function near(a, b, d = 2.5) {
  return Math.hypot(a.x - b.x, a.y - b.y) < d;
}
