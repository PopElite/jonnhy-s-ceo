import React, { useRef, useState } from 'react';
import { useGame } from '../../main.jsx';
import { normalizeStick } from '../../engine/InputHandler.js';

export function ActionControls() {
  const { dispatch } = useGame();
  const start = useRef(null);
  const activePointer = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const begin = (event) => {
    if (activePointer.current !== null) return;
    activePointer.current = event.pointerId;
    start.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const move = (event) => {
    if (activePointer.current !== event.pointerId || !start.current) return;
    const joystick = normalizeStick(start.current, { x: event.clientX, y: event.clientY });
    setKnob({ x: joystick.x * 42, y: joystick.y * 42 });
    dispatch({ type: 'JOYSTICK', joystick: { ...joystick, pointerId: event.pointerId } });
  };

  const end = (event) => {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    start.current = null;
    setKnob({ x: 0, y: 0 });
    dispatch({ type: 'JOYSTICK', joystick: { x: 0, y: 0, active: false, pointerId: null } });
  };

  return (
    <>
      <div className="joystick" onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
        <span style={{ transform: `translate(${knob.x}px,${knob.y}px)` }} />
      </div>
      <div className="actions">
        <button onClick={() => dispatch({ type: 'PHONE', open: true })}>📱Phone</button>
        <button onClick={() => dispatch({ type: 'BUY_CAR' })}>🚗Buy</button>
        <button onClick={() => dispatch({ type: 'REPAIR_CAR' })}>🔧Repair</button>
        <button onClick={() => dispatch({ type: 'SELL_CAR' })}>🤝Sell</button>
      </div>
    </>
  );
}
