// cards.js — the Emberfall card pool: four suits, each told apart by
// colour and shape, plus the two starter decks built from it.

export const SUITS = {
  ember: { label: 'Ember', glyph: '◆', hue: '#e4572e', deep: '#7c2410', pale: '#ffe3d3' },
  tide:  { label: 'Tide',  glyph: '●', hue: '#1d7fb8', deep: '#0d3f63', pale: '#d7efff' },
  thorn: { label: 'Thorn', glyph: '▲', hue: '#2e9e5b', deep: '#14532d', pale: '#dcf5e3' },
  star:  { label: 'Star',  glyph: '★', hue: '#7c4dff', deep: '#37206e', pale: '#e9e1ff' },
};

// kind: 'beast' stands in a lane and fights; 'spell' resolves at once.
// ability: swift = strikes the turn it lands; guard = foe must clear it
// before hitting your hero in that lane (it already blocks — guard also
// soaks 1 extra damage); pierce = excess damage spills to the hero;
// mend = heals your hero when played; draw = draws a card when played.
export const CARD_POOL = [
  { id: 'fox',    name: 'Ember Fox',     suit: 'ember', kind: 'beast', cost: 1, power: 2, health: 1, icon: '🦊', ability: 'swift',  text: 'Swift — strikes at once.' },
  { id: 'imp',    name: 'Cinder Imp',    suit: 'ember', kind: 'beast', cost: 1, power: 1, health: 2, icon: '👺', ability: '',       text: 'Small, loud, flammable.' },
  { id: 'hound',  name: 'Ash Hound',     suit: 'ember', kind: 'beast', cost: 2, power: 3, health: 2, icon: '🐺', ability: '',       text: 'It smells fear and bacon.' },
  { id: 'drake',  name: 'Coal Drake',    suit: 'ember', kind: 'beast', cost: 4, power: 5, health: 4, icon: '🐉', ability: 'pierce', text: 'Pierce — overflow hits hero.' },
  { id: 'phoenix',name: 'Dawn Phoenix',  suit: 'ember', kind: 'beast', cost: 6, power: 6, health: 6, icon: '🦅', ability: 'swift',  text: 'Swift — strikes at once.' },
  { id: 'eel',    name: 'Glass Eel',     suit: 'tide',  kind: 'beast', cost: 1, power: 1, health: 3, icon: '🐍', ability: '',       text: 'Hard to hold, harder to hit.' },
  { id: 'crab',   name: 'Bulwark Crab',  suit: 'tide',  kind: 'beast', cost: 2, power: 1, health: 5, icon: '🦀', ability: 'guard',  text: 'Guard — soaks 1 extra.' },
  { id: 'otter',  name: 'Rune Otter',    suit: 'tide',  kind: 'beast', cost: 3, power: 2, health: 3, icon: '🦦', ability: 'draw',   text: 'When played, draw a card.' },
  { id: 'serpent',name: 'Tide Serpent',  suit: 'tide',  kind: 'beast', cost: 5, power: 4, health: 7, icon: '🦑', ability: 'guard',  text: 'Guard — soaks 1 extra.' },
  { id: 'sprite', name: 'Thorn Sprite',  suit: 'thorn', kind: 'beast', cost: 1, power: 2, health: 2, icon: '🧚', ability: '',       text: 'Polite. Mostly.' },
  { id: 'stag',   name: 'Moss Stag',     suit: 'thorn', kind: 'beast', cost: 3, power: 3, health: 4, icon: '🦌', ability: 'mend',   text: 'When played, heal hero 2.' },
  { id: 'bear',   name: 'Bramble Bear',  suit: 'thorn', kind: 'beast', cost: 4, power: 4, health: 6, icon: '🐻', ability: '',       text: 'The forest, standing up.' },
  { id: 'treant', name: 'Old Rootfather',suit: 'thorn', kind: 'beast', cost: 7, power: 7, health: 9, icon: '🌳', ability: 'guard',  text: 'Guard — soaks 1 extra.' },
  { id: 'owl',    name: 'Star Owl',      suit: 'star',  kind: 'beast', cost: 2, power: 2, health: 2, icon: '🦉', ability: 'draw',   text: 'When played, draw a card.' },
  { id: 'knight', name: 'Comet Knight',  suit: 'star',  kind: 'beast', cost: 4, power: 4, health: 4, icon: '♞',  ability: 'swift',  text: 'Swift — strikes at once.' },
  { id: 'golem',  name: 'Moon Golem',    suit: 'star',  kind: 'beast', cost: 6, power: 5, health: 8, icon: '🗿', ability: '',       text: 'It was a mountain once.' },
  { id: 'bolt',   name: 'Ember Bolt',    suit: 'ember', kind: 'spell', cost: 2, power: 3, health: 0, icon: '⚡', ability: 'burn',   text: 'Deal 3 to a lane or hero.' },
  { id: 'wave',   name: 'Riptide',       suit: 'tide',  kind: 'spell', cost: 3, power: 2, health: 0, icon: '🌊', ability: 'burnAll',text: 'Deal 2 to every foe beast.' },
  { id: 'bloom',  name: 'Second Bloom',  suit: 'thorn', kind: 'spell', cost: 2, power: 5, health: 0, icon: '🌸', ability: 'heal',   text: 'Heal your hero for 5.' },
  { id: 'nova',   name: 'Falling Star',  suit: 'star',  kind: 'spell', cost: 5, power: 6, health: 0, icon: '☄️', ability: 'burn',   text: 'Deal 6 to a lane or hero.' },
];

export const byId = (id) => CARD_POOL.find((c) => c.id === id);

// Two 24-card decks with different temperaments: yours leans swift and
// tricky, the Warden's leans heavy and patient.
export const YOUR_DECK = [
  'fox', 'fox', 'imp', 'eel', 'sprite', 'sprite', 'hound', 'hound',
  'crab', 'owl', 'owl', 'otter', 'stag', 'stag', 'bolt', 'bolt',
  'bear', 'knight', 'bloom', 'drake', 'wave', 'golem', 'phoenix', 'nova',
];
export const WARDEN_DECK = [
  'imp', 'imp', 'eel', 'eel', 'sprite', 'hound', 'crab', 'crab',
  'owl', 'stag', 'otter', 'bear', 'bear', 'bolt', 'knight', 'knight',
  'serpent', 'serpent', 'drake', 'wave', 'golem', 'treant', 'phoenix', 'nova',
];

export const LANES = [
  { id: 'ember', name: 'Ember Lane', glyph: '◆' },
  { id: 'tide',  name: 'Tide Lane',  glyph: '●' },
  { id: 'thorn', name: 'Thorn Lane', glyph: '▲' },
];
