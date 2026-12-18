// render.js — draws the whole table from state: hero bars with life
// totals, the three lanes, both hands (hers face-down), and the title,
// victory and defeat screens. Cards are DOM, so they flip and slide.

import { SUITS, LANES, byId } from './cards.js';
import { wardenTell } from './ai.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardFace(card, { small = false, key = '' } = {}) {
  const suit = SUITS[card.suit];
  const stats = card.kind === 'beast'
    ? `<span class="stat power" title="Power">⚔ ${card.power}</span>
       <span class="stat health ${card.hurt ? 'hurt' : ''}" title="Health">♥ ${card.hp}</span>`
    : `<span class="stat spell-stat">${card.ability === 'heal' ? '♥' : '✦'} ${card.power}</span>`;
  return `
  <div class="card ${small ? 'small' : ''} suit-${card.suit} ${card.ready ? 'ready' : ''}"
       style="--hue:${suit.hue};--deep:${suit.deep};--pale:${suit.pale}"
       data-uid="${card.uid ?? ''}">
    <div class="card-top">
      <span class="cost" title="Energy cost">${card.cost}</span>
      <span class="card-name">${esc(card.name)}</span>
      <span class="suit-glyph" title="${suit.label}">${suit.glyph}</span>
    </div>
    <div class="card-art"><span class="card-icon">${card.icon}</span>
      <span class="card-suit">${suit.label}${card.kind === 'spell' ? ' spell' : ''}</span></div>
    <p class="card-text">${esc(card.text)}</p>
    <div class="card-stats">${stats}${key ? `<span class="key-hint">${key}</span>` : ''}</div>
  </div>`;
}

function heroBar(state, who) {
  const side = state[who];
  const pct = Math.max(0, Math.round((side.hp / side.maxHp) * 100));
  const gems = Array.from({ length: side.maxEnergy }, (_, i) =>
    `<span class="gem ${i < side.energy ? 'full' : ''}">◆</span>`).join('');
  const backs = who === 'foe'
    ? `<span class="foe-hand" title="Warden's hand">${'<span class="card-back"></span>'.repeat(side.hand.length)}</span>`
    : '';
  const name = who === 'foe' ? '🜂 Warden Vex' : '✦ You, the Ember Knight';
  const tell = who === 'foe' ? `<span class="tell">${esc(wardenTell(state))}</span>` : '';
  return `
    <span class="hero-name">${name}</span>
    <span class="hp-wrap"><span class="hp-bar"><span class="hp-fill ${pct <= 30 ? 'low' : ''}" style="width:${pct}%"></span></span>
    <strong class="hp-num">♥ ${side.hp} / ${side.maxHp}</strong></span>
    <span class="energy" title="Energy">${gems}</span>
    <span class="deck-count" title="Cards left in deck">🂠 ${side.deck.length}</span>
    ${backs}${tell}`;
}

function laneSlot(state, who, i) {
  const beast = state.lanes[i][who];
  const lane = LANES[i];
  const targetable = who === 'you' && state.selected >= 0 && state.turn === 'you' && !state.busy;
  const inner = beast
    ? cardFace(beast, { small: true })
    : `<div class="empty-slot"><span class="lane-glyph">${lane.glyph}</span>
         <span>${who === 'you' ? 'play here' : 'open lane'}</span></div>`;
  return `<div class="slot ${who} ${targetable ? 'targetable' : ''}" data-lane="${i}" data-who="${who}"
               role="button" aria-label="${lane.name}, ${who === 'you' ? 'your' : 'opponent'} side">${inner}</div>`;
}

export function render(state, handlers) {
  $('opponent-bar').innerHTML = heroBar(state, 'foe');
  $('player-bar').innerHTML = heroBar(state, 'you');
  $('foe-lanes').innerHTML = [0, 1, 2].map((i) => laneSlot(state, 'foe', i)).join('');
  $('your-lanes').innerHTML = [0, 1, 2].map((i) => laneSlot(state, 'you', i)).join('');
  $('round-badge').textContent = `Round ${state.round}`;
  $('message').textContent = state.message;
  const endBtn = $('end-turn');
  endBtn.disabled = state.turn !== 'you' || state.busy || state.screen !== 'battle';
  endBtn.textContent = state.turn === 'you' ? 'End Turn ⏎' : 'Vex is thinking…';

  $('hand').innerHTML = state.you.hand.map((card, i) => {
    const afford = card.cost <= state.you.energy && state.turn === 'you' && !state.busy;
    return `<div class="hand-card ${state.selected === i ? 'selected' : ''} ${afford ? '' : 'unaffordable'}"
                 data-index="${i}" style="--tilt:${(i - (state.you.hand.length - 1) / 2) * 2.2}deg"
                 role="button" aria-label="Play ${esc(card.name)}, cost ${card.cost}">
              ${cardFace(card, { key: String(i + 1) })}</div>`;
  }).join('');

  document.querySelectorAll('.hand-card').forEach((el) => {
    el.addEventListener('click', () => handlers.pickCard(Number(el.dataset.index)));
  });
  document.querySelectorAll('.slot').forEach((el) => {
    el.addEventListener('click', () => handlers.playInto(Number(el.dataset.lane)));
  });
  renderOverlay(state, handlers);
}

function fanCards(ids) {
  return ids.map((id, i) =>
    `<div class="fan-card" style="--tilt:${(i - (ids.length - 1) / 2) * 7}deg">${cardFace({ ...byId(id), hp: byId(id).health })}</div>`
  ).join('');
}

function renderOverlay(state, handlers) {
  const overlay = $('overlay');
  if (state.screen === 'battle') { overlay.hidden = true; overlay.innerHTML = ''; return; }
  overlay.hidden = false;
  if (state.screen === 'title') {
    overlay.innerHTML = `
    <div class="panel title-panel">
      <p class="kicker">A THREE-LANE CARD DUEL</p>
      <h1>EMBERFALL<br><span>DUELS</span></h1>
      <div class="fan">${fanCards(['fox', 'drake', 'serpent', 'treant', 'knight'])}</div>
      <p class="rules">Play beasts into <b>◆ Ember</b>, <b>● Tide</b> and <b>▲ Thorn</b> lanes.
      Ready beasts strike down their lane — through the foe's beast, or straight at
      <b>Warden Vex ♥ ${state.foe.maxHp}</b>. Swift strikes at once, Guard soaks,
      Pierce spills over. First hero to ♥ 0 falls.</p>
      <div class="difficulty" role="group" aria-label="Difficulty">
        ${['casual', 'standard', 'brutal'].map((d) =>
          `<button type="button" data-diff="${d}" class="${state.difficulty === d ? 'chosen' : ''}">${d}</button>`).join('')}
      </div>
      <button id="start-btn" type="button">⚔ Start the Duel</button>
      <p class="controls">Mouse: click a card, then a lane · Keys 1–6 pick, A S D play, Space ends turn</p>
    </div>`;
  } else {
    const won = state.screen === 'won';
    overlay.innerHTML = `
    <div class="panel end-panel ${won ? 'won' : 'lost'}">
      <p class="kicker">${won ? 'THE WARDEN FALLS' : 'THE EMBER DIES'}</p>
      <h1>${won ? '🏆 VICTORY' : '💀 DEFEAT'}</h1>
      <p class="end-line">${won
        ? `Warden Vex is at ♥ ${state.foe.hp}. The three lanes are yours.`
        : `Your hero fell at ♥ ${state.you.hp} while Vex still holds ♥ ${state.foe.hp}.`}</p>
      <div class="score-grid">
        <div><strong>${state.round}</strong><span>rounds</span></div>
        <div><strong>${state.stats.dealt}</strong><span>damage dealt</span></div>
        <div><strong>${state.stats.slain}</strong><span>beasts slain</span></div>
        <div><strong>${state.stats.played}</strong><span>cards played</span></div>
        <div><strong>♥ ${Math.max(0, state.you.hp)}</strong><span>your life</span></div>
        <div><strong>♥ ${Math.max(0, state.foe.hp)}</strong><span>Vex's life</span></div>
      </div>
      <button id="again-btn" type="button">↻ Duel Again</button>
      <p class="controls">Press Enter for a rematch with a fresh shuffle</p>
    </div>`;
  }
  const start = $('start-btn') || $('again-btn');
  if (start) start.addEventListener('click', () => handlers.start());
  overlay.querySelectorAll('[data-diff]').forEach((el) => {
    el.addEventListener('click', () => handlers.setDifficulty(el.dataset.diff));
  });
}

// Floating damage / heal numbers over a lane or hero bar.
export function floater(text, laneIndex, who, kind = 'damage') {
  const host = $('floaters');
  const el = document.createElement('span');
  el.className = `floater ${kind}`;
  el.textContent = text;
  const x = laneIndex === null ? 50 : 32 + laneIndex * 18;
  el.style.left = `${x}%`;
  el.style.top = who === 'foe' ? '16%' : '62%';
  host.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}
