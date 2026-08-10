import React, { useEffect, useRef } from 'react';
import { useGame } from '../../main.jsx';
import { npcs } from '../../data/npcs.js';
import { makeCamera, screenPoint } from '../../engine/Camera.js';
import { drawLighting } from '../../engine/DynamicLighting.js';
import { moveWithCollisions } from '../../engine/Physics.js';

const buildings = [
  { name: "Johnny's Garage", x: 295, y: 250, w: 210, h: 130, c: '#8b4a2f', sign: 'WE FIX • WE FIND • WE SELL' },
  { name: 'Car Market', x: 650, y: 325, w: 180, h: 95, c: '#455a64', sign: 'PRIVATE SELLERS' },
  { name: 'Blackstone Motors', x: 820, y: 205, w: 230, h: 135, c: '#17191d', sign: 'VISION RISK POWER' },
  { name: 'Sarah Listings', x: 670, y: 500, w: 210, h: 120, c: '#263238', sign: 'CUSTOMERS TODAY' },
];
const trafficCars = [
  { x: 720, y: 350, c: '#b23a48' },
  { x: 455, y: 350, c: '#8d99ae' },
  { x: 900, y: 390, c: '#111827' },
  { x: 580, y: 210, c: '#e9c46a' },
];

function drawBuilding(ctx, cam, building) {
  const p = screenPoint(building, cam);
  ctx.fillStyle = 'rgba(0,0,0,.32)';
  ctx.fillRect(p.x + 10 * cam.zoom, p.y - 62 * cam.zoom, building.w * 0.65 * cam.zoom, building.h * 0.36 * cam.zoom);
  ctx.fillStyle = building.c;
  ctx.fillRect(p.x, p.y - 90 * cam.zoom, building.w * 0.65 * cam.zoom, building.h * 0.36 * cam.zoom);
  ctx.fillStyle = '#f7d774';
  ctx.font = `${12 * cam.zoom}px system-ui`;
  ctx.fillText(building.name, p.x + 8, p.y - 55 * cam.zoom);
  ctx.font = `${8 * cam.zoom}px system-ui`;
  ctx.fillText(building.sign, p.x + 8, p.y - 38 * cam.zoom);
}

function drawCar(ctx, cam, car) {
  const p = screenPoint(car, cam);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath();
  ctx.ellipse(p.x + 5 * cam.zoom, p.y + 4 * cam.zoom, 28 * cam.zoom, 8 * cam.zoom, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = car.c;
  ctx.fillRect(p.x - 18 * cam.zoom, p.y - 10 * cam.zoom, 46 * cam.zoom, 20 * cam.zoom);
  ctx.fillStyle = '#d9edff';
  ctx.fillRect(p.x - 4 * cam.zoom, p.y - 15 * cam.zoom, 20 * cam.zoom, 10 * cam.zoom);
}

function drawCharacter(ctx, cam, entity) {
  const p = screenPoint(entity, cam);
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 11 * cam.zoom, 18 * cam.zoom, 7 * cam.zoom, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = entity.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y - 20 * cam.zoom, 10 * cam.zoom, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = entity.kind === 'player' ? '#111' : '#2b2d42';
  ctx.fillRect(p.x - 9 * cam.zoom, p.y - 11 * cam.zoom, 18 * cam.zoom, 30 * cam.zoom);
  ctx.fillStyle = '#ffd166';
  ctx.font = `${10 * cam.zoom}px monospace`;
  ctx.fillText(entity.kind === 'player' ? 'J' : entity.name[0], p.x - 4 * cam.zoom, p.y + 5 * cam.zoom);
}

function drawScene(ctx, canvas, state, engine) {
  const cam = makeCamera(state.cameraMode, engine.position, canvas);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#203b3f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let x = 80; x < 1120; x += 80) {
    for (let y = 100; y < 760; y += 80) {
      const p = screenPoint({ x, y }, cam);
      ctx.strokeStyle = 'rgba(255,255,255,.08)';
      ctx.strokeRect(p.x, p.y, 68 * cam.zoom, 34 * cam.zoom);
    }
  }

  ctx.strokeStyle = '#59646a';
  ctx.lineWidth = 38 * cam.zoom;
  [{ x1: 170, y1: 455, x2: 1040, y2: 455 }, { x1: 590, y1: 145, x2: 590, y2: 680 }].forEach((road) => {
    const a = screenPoint({ x: road.x1, y: road.y1 }, cam);
    const b = screenPoint({ x: road.x2, y: road.y2 }, cam);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  });

  const renderables = [
    ...buildings.map((building) => ({ ...building, kind: 'building', sortY: building.y + building.h })),
    ...trafficCars.map((car) => ({ ...car, kind: 'car', sortY: car.y + 12 })),
    ...npcs.map((npc) => ({ ...npc, kind: 'npc', sortY: npc.y })),
    { ...engine.position, name: 'Johnny', color: '#f2c94c', kind: 'player', sortY: engine.position.y },
  ].sort((a, b) => a.sortY - b.sortY);

  renderables.forEach((entity) => {
    if (entity.kind === 'building') drawBuilding(ctx, cam, entity);
    if (entity.kind === 'car') drawCar(ctx, cam, entity);
    if (entity.kind === 'npc' || entity.kind === 'player') drawCharacter(ctx, cam, entity);
  });

  const lights = [...buildings.map((building) => screenPoint({ x: building.x + 30, y: building.y + 30 }, cam)), ...trafficCars.map((car) => screenPoint(car, cam))]
    .map((p) => ({ ...p, color: 'rgba(255,197,92,.35)' }));
  drawLighting(ctx, canvas.width, canvas.height, engine.time.minutes, lights);
}

export function GameCanvas() {
  const canvasRef = useRef(null);
  const { state, dispatch } = useGame();
  const stateRef = useRef(state);
  const engineRef = useRef({ position: state.player.position, time: state.time });
  stateRef.current = state;

  useEffect(() => {
    engineRef.current.position = state.player.position;
    engineRef.current.time = state.time;
  }, [state.player.position, state.time]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let last = performance.now();
    let raf = 0;
    let lastSync = 0;
    let disposed = false;

    const resize = () => {
      const ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, 3));
      canvas.width = Math.floor(window.innerWidth * ratio);
      canvas.height = Math.floor(window.innerHeight * ratio);
      canvas.style.width = '100vw';
      canvas.style.height = '100vh';
    };

    const loop = (now) => {
      if (disposed) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const uiState = stateRef.current;
      const engine = engineRef.current;

      if (uiState.joystick.active) {
        engine.position = moveWithCollisions(engine.position, uiState.joystick, dt);
      }
      const totalMinutes = engine.time.minutes + dt * 60;
      engine.time = { day: engine.time.day + Math.floor(totalMinutes / 1440), minutes: totalMinutes % 1440 };

      drawScene(ctx, canvas, uiState, engine);

      if (now - lastSync > 250) {
        lastSync = now;
        dispatch({ type: 'SYNC_ENGINE', position: engine.position, time: engine.time });
      }
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [dispatch]);

  return <canvas ref={canvasRef} className="game-canvas" aria-label="Johnny's CEO Old Town game canvas" />;
}
