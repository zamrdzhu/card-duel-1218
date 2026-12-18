// ai.js — Warden Vex, the opponent. Readable on purpose: she answers
// your biggest threat first, saves burn for a beast she cannot trade
// with, and only points it at your hero when it nearly ends the duel.

import { canPlay } from './state.js';

// Score every legal (card, lane) play and return the best, or null.
export function choosePlay(state) {
  let best = null;
  state.foe.hand.forEach((card, index) => {
    for (let lane = 0; lane < 3; lane++) {
      if (!canPlay(state, 'foe', index, lane)) continue;
      const score = scorePlay(state, card, lane);
      if (score !== null && (!best || score > best.score)) {
        best = { index, lane, score };
      }
    }
  });
  return best;
}

function scorePlay(state, card, lane) {
  const yourBeast = state.lanes[lane].you;
  const herBeast = state.lanes[lane].foe;

  if (card.kind === 'beast') {
    let score = card.power * 2 + card.health + card.cost;
    if (yourBeast && !herBeast) score += 6; // block an open lane
    if (yourBeast && card.power >= yourBeast.hp) score += 5; // clean trade
    if (card.ability === 'guard') score += 3;
    if (card.ability === 'swift') score += 3;
    if (card.ability === 'draw' || card.ability === 'mend') score += 2;
    return score;
  }
  if (card.ability === 'burn') {
    if (yourBeast && card.power >= yourBeast.hp && yourBeast.power >= 3) {
      return 14 + yourBeast.power; // remove a real threat
    }
    if (!yourBeast && state.you.hp <= card.power + 2) return 30; // lethal-ish
    return null; // hold the burn
  }
  if (card.ability === 'burnAll') {
    const targets = state.lanes.filter((l) => l.you).length;
    const kills = state.lanes.filter((l) => l.you && l.you.hp <= card.power).length;
    return targets >= 2 ? 8 + kills * 6 : null;
  }
  if (card.ability === 'heal') {
    return state.foe.hp <= 9 ? 16 : null;
  }
  return 1;
}

// A one-line tell so the player can read her intent each turn.
export function wardenTell(state) {
  const open = state.lanes.filter((l) => l.you && !l.foe).length;
  if (state.foe.hp <= 6) return 'Vex is cornered — expect her biggest card.';
  if (open >= 2) return 'Vex eyes your open lanes. She will block.';
  if (state.you.hp <= 8) return 'Vex smells the finish. Guard your hero.';
  return 'Vex studies the lanes, patient as winter.';
}
