import { starterVehicle } from '../data/vehicles.js';

const saveKey = 'johnnys-ceo-save';

export const playerTemplate = {
  name: 'Johnny',
  money: 2487,
  reputation: { global: 5, popular: 10, luxury: 0, mechanics: 8 },
  stats: { finance: 4, charisma: 7, intelligence: 5, leadership: 3, style: 6 },
  currentVehicle: null,
  inventory: [],
  properties: ['garage_oldtown_01'],
  position: { x: 16, y: 18 },
};

const fresh = {
  player: playerTemplate,
  time: { minutes: 8 * 60, day: 1 },
  cameraMode: 'exploration',
  phoneOpen: false,
  selectedApp: 'banking',
  joystick: { x: 0, y: 0, active: false, pointerId: null },
  vehiclesOwned: [],
  listedVehicles: [],
  mission: { id: 'from_nothing', step: 0, trust: 48, repaired: false },
  dialogue: {
    speaker: 'Malik',
    portrait: '🔧',
    text: "Rent's due, boss. Buy a cheap runner, I'll fix the engine, then Sarah can sell the dream.",
    choices: ['Find a private seller', 'Open marketplace'],
  },
};

export function createInitialState() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (!saved) return fresh;
    const position = saved.player?.position;
    const migratedPlayer = position && (position.x > 42 || position.y > 34)
      ? { ...saved.player, position: fresh.player.position }
      : saved.player;
    return { ...fresh, ...saved, player: { ...fresh.player, ...migratedPlayer } };
  } catch {
    return fresh;
  }
}

const advanceStep = (state, step) => ({ ...state, mission: { ...state.mission, step } });

export function gameReducer(state, action) {
  switch (action.type) {
    case 'SYNC_ENGINE':
      return { ...state, player: { ...state.player, position: action.position }, time: action.time };
    case 'JOYSTICK':
      return { ...state, joystick: action.joystick };
    case 'CAMERA':
      return { ...state, cameraMode: action.mode };
    case 'PHONE':
      return { ...state, phoneOpen: action.open ?? !state.phoneOpen, selectedApp: action.app ?? state.selectedApp };
    case 'DIALOGUE':
      return { ...state, dialogue: action.dialogue };
    case 'BUY_CAR':
      if (state.player.money < starterVehicle.purchasePrice || state.vehiclesOwned.some((v) => v.id === starterVehicle.id)) return state;
      return advanceStep({
        ...state,
        player: { ...state.player, money: state.player.money - starterVehicle.purchasePrice, currentVehicle: starterVehicle.id },
        vehiclesOwned: [{ ...starterVehicle, condition: 38, acquiredFor: starterVehicle.purchasePrice }],
      }, 2);
    case 'REPAIR_CAR':
      if (!state.vehiclesOwned.length || state.player.money < 320 || state.mission.repaired) return state;
      return advanceStep({
        ...state,
        player: { ...state.player, money: state.player.money - 320 },
        mission: { ...state.mission, repaired: true },
        vehiclesOwned: state.vehiclesOwned.map((vehicle) => ({ ...vehicle, condition: 71, marketValue: 2300, defect: null })),
      }, 3);
    case 'LIST_CAR':
      if (!state.mission.repaired || !state.vehiclesOwned.length) return state;
      return advanceStep({ ...state, listedVehicles: state.vehiclesOwned }, 4);
    case 'SELL_CAR':
      if (!state.listedVehicles.length) return state;
      return advanceStep({
        ...state,
        player: {
          ...state.player,
          money: state.player.money + 2350,
          currentVehicle: null,
          reputation: { ...state.player.reputation, global: state.player.reputation.global + 3 },
        },
        vehiclesOwned: [],
        listedVehicles: [],
      }, 5);
    case 'NEGOTIATE':
      return { ...state, mission: { ...state.mission, trust: Math.max(0, Math.min(100, state.mission.trust + action.amount)) } };
    default:
      return state;
  }
}
