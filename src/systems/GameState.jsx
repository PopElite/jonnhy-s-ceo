import { starterVehicle } from '../data/vehicles.js';

const saveKey = 'johnnys-ceo-save';
export const playerTemplate = {
  name: 'Johnny', money: 2487,
  reputation: { global: 5, popular: 10, luxury: 0, mechanics: 8 },
  stats: { finance: 4, charisma: 7, intelligence: 5, leadership: 3, style: 6 },
  currentVehicle: null, inventory: [], properties: ['garage_oldtown_01'], position: { x: 430, y: 390 },
};
const fresh = {
  player: playerTemplate,
  time: { minutes: 8 * 60, day: 1 },
  cameraMode: 'exploration', phoneOpen: false, selectedApp: 'banking', joystick: { x: 0, y: 0, active: false },
  vehiclesOwned: [], listedVehicles: [],
  mission: { id: 'from_nothing', step: 0, trust: 48, repaired: false },
  dialogue: { speaker: 'Malik', portrait: '🔧', text: "Rent's due, boss. Buy a cheap runner, I'll fix the engine, then Sarah can sell the dream.", choices: ['Find a private seller', 'Open marketplace'] },
};
export function createInitialState() {
  try { return { ...fresh, ...JSON.parse(localStorage.getItem(saveKey)) }; } catch { return fresh; }
}
const advanceStep = (s, step) => ({ ...s, mission: { ...s.mission, step } });
export function gameReducer(state, action) {
  switch (action.type) {
    case 'MOVE': return { ...state, player: { ...state.player, position: action.position } };
    case 'JOYSTICK': return { ...state, joystick: action.joystick };
    case 'TIME': { const total = state.time.minutes + action.delta; return { ...state, time: { day: state.time.day + Math.floor(total / 1440), minutes: total % 1440 } }; }
    case 'CAMERA': return { ...state, cameraMode: action.mode };
    case 'PHONE': return { ...state, phoneOpen: action.open ?? !state.phoneOpen, selectedApp: action.app ?? state.selectedApp };
    case 'DIALOGUE': return { ...state, dialogue: action.dialogue };
    case 'BUY_CAR': if (state.player.money < 900) return state; return advanceStep({ ...state, player: { ...state.player, money: state.player.money - 900, currentVehicle: starterVehicle.id }, vehiclesOwned: [{ ...starterVehicle, condition: 38, acquiredFor: 900 }] }, 2);
    case 'REPAIR_CAR': if (!state.vehiclesOwned.length || state.player.money < 320) return state; return advanceStep({ ...state, player: { ...state.player, money: state.player.money - 320 }, mission: { ...state.mission, repaired: true }, vehiclesOwned: state.vehiclesOwned.map(v => ({ ...v, condition: 71, marketValue: 2300 })) }, 3);
    case 'LIST_CAR': return advanceStep({ ...state, listedVehicles: state.vehiclesOwned }, 4);
    case 'SELL_CAR': return advanceStep({ ...state, player: { ...state.player, money: state.player.money + 2350, reputation: { ...state.player.reputation, global: state.player.reputation.global + 3 } }, vehiclesOwned: [], listedVehicles: [] }, 5);
    case 'NEGOTIATE': return { ...state, mission: { ...state.mission, trust: Math.max(0, Math.min(100, state.mission.trust + action.amount)) } };
    default: return state;
  }
}
