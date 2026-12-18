// main.js — wires the table together: mouse and keyboard input, the
// turn loop (your plays, your attack, Warden Vex's reply), and the
// seeded ?shot= states the screenshots are taken from.

import { newDuel, playCard, attackPhase, startTurn, draw, canPlay, instance, checkEnd } from './state.js';
import { choosePlay } from './ai.js';
import { render, floater } from './render.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let difficulty = params.get('difficulty') || 'standard';
let state = newDuel({ seed, difficulty });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const handlers = { pickCard, playInto, start, setDifficulty };
const drawTable = () => render(state, handlers);

function setDifficulty(d) {
  difficulty = d;
  state = newDuel({ seed, difficulty });
  drawTable();
}

function start() {
  const fresh = Math.floor(Math.random() * 1e9);
  state = newDuel({ seed: params.has('seed') ? seed : fresh, difficulty });
  state.screen = 'battle';
  state.message = 'Round 1 — play a card into a lane, then End Turn.';
  sfx.turn();
  drawTable();
}

function pickCard(index) {
  if (state.screen !== 'battle' || state.busy || state.turn !== 'you') return;
  const card = state.you.hand[index];
  if (!card) return;
  if (card.cost > state.you.energy) {
    state.message = `${card.name} costs ${card.cost} ◆ — you have ${state.you.energy}.`;
    drawTable();
    return;
  }
  state.selected = state.selected === index ? -1 : index;
  if (state.selected >= 0) {
    state.message = card.kind === 'beast'
      ? `${card.name} ready — click a lane (or press A, S, D).`
      : `${card.name} ready — click any lane to cast it.`;
    sfx.pick();
  }
  drawTable();
}

async function playInto(lane) {
  if (state.screen !== 'battle' || state.busy || state.turn !== 'you') return;
  if (state.selected < 0) {
    state.message = 'Pick a card from your hand first.';
    drawTable();
    return;
  }
  const card = state.you.hand[state.selected];
  if (card.kind === 'beast' && state.lanes[lane].you) {
    state.message = 'That lane is taken — pick an open one.';
    drawTable();
    return;
  }
  if (!canPlay(state, 'you', state.selected, lane) && card.ability !== 'heal' && card.ability !== 'burnAll') {
    state.message = 'That play is not legal right now.';
    drawTable();
    return;
  }
  const index = state.selected;
  state.selected = -1;
  state.busy = true;
  const events = playCard(state, 'you', index, card.kind === 'spell' && card.ability !== 'burn' ? 0 : lane);
  state.message = `${card.name} ${card.kind === 'beast' ? 'takes the lane' : 'is cast'}! Play more, or End Turn.`;
  sfx.play();
  showEvents(events);
  drawTable();
  await sleep(420);
  state.busy = false;
  finishIfEnded();
  drawTable();
}

function showEvents(events) {
  for (const e of events) {
    if (e.type === 'heroHit') { floater(`-${e.amount} ♥`, null, e.who); sfx.hit(); }
    if (e.type === 'beastHit') floater(`-${e.amount}`, e.lane, e.who);
    if (e.type === 'heal' && e.amount > 0) { floater(`+${e.amount} ♥`, null, e.who, 'heal'); sfx.heal(); }
    if (e.type === 'slain') sfx.slain();
  }
}

function finishIfEnded() {
  checkEnd(state);
  if (state.screen === 'won') { sfx.win(); state.message = 'Victory!'; }
  if (state.screen === 'lost') { sfx.lose(); state.message = 'Defeat.'; }
}

async function endTurn() {
  if (state.screen !== 'battle' || state.busy || state.turn !== 'you') return;
  state.busy = true;
  state.selected = -1;
  state.message = 'Your beasts strike down their lanes!';
  drawTable();
  await sleep(480);
  showEvents(attackPhase(state, 'you'));
  drawTable();
  await sleep(750);
  finishIfEnded();
  if (state.screen !== 'battle') { state.busy = false; drawTable(); return; }

  // Warden Vex replies in the same round, on the same energy curve:
  // draw, play greedily, then her beasts strike.
  startTurn(state, 'foe');
  draw(state.foe, 1);
  state.message = 'Warden Vex plays…';
  drawTable();
  await sleep(650);
  for (let guard = 0; guard < 6; guard++) {
    const move = choosePlay(state);
    if (!move) break;
    const card = state.foe.hand[move.index];
    const events = playCard(state, 'foe', move.index, move.lane);
    state.message = `Vex plays ${card.name}.`;
    sfx.play();
    showEvents(events);
    drawTable();
    await sleep(720);
    finishIfEnded();
    if (state.screen !== 'battle') { state.busy = false; drawTable(); return; }
  }
  state.message = "Vex's beasts strike!";
  drawTable();
  await sleep(480);
  showEvents(attackPhase(state, 'foe'));
  drawTable();
  await sleep(750);
  finishIfEnded();
  if (state.screen !== 'battle') { state.busy = false; drawTable(); return; }

  state.round += 1;
  startTurn(state, 'you');
  draw(state.you, 1);
  state.busy = false;
  state.message = `Round ${state.round} — ${state.you.energy} ◆ energy. Your move.`;
  sfx.turn();
  drawTable();
}

document.getElementById('end-turn').addEventListener('click', endTurn);
window.addEventListener('keydown', (e) => {
  if (state.screen !== 'battle') {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(); }
    return;
  }
  if (e.key >= '1' && e.key <= '7') pickCard(Number(e.key) - 1);
  else if (e.key === 'a' || e.key === 'A') playInto(0);
  else if (e.key === 's' || e.key === 'S') playInto(1);
  else if (e.key === 'd' || e.key === 'D') playInto(2);
  else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endTurn(); }
  else if (e.key === 'Escape') { state.selected = -1; drawTable(); }
});

// ---- seeded screenshot states: real mid-duel positions, set up card
// by card so every screenshot shows the game at its most complete.
function beastInLane(id, who, lane, hp, ready = true) {
  const card = instance(id);
  card.hp = hp;
  card.hurt = hp < card.health;
  card.ready = ready;
  state.lanes[lane][who] = card;
}
function setHand(who, ids) { state[who].hand = ids.map((id) => instance(id)); }

function shotBattle() {
  state.screen = 'battle';
  state.round = 5;
  state.you.hp = 14; state.foe.hp = 9;
  state.you.energy = 6; state.you.maxEnergy = 7;
  state.foe.energy = 2; state.foe.maxEnergy = 7;
  state.you.deck = state.you.deck.slice(0, 11);
  state.foe.deck = state.foe.deck.slice(0, 12);
  beastInLane('drake', 'you', 0, 3);
  beastInLane('crab', 'you', 1, 4);
  beastInLane('knight', 'you', 2, 4, false);
  beastInLane('hound', 'foe', 0, 2);
  beastInLane('serpent', 'foe', 1, 5);
  beastInLane('sprite', 'foe', 2, 1);
  setHand('you', ['fox', 'stag', 'bolt', 'phoenix', 'bloom']);
  setHand('foe', ['imp', 'owl', 'bear', 'nova']);
  state.selected = 2;
  state.message = 'Ember Bolt ready — click a lane to cast it. Vex is at ♥ 9!';
  state.stats = { dealt: 11, taken: 6, played: 9, slain: 3 };
}
function shotEnd(won) {
  shotBattle();
  state.selected = -1;
  if (won) { state.foe.hp = 0; state.you.hp = 8; state.screen = 'won'; }
  else { state.you.hp = 0; state.foe.hp = 6; state.screen = 'lost'; }
  state.round = 8;
  state.stats = { dealt: won ? 20 : 14, taken: won ? 12 : 20, played: 15, slain: won ? 6 : 4 };
}

const shot = params.get('shot');
if (shot) document.body.classList.add('shot');
if (shot === 'battle') shotBattle();
else if (shot === 'win') shotEnd(true);
else if (shot === 'loss') shotEnd(false);
else state.screen = 'title';
drawTable();
