import React, { useEffect, useRef } from 'react';
import { useGame } from '../../main.jsx';
import { npcs } from '../../data/npcs.js';
import { makeCamera, screenPoint, TILE_HEIGHT, TILE_WIDTH } from '../../engine/Camera.js';
import { drawLighting } from '../../engine/DynamicLighting.js';
import { moveWithCollisions } from '../../engine/Physics.js';
import { preloadAssets } from '../../engine/AssetLoader.js';

const world = { width: 42, height: 34 };
const roads = [{ x: 3, y: 17, w: 36, h: 3 }, { x: 18, y: 4, w: 3, h: 26 }, { x: 5, y: 25, w: 22, h: 2 }];
const sidewalks = [{ x: 3, y: 15, w: 36, h: 1 }, { x: 3, y: 20, w: 36, h: 1 }, { x: 16, y: 4, w: 1, h: 26 }, { x: 22, y: 4, w: 1, h: 26 }];
const buildings = [
  { id: 'garage', name: "Johnny's Garage", x: 9, y: 11, w: 7, h: 5, floors: 1, wall: '#8b4a2f', roof: '#3f312d', sign: "JOHNNY'S GARAGE", accent: '#e35d2f' },
  { id: 'market', name: 'Car Market', x: 23, y: 13, w: 6, h: 4, floors: 1, wall: '#455a64', roof: '#263238', sign: 'IMPORTS & EXPORTS', accent: '#f5c542' },
  { id: 'blackstone', name: 'Blackstone Motors', x: 27, y: 8, w: 8, h: 5, floors: 2, wall: '#111827', roof: '#030712', sign: 'BLACKSTONE MOTORS', accent: '#d4af37' },
  { id: 'sarah', name: 'Sarah Listings', x: 22, y: 20, w: 7, h: 4, floors: 1, wall: '#263238', roof: '#101820', sign: 'CUSTOMERS TODAY', accent: '#8ecae6' },
];
const vehicles = [
  { id: 'muscle', x: 14.2, y: 16.8, color: '#b23a48', roof: '#6d1f2a', label: 'red classic muscle' },
  { id: 'hatch', x: 18.7, y: 18.5, color: '#f1f5f9', roof: '#94a3b8', label: 'white hatchback' },
  { id: 'sedan', x: 25.5, y: 18.4, color: '#4f772d', roof: '#31572c', label: 'green sedan' },
  { id: 'luxury', x: 31.2, y: 13.9, color: '#0b0f19', roof: '#374151', label: 'black luxury sedan' },
];
const props = [
  { kind: 'lamp', x: 12.5, y: 15.2 }, { kind: 'lamp', x: 22.5, y: 15.2 }, { kind: 'lamp', x: 30.5, y: 15.2 },
  { kind: 'tires', x: 10.6, y: 16.4 }, { kind: 'fence', x: 8.2, y: 17.1 }, { kind: 'container', x: 5.5, y: 26.4 },
  { kind: 'crane', x: 3.5, y: 28.5 }, { kind: 'billboard', x: 12.5, y: 8.5, text: 'HUSTLE\nGRIND\nWIN' }, { kind: 'billboard', x: 34.2, y: 10.5, text: 'LEGACY' },
];

function diamond(ctx, p, cam, fill, stroke = '#0005') {
  const hw = (TILE_WIDTH / 2) * cam.zoom;
  const hh = (TILE_HEIGHT / 2) * cam.zoom;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - hh); ctx.lineTo(p.x + hw, p.y); ctx.lineTo(p.x, p.y + hh); ctx.lineTo(p.x - hw, p.y); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(1, cam.zoom); ctx.stroke();
}
function drawTile(ctx, cam, tile) {
  const p = screenPoint(tile, cam);
  const isRoad = roads.some((r) => tile.x >= r.x && tile.x < r.x + r.w && tile.y >= r.y && tile.y < r.y + r.h);
  const isSidewalk = sidewalks.some((r) => tile.x >= r.x && tile.x < r.x + r.w && tile.y >= r.y && tile.y < r.y + r.h);
  diamond(ctx, p, cam, isRoad ? '#3b4248' : isSidewalk ? '#8d99ae' : ((tile.x + tile.y) % 2 ? '#2f5134' : '#29482f'));
  if (isRoad && (tile.x + tile.y) % 3 === 0) { ctx.strokeStyle = '#20252a'; ctx.beginPath(); ctx.moveTo(p.x - 13 * cam.zoom, p.y); ctx.lineTo(p.x + 6 * cam.zoom, p.y + 4 * cam.zoom); ctx.stroke(); }
}
function drawShadow(ctx, point, cam, w, h, alpha = 0.28) { ctx.fillStyle = `rgba(0,0,0,${alpha})`; ctx.beginPath(); ctx.ellipse(point.x, point.y + 8 * cam.zoom, w * cam.zoom, h * cam.zoom, 0, 0, Math.PI * 2); ctx.fill(); }
function drawIsoBox(ctx, cam, entity, assets) {
  const base = screenPoint(entity, cam); const w = entity.w * TILE_WIDTH * 0.5 * cam.zoom; const d = entity.h * TILE_HEIGHT * 0.5 * cam.zoom; const height = (44 + entity.floors * 28) * cam.zoom;
  const sprite = assets?.buildings?.[entity.id];
  drawShadow(ctx, base, cam, entity.w * 18, entity.h * 8, 0.34);
  if (sprite) ctx.drawImage(sprite, base.x - w * 0.6, base.y - height - d, w * 1.2, height + d + 12 * cam.zoom);
  else { ctx.fillStyle = entity.wall; ctx.fillRect(base.x - w * 0.5, base.y - height, w, height);
  ctx.fillStyle = '#0004'; ctx.fillRect(base.x + w * 0.18, base.y - height + 8 * cam.zoom, w * 0.32, height - 8 * cam.zoom);
  ctx.fillStyle = entity.roof; ctx.beginPath(); ctx.moveTo(base.x - w * .55, base.y - height); ctx.lineTo(base.x, base.y - height - d); ctx.lineTo(base.x + w * .55, base.y - height); ctx.lineTo(base.x, base.y - height + d); ctx.closePath(); ctx.fill();
  for (let i = 0; i < Math.max(2, entity.w); i += 1) { ctx.fillStyle = entity.id === 'blackstone' ? '#8ecae655' : '#ffd16655'; ctx.fillRect(base.x - w * .43 + i * 18 * cam.zoom, base.y - height + 18 * cam.zoom, 10 * cam.zoom, 14 * cam.zoom); }
  ctx.fillStyle = entity.accent; ctx.fillRect(base.x - w * .44, base.y - height + 38 * cam.zoom, w * .88, 16 * cam.zoom);
  ctx.fillStyle = '#111'; ctx.font = `${8 * cam.zoom}px monospace`; ctx.fillText(entity.sign, base.x - w * .4, base.y - height + 50 * cam.zoom);
  if (entity.id === 'garage') { ctx.fillStyle = '#1f2937'; ctx.fillRect(base.x - 24 * cam.zoom, base.y - 34 * cam.zoom, 48 * cam.zoom, 34 * cam.zoom); ctx.fillStyle = '#f97316'; ctx.fillRect(base.x - 20 * cam.zoom, base.y - 29 * cam.zoom, 40 * cam.zoom, 4 * cam.zoom); }
  }
}
function drawVehicle(ctx, cam, car, assets) {
  const p = screenPoint(car, cam); const sprite = assets?.vehicles?.[car.id]; drawShadow(ctx, p, cam, 24, 7, 0.26); if (sprite) { ctx.drawImage(sprite, p.x - 35 * cam.zoom, p.y - 28 * cam.zoom, 70 * cam.zoom, 35 * cam.zoom); return; } ctx.fillStyle = car.color; ctx.beginPath(); ctx.moveTo(p.x - 28 * cam.zoom, p.y); ctx.lineTo(p.x - 8 * cam.zoom, p.y - 12 * cam.zoom); ctx.lineTo(p.x + 28 * cam.zoom, p.y - 4 * cam.zoom); ctx.lineTo(p.x + 12 * cam.zoom, p.y + 10 * cam.zoom); ctx.closePath(); ctx.fill(); ctx.fillStyle = car.roof; ctx.fillRect(p.x - 5 * cam.zoom, p.y - 16 * cam.zoom, 20 * cam.zoom, 10 * cam.zoom); ctx.fillStyle = '#111'; [-16, 16].forEach((x) => { ctx.beginPath(); ctx.arc(p.x + x * cam.zoom, p.y + 8 * cam.zoom, 4 * cam.zoom, 0, Math.PI * 2); ctx.fill(); });
}
function drawCharacter(ctx, cam, entity, tick, assets) {
  const p = screenPoint(entity, cam); const bob = entity.kind === 'player' && tick % 32 < 16 ? -2 : 0; const sprite = entity.kind === 'player' ? assets?.characters?.johnny : assets?.characters?.npc; drawShadow(ctx, p, cam, 11, 4, 0.28); const s = cam.zoom; ctx.imageSmoothingEnabled = false; if (sprite) { ctx.drawImage(sprite, p.x - 18 * s, p.y - 52 * s + bob, 36 * s, 52 * s); return; }
  ctx.fillStyle = entity.kind === 'player' ? '#111827' : '#334155'; ctx.fillRect(p.x - 6 * s, p.y - 24 * s + bob, 12 * s, 20 * s); ctx.fillStyle = '#5a3825'; ctx.fillRect(p.x - 5 * s, p.y - 34 * s + bob, 10 * s, 10 * s); ctx.fillStyle = '#151515'; ctx.fillRect(p.x - 8 * s, p.y - 41 * s + bob, 16 * s, 9 * s); ctx.fillStyle = entity.kind === 'player' ? '#d4af37' : entity.color; ctx.fillRect(p.x - 3 * s, p.y - 18 * s + bob, 6 * s, 7 * s); ctx.fillStyle = '#0f172a'; ctx.fillRect(p.x - 6 * s, p.y - 4 * s + bob, 5 * s, 12 * s); ctx.fillRect(p.x + 1 * s, p.y - 4 * s + bob, 5 * s, 12 * s); ctx.fillStyle = '#f8fafc'; ctx.fillRect(p.x - 7 * s, p.y + 7 * s + bob, 6 * s, 3 * s); ctx.fillRect(p.x + 1 * s, p.y + 7 * s + bob, 6 * s, 3 * s);
}
function drawProp(ctx, cam, prop, assets) {
  const p = screenPoint(prop, cam); const sprite = assets?.props?.[prop.kind]; drawShadow(ctx, p, cam, 8, 3, 0.18); if (sprite && ['lamp', 'container', 'billboard', 'crane'].includes(prop.kind)) { ctx.drawImage(sprite, p.x - 28 * cam.zoom, p.y - 72 * cam.zoom, 56 * cam.zoom, 72 * cam.zoom); return; } ctx.fillStyle = '#475569';
  if (prop.kind === 'lamp') { ctx.fillRect(p.x - 2 * cam.zoom, p.y - 42 * cam.zoom, 4 * cam.zoom, 42 * cam.zoom); ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(p.x, p.y - 45 * cam.zoom, 7 * cam.zoom, 0, Math.PI * 2); ctx.fill(); }
  if (prop.kind === 'tires') { for (let i = 0; i < 3; i += 1) { ctx.strokeStyle = '#111'; ctx.lineWidth = 5 * cam.zoom; ctx.beginPath(); ctx.arc(p.x + i * 8 * cam.zoom, p.y - i * 3 * cam.zoom, 6 * cam.zoom, 0, Math.PI * 2); ctx.stroke(); } }
  if (prop.kind === 'container') { ctx.fillStyle = '#2563eb'; ctx.fillRect(p.x - 28 * cam.zoom, p.y - 20 * cam.zoom, 56 * cam.zoom, 24 * cam.zoom); ctx.strokeStyle = '#93c5fd'; for (let i = -20; i < 24; i += 10) { ctx.strokeRect(p.x + i * cam.zoom, p.y - 18 * cam.zoom, 8 * cam.zoom, 20 * cam.zoom); } }
  if (prop.kind === 'fence') { ctx.strokeStyle = '#94a3b8'; for (let i = 0; i < 6; i += 1) { ctx.beginPath(); ctx.moveTo(p.x + i * 9 * cam.zoom, p.y - 18 * cam.zoom); ctx.lineTo(p.x + i * 9 * cam.zoom, p.y); ctx.stroke(); } }
  if (prop.kind === 'crane') { ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4 * cam.zoom; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 16 * cam.zoom, p.y - 70 * cam.zoom); ctx.lineTo(p.x + 62 * cam.zoom, p.y - 82 * cam.zoom); ctx.stroke(); }
  if (prop.kind === 'billboard') { ctx.fillStyle = '#111827'; ctx.fillRect(p.x - 28 * cam.zoom, p.y - 55 * cam.zoom, 56 * cam.zoom, 34 * cam.zoom); ctx.fillStyle = '#f5c542'; ctx.font = `${7 * cam.zoom}px monospace`; prop.text.split('\n').forEach((line, i) => ctx.fillText(line, p.x - 23 * cam.zoom, p.y - (43 - i * 10) * cam.zoom)); }
}
function drawScene(ctx, canvas, state, engine, tick, assets) {
  const cam = makeCamera(state.cameraMode, { position: engine.position }, canvas); ctx.clearRect(0, 0, canvas.width, canvas.height); const sky = ctx.createLinearGradient(0, 0, 0, canvas.height); sky.addColorStop(0, '#6b8798'); sky.addColorStop(1, '#17212b'); ctx.fillStyle = sky; ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let x = 0; x < world.width; x += 1) for (let y = 0; y < world.height; y += 1) drawTile(ctx, cam, { x, y });
  const renderables = [...props.map((p) => ({ ...p, depth: p.x + p.y + 0.25 })), ...buildings.map((b) => ({ ...b, depth: b.x + b.y + b.w + b.h })), ...vehicles.map((v) => ({ ...v, depth: v.x + v.y + 0.5 })), ...npcs.map((n) => ({ ...n, kind: 'npc', depth: n.x + n.y + 1 })), { ...engine.position, name: 'Johnny', kind: 'player', color: '#d4af37', depth: engine.position.x + engine.position.y + 1 }].sort((a, b) => a.depth - b.depth);
  renderables.forEach((entity) => { if (entity.w) drawIsoBox(ctx, cam, entity, assets); else if (entity.label) drawVehicle(ctx, cam, entity, assets); else if (entity.kind === 'npc' || entity.kind === 'player') drawCharacter(ctx, cam, entity, tick, assets); else drawProp(ctx, cam, entity, assets); });
  const lights = props.filter((p) => p.kind === 'lamp').map((p) => ({ ...screenPoint(p, cam), color: 'rgba(255,200,91,.42)' })); lights.push(...buildings.map((b) => ({ ...screenPoint({ x: b.x + 0.5, y: b.y + b.h - 0.5 }, cam), color: 'rgba(255,180,80,.26)' }))); drawLighting(ctx, canvas.width, canvas.height, engine.time.minutes, lights);
}
export function GameCanvas() {
  const canvasRef = useRef(null); const { state, dispatch } = useGame(); const stateRef = useRef(state); const engineRef = useRef({ position: state.player.position, time: state.time }); const assetsRef = useRef(null); stateRef.current = state;
  useEffect(() => { engineRef.current.position = state.player.position; engineRef.current.time = state.time; }, [state.player.position, state.time]);
  useEffect(() => { const canvas = canvasRef.current; const ctx = canvas.getContext('2d'); let last = performance.now(); let raf = 0; let lastSync = 0; let disposed = false; let tick = 0; const resize = () => { const ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, 3)); canvas.width = Math.floor(window.innerWidth * ratio); canvas.height = Math.floor(window.innerHeight * ratio); canvas.style.width = '100vw'; canvas.style.height = '100vh'; }; const startLoop = async () => { assetsRef.current = await preloadAssets(); if (!disposed) raf = requestAnimationFrame(loop); }; const loop = (now) => { if (disposed || !assetsRef.current) return; const dt = Math.min(0.033, (now - last) / 1000); last = now; tick += 1; const uiState = stateRef.current; const engine = engineRef.current; if (uiState.joystick.active) engine.position = moveWithCollisions(engine.position, uiState.joystick, dt); const totalMinutes = engine.time.minutes + dt * 60; engine.time = { day: engine.time.day + Math.floor(totalMinutes / 1440), minutes: totalMinutes % 1440 }; drawScene(ctx, canvas, uiState, engine, tick, assetsRef.current); if (now - lastSync > 250) { lastSync = now; dispatch({ type: 'SYNC_ENGINE', position: engine.position, time: engine.time }); } raf = requestAnimationFrame(loop); }; resize(); window.addEventListener('resize', resize, { passive: true }); startLoop(); return () => { disposed = true; cancelAnimationFrame(raf); window.removeEventListener('resize', resize); }; }, [dispatch]);
  return <canvas ref={canvasRef} className="game-canvas" aria-label="Johnny's CEO Old Town isometric game canvas" />;
}
