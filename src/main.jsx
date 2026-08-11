import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { createRoot } from 'react-dom/client';
import { GameCanvas } from './components/Canvas/GameCanvas.jsx';
import { HUD } from './components/UI/HUD.jsx';
import { PhoneOverlay } from './components/UI/PhoneOverlay.jsx';
import { DialogueBox } from './components/UI/DialogueBox.jsx';
import { ActionControls } from './components/UI/ActionControls.jsx';
import { vehicles } from './data/vehicles.js';
import { missions } from './data/missions.js';
import { npcs } from './data/npcs.js';
import { createInitialState, gameReducer } from './systems/GameState.jsx';
import './styles.css';

const GameContext = createContext(null);
export const useGame = () => useContext(GameContext);

function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  useEffect(() => {
    const save = window.setTimeout(() => {
      localStorage.setItem('johnnys-ceo-save', JSON.stringify(state));
    }, 150);
    return () => window.clearTimeout(save);
  }, [state.player.money, state.vehiclesOwned.length, state.listedVehicles.length, state.mission.step, state.phoneOpen]);

  const value = useMemo(() => ({ state, dispatch, vehicles, missions, npcs }), [state]);

  return (
    <GameContext.Provider value={value}>
      <main className="app-shell">
        <GameCanvas />
        <HUD />
        <ActionControls />
        {state.phoneOpen && <PhoneOverlay />}
        {state.dialogue && <DialogueBox />}
        <div className="safe-hint">Tap people/cars/signs • Pinch or map button changes camera • Auto-save enabled</div>
      </main>
    </GameContext.Provider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
