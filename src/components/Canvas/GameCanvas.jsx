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
const cars = [{x:720,y:350,c:'#b23a48'},{x:455,y:350,c:'#8d99ae'},{x:900,y:390,c:'#111827'},{x:580,y:210,c:'#e9c46a'}];
function isoRect(ctx, cam, b) { const p=screenPoint({x:b.x,y:b.y},cam); ctx.fillStyle=b.c; ctx.fillRect(p.x, p.y-90*cam.zoom, b.w*.65*cam.zoom, b.h*.36*cam.zoom); ctx.fillStyle='#f7d774'; ctx.font=`${12*cam.zoom}px system-ui`; ctx.fillText(b.name,p.x+8,p.y-55*cam.zoom); ctx.font=`${8*cam.zoom}px system-ui`; ctx.fillText(b.sign,p.x+8,p.y-38*cam.zoom); }
export function GameCanvas(){ const canvasRef=useRef(null); const {state,dispatch}=useGame(); const stateRef=useRef(state); stateRef.current=state;
 useEffect(()=>{ const canvas=canvasRef.current, ctx=canvas.getContext('2d'); let last=performance.now(), raf; const resize=()=>{canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;canvas.style.width='100vw';canvas.style.height='100vh'}; resize(); addEventListener('resize',resize);
 const loop=(now)=>{ const dt=Math.min(.033,(now-last)/1000); last=now; const s=stateRef.current; if(s.joystick.active){ const pos=moveWithCollisions(s.player.position,s.joystick,dt); dispatch({type:'MOVE',position:pos}); } dispatch({type:'TIME',delta:dt*60}); const cam=makeCamera(s.cameraMode,s.player.position,canvas); ctx.clearRect(0,0,canvas.width,canvas.height); ctx.save(); ctx.fillStyle='#203b3f'; ctx.fillRect(0,0,canvas.width,canvas.height);
 for(let x=80;x<1120;x+=80) for(let y=100;y<760;y+=80){ const p=screenPoint({x,y},cam); ctx.strokeStyle='rgba(255,255,255,.08)'; ctx.strokeRect(p.x,p.y,68*cam.zoom,34*cam.zoom); }
 ctx.strokeStyle='#59646a'; ctx.lineWidth=38*cam.zoom; [{x1:170,y1:455,x2:1040,y2:455},{x1:590,y1:145,x2:590,y2:680}].forEach(r=>{const a=screenPoint({x:r.x1,y:r.y1},cam),b=screenPoint({x:r.x2,y:r.y2},cam);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();});
 buildings.forEach(b=>isoRect(ctx,cam,b)); cars.forEach(car=>{const p=screenPoint(car,cam);ctx.fillStyle=car.c;ctx.fillRect(p.x-18*cam.zoom,p.y-10*cam.zoom,46*cam.zoom,20*cam.zoom);ctx.fillStyle='#d9edff';ctx.fillRect(p.x-4*cam.zoom,p.y-15*cam.zoom,20*cam.zoom,10*cam.zoom)});
 const sprites=[...npcs.map(n=>({...n, kind:'npc'})), {...s.player.position,name:'Johnny',color:'#f2c94c',kind:'player'}].sort((a,b)=>a.y-b.y); sprites.forEach(e=>{const p=screenPoint(e,cam);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(p.x,p.y+11*cam.zoom,18*cam.zoom,7*cam.zoom,0,0,7);ctx.fill();ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(p.x,p.y-20*cam.zoom,10*cam.zoom,0,7);ctx.fill();ctx.fillStyle=e.kind==='player'?'#111':'#2b2d42';ctx.fillRect(p.x-9*cam.zoom,p.y-11*cam.zoom,18*cam.zoom,30*cam.zoom);ctx.fillStyle='#ffd166';ctx.font=`${10*cam.zoom}px monospace`;ctx.fillText(e.kind==='player'?'J':e.name[0],p.x-4*cam.zoom,p.y+5*cam.zoom);});
 const lights=[...buildings.map(b=>screenPoint({x:b.x+30,y:b.y+30},cam)),...cars.map(c=>screenPoint(c,cam))].map(p=>({...p,color:'rgba(255,197,92,.35)'})); drawLighting(ctx,canvas.width,canvas.height,s.time.minutes,lights); ctx.restore(); raf=requestAnimationFrame(loop);}; raf=requestAnimationFrame(loop); return()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize)}},[dispatch]); return <canvas ref={canvasRef} className="game-canvas"/> }
