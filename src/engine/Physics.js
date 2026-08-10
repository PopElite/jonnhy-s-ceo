export const bounds = { minX: 120, minY: 130, maxX: 1040, maxY: 690 };
export const blockers = [
  { x: 295, y: 250, w: 210, h: 130 },
  { x: 820, y: 205, w: 230, h: 135 },
  { x: 670, y: 500, w: 210, h: 120 },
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
  const speed = (sprint ? 210 : 135) * dt;
  const delta = { x: (input.x / length) * speed, y: (input.y / length) * speed };
  const xStep = clampToWorld({ x: position.x + delta.x, y: position.y });
  const afterX = resolveAxis(position, xStep);
  const yStep = clampToWorld({ x: afterX.x, y: afterX.y + delta.y });
  return resolveAxis(afterX, yStep);
}

export function near(a, b, d = 80) {
  return Math.hypot(a.x - b.x, a.y - b.y) < d;
}
