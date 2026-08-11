export function lightingFor(minutes) {
  const hour = minutes / 60;
  const night = hour < 6 || hour > 19;
  const duskAmount = Math.max(0, Math.min(1, Math.abs(hour - 12) / 8));
  return { night, alpha: night ? 0.5 : duskAmount * 0.2, sky: night ? '#071429' : '#f7c878' };
}

export function drawLighting(ctx, width, height, minutes, lights) {
  const lighting = lightingFor(minutes);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const wash = ctx.createLinearGradient(0, 0, width, height);
  wash.addColorStop(0, lighting.night ? '#07152f' : '#ffe6aa');
  wash.addColorStop(1, lighting.night ? '#102047' : '#fff7da');
  ctx.globalAlpha = lighting.night ? 0.72 : 0.18;
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;

  if (lighting.night || lighting.alpha > 0.12) {
    ctx.globalCompositeOperation = 'lighter';
    lights.forEach((point) => {
      const radius = lighting.night ? 120 : 54;
      const glow = ctx.createRadialGradient(point.x, point.y, 4, point.x, point.y, radius);
      glow.addColorStop(0, point.color);
      glow.addColorStop(0.45, 'rgba(255,190,80,.16)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}
