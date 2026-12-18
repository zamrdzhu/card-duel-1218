// state.js — one duel's state and the rules that move it: dealing,
// playing a card, lane combat, fatigue, and win / loss detection.
// Pure logic, no DOM: render.js draws whatever this holds.

import { byId, YOUR_DECK, WARDEN_DECK } from './cards.js';

// Small seeded RNG so ?seed= deals the same duel every time.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(ids, rng) {
  const deck = [...ids];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

let uid = 0;
export function instance(id) {
  const card = byId(id);
  return { ...card, uid: ++uid, hp: card.health, ready: false, hurt: false };
}

export function newDuel({ seed = 1, difficulty = 'standard' } = {}) {
  const rng = makeRng(seed);
  const foeHp = difficulty === 'brutal' ? 22 : difficulty === 'casual' ? 15 : 18;
  const state = {
    screen: 'title', // title | battle | won | lost
    difficulty,
    round: 1,
    turn: 'you',
    busy: false,
    selected: -1,
    message: 'Your move — play a card, then end your turn.',
    log: [],
    stats: { dealt: 0, taken: 0, played: 0, slain: 0 },
    you: hero(20, shuffle(YOUR_DECK, rng)),
    foe: hero(foeHp, shuffle(WARDEN_DECK, rng)),
    lanes: [emptyLane(), emptyLane(), emptyLane()],
  };
  draw(state.you, 5); // the challenger opens with one extra card
  draw(state.foe, 4);
  startTurn(state, 'you');
  return state;
}

function hero(hp, deck) {
  return { hp, maxHp: hp, deck, hand: [], energy: 0, maxEnergy: 0, fatigue: 0 };
}
function emptyLane() { return { you: null, foe: null }; }

export function draw(side, n) {
  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0) {
      side.fatigue += 1;
      side.hp -= side.fatigue;
    } else if (side.hand.length < 7) {
      side.hand.push(instance(side.deck.pop()));
    } else {
      side.deck.pop(); // hand full: the card burns away
    }
  }
}

export function startTurn(state, who) {
  const side = state[who];
  if (who === 'you') state.round = Math.min(30, state.round);
  side.maxEnergy = Math.min(8, 2 + state.round);
  side.energy = side.maxEnergy;
  for (const lane of state.lanes) if (lane[who]) lane[who].ready = true;
  state.turn = who;
}

// Can `who` legally play hand[index] into lane laneIndex right now?
export function canPlay(state, who, index, laneIndex) {
  const card = state[who].hand[index];
  if (!card || card.cost > state[who].energy) return false;
  if (card.kind === 'beast') return !state.lanes[laneIndex][who];
  if (card.ability === 'burn') return true; // any lane, or the hero
  return laneIndex === 0; // heal / riptide need no target: play anywhere
}

// Play a card. Returns a list of events for render/audio to celebrate.
export function playCard(state, who, index, laneIndex) {
  const side = state[who];
  const other = who === 'you' ? 'foe' : 'you';
  const [card] = side.hand.splice(index, 1);
  side.energy -= card.cost;
  const events = [{ type: 'play', who, card, lane: laneIndex }];
  if (who === 'you') state.stats.played += 1;

  if (card.kind === 'beast') {
    card.ready = card.ability === 'swift';
    state.lanes[laneIndex][who] = card;
    if (card.ability === 'mend') heal(state, who, 2, events);
    if (card.ability === 'draw') draw(side, 1);
  } else if (card.ability === 'burn') {
    const target = state.lanes[laneIndex][other];
    if (target) damageBeast(state, other, laneIndex, card.power, events);
    else damageHero(state, other, card.power, events);
  } else if (card.ability === 'burnAll') {
    state.lanes.forEach((lane, i) => {
      if (lane[other]) damageBeast(state, other, i, card.power, events);
    });
  } else if (card.ability === 'heal') {
    heal(state, who, card.power, events);
  }
  checkEnd(state);
  return events;
}

export function heal(state, who, amount, events) {
  const side = state[who];
  const healed = Math.min(amount, side.maxHp - side.hp);
  side.hp += healed;
  events.push({ type: 'heal', who, amount: healed });
}

export function damageHero(state, who, amount, events) {
  state[who].hp -= amount;
  if (who === 'foe') state.stats.dealt += amount;
  else state.stats.taken += amount;
  events.push({ type: 'heroHit', who, amount });
}

export function damageBeast(state, who, laneIndex, amount, events) {
  const beast = state.lanes[laneIndex][who];
  if (!beast) return;
  const soaked = beast.ability === 'guard' && amount > 1 ? amount - 1 : amount;
  beast.hp -= soaked;
  beast.hurt = beast.hp < beast.health;
  events.push({ type: 'beastHit', who, lane: laneIndex, amount: soaked, card: beast });
  if (beast.hp <= 0) {
    state.lanes[laneIndex][who] = null;
    if (who === 'foe') state.stats.slain += 1;
    events.push({ type: 'slain', who, lane: laneIndex, card: beast });
  }
}

// Every ready beast of `who` strikes down its lane: the opposing beast
// if one stands there (and takes its power back), else the hero.
export function attackPhase(state, who) {
  const other = who === 'you' ? 'foe' : 'you';
  const events = [];
  state.lanes.forEach((lane, i) => {
    const attacker = lane[who];
    if (!attacker || !attacker.ready || state.screen !== 'battle') return;
    attacker.ready = false;
    events.push({ type: 'attack', who, lane: i, card: attacker });
    const defender = lane[other];
    if (defender) {
      const before = defender.hp;
      damageBeast(state, other, i, attacker.power, events);
      if (attacker.ability === 'pierce' && before - attacker.power < 0) {
        damageHero(state, other, attacker.power - before, events);
      }
      if (state.lanes[i][who]) damageBeast(state, who, i, defender.power, events);
    } else {
      damageHero(state, other, attacker.power, events);
    }
    checkEnd(state);
  });
  return events;
}

export function checkEnd(state) {
  if (state.screen !== 'battle') return;
  if (state.foe.hp <= 0) state.screen = 'won';
  else if (state.you.hp <= 0) state.screen = 'lost';
}
