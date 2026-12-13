/* ============================================================
   АРХИТЕКТОР УДАЧИ
   Идл-игра про инженерию вероятностей.
   Фишка: кот Барон — хранитель удачи, ищет реликвии.
   ============================================================ */
'use strict';

/* ---------------- КОНФИГ ---------------- */
const SAVE_KEY = 'luckArchitectSave_v1';

const MACHINES = {
  coin: {
    id: 'coin', name: 'Монета', icon: '🪙', verb: 'Подбросить', accent: '#f6cf6b',
    base: 1, unlock: 0, levelCost: 8, levelGrowth: 1.15,
    autoName: 'Монетный пресс', autoBase: 20, autoGrowth: 1.19, autoRate: 1,
    anim: 'anim-coin', lockedWord: 'заблокирована',
    flavor: 'Орёл — удача. Решка — тоже удача, просто скромнее.'
  },
  dice: {
    id: 'dice', name: 'Кубик', icon: '🎲', verb: 'Бросить', accent: '#67e8f9',
    base: 12, unlock: 150, levelCost: 110, levelGrowth: 1.16,
    autoName: 'Костяной автомат', autoBase: 300, autoGrowth: 1.20, autoRate: 0.7,
    anim: 'anim-dice', lockedWord: 'заблокирован',
    flavor: 'Шестёрка — не предел. Предел — ваша фантазия.'
  },
  deck: {
    id: 'deck', name: 'Колода', icon: '🃏', verb: 'Тянуть карту', accent: '#c39bff',
    base: 180, unlock: 15000, levelCost: 1600, levelGrowth: 1.17,
    autoName: 'Карточный конвейер', autoBase: 4500, autoGrowth: 1.21, autoRate: 0.5,
    anim: 'anim-deck', lockedWord: 'заблокирована',
    flavor: 'Туз в рукаве — это не жульничество. Это архитектура.'
  },
  wheel: {
    id: 'wheel', name: 'Колесо', icon: '🎡', verb: 'Крутить', accent: '#fb7185',
    base: 1500, unlock: 1500000, levelCost: 28000, levelGrowth: 1.18,
    autoName: 'Вечный ротор', autoBase: 80000, autoGrowth: 1.22, autoRate: 0.35,
    anim: 'anim-wheel', lockedWord: 'заблокировано',
    flavor: 'Спица за спицей — и фортуна начинает крутиться в вашу сторону.'
  }
};

/* Исходы механизмов: weight — вес, mult — множитель выплаты,
   rarity — цвет/редкость. Обычные исходы дают базу, редкие — джекпот. */
const OUTCOMES = {
  coin: [
    { id: 'heads',  label: 'Орёл',            icon: '🦅', weight: 46, mult: 1.0,  rarity: 'common' },
    { id: 'tails',  label: 'Решка',           icon: '🌑', weight: 44, mult: 0.8,  rarity: 'common' },
    { id: 'edge',   label: 'Ребро',           icon: '📐', weight: 8,  mult: 2.0,  rarity: 'rare' },
    { id: 'double', label: 'Двойной орёл',    icon: '✨', weight: 2,  mult: 5.0,  rarity: 'epic' }
  ],
  dice: [
    { id: '1', label: '1', icon: '⚀', weight: 16, mult: 0.7, rarity: 'common' },
    { id: '2', label: '2', icon: '⚁', weight: 16, mult: 0.9, rarity: 'common' },
    { id: '3', label: '3', icon: '⚂', weight: 16, mult: 1.0, rarity: 'common' },
    { id: '4', label: '4', icon: '⚃', weight: 16, mult: 1.2, rarity: 'common' },
    { id: '5', label: '5', icon: '⚄', weight: 16, mult: 1.5, rarity: 'uncommon' },
    { id: '6', label: '6', icon: '⚅', weight: 16, mult: 2.2, rarity: 'rare' },
    { id: 'double6', label: 'Дубль шестёрок', icon: '🎲', weight: 2, mult: 6.0, rarity: 'epic' },
    { id: 'snake',   label: 'Змеиные глаза',  icon: '🐍', weight: 2, mult: 0.2, rarity: 'bad' }
  ],
  deck: [
    { id: 'low',   label: '2–10',   icon: '🃏', weight: 55, mult: 0.8,  rarity: 'common' },
    { id: 'jack',  label: 'Валет',  icon: '🎴', weight: 18, mult: 1.2,  rarity: 'common' },
    { id: 'queen', label: 'Дама',   icon: '👑', weight: 14, mult: 1.6,  rarity: 'uncommon' },
    { id: 'king',  label: 'Король', icon: '🤴', weight: 8,  mult: 2.5,  rarity: 'rare' },
    { id: 'ace',   label: 'Туз',    icon: '🅰️', weight: 4,  mult: 5.0,  rarity: 'epic' },
    { id: 'joker', label: 'Джокер', icon: '🃏', weight: 1,  mult: 15.0, rarity: 'legend' }
  ],
  wheel: [
    { id: 'w05', label: '×0.5', icon: '🎯', weight: 35, mult: 0.5, rarity: 'common' },
    { id: 'w1',  label: '×1',   icon: '🎯', weight: 30, mult: 1.0, rarity: 'common' },
    { id: 'w2',  label: '×2',   icon: '✨', weight: 18, mult: 2.0, rarity: 'uncommon' },
    { id: 'w3',  label: '×3',   icon: '💫', weight: 9,  mult: 3.0, rarity: 'rare' },
    { id: 'w5',  label: '×5',   icon: '🌟', weight: 5,  mult: 5.0, rarity: 'rare' },
    { id: 'w10', label: '×10',  icon: '💥', weight: 2,  mult: 10.0, rarity: 'epic' },
    { id: 'w50', label: 'ДЖЕКПОТ ×50', icon: '👑', weight: 1, mult: 50.0, rarity: 'legend' }
  ]
};

const RARITY_META = {
  common:   { name: 'обычный',      cls: 'rar-common' },
  uncommon: { name: 'необычный',    cls: 'rar-uncommon' },
  rare:     { name: 'редкий',       cls: 'rar-rare' },
  epic:     { name: 'эпический',    cls: 'rar-epic' },
  legend:   { name: 'легендарный',  cls: 'rar-legend' },
  bad:      { name: 'провал',       cls: 'rar-bad' }
};

const UPGRADES = [
  { id: 'precision', name: 'Точность подкрутки', icon: '🎯', desc: '+10% ко всему доходу', cost: 200, growth: 1.55, max: 50 },
  { id: 'might', name: 'Кулак судьбы', icon: '✊', desc: '+25% к силе клика', cost: 120, growth: 1.50, max: 50 },
  { id: 'crit', name: 'Скошенная грань', icon: '💥', desc: '+2% к шансу крита', cost: 450, growth: 1.75, max: 25 },
  { id: 'critpower', name: 'Двойное дно', icon: '🌗', desc: '+0.5× к множителю крита', cost: 900, growth: 1.80, max: 20 },
  { id: 'speed', name: 'Смазка механизмов', icon: '⚙️', desc: '+12% к скорости автоматики', cost: 1500, growth: 1.70, max: 30 },
  { id: 'rig', name: 'Смещение вероятностей', icon: '🎛️', desc: '+15% к шансу редких исходов', cost: 800, growth: 1.80, max: 15 },
  { id: 'offline', name: 'Сонный архитектор', icon: '🌙', desc: '+5% к оффлайн-доходу', cost: 4000, growth: 1.90, max: 20 }
];

const LAWS = [
  { id: 'numbers', name: 'Закон больших чисел', icon: '📈', desc: '+25% ко всей удаче навсегда', base: 1, growth: 1.55, max: 20 },
  { id: 'headstart', name: 'Закон старта', icon: '🚀', desc: 'Начинать забег с 50K удачи', base: 2, growth: 1.80, max: 15 },
  { id: 'automation', name: 'Закон автоматизации', icon: '🤖', desc: 'Автоматика дешевле на 8%', base: 2, growth: 1.75, max: 10 },
  { id: 'cat', name: 'Закон хвоста', icon: '🐈', desc: '+15% к силе Барона', base: 3, growth: 1.90, max: 8 },
  { id: 'anomaly', name: 'Закон аномалии', icon: '💥', desc: '+3% крит и +0.5× сила крита', base: 2, growth: 1.85, max: 10 },
  { id: 'sleep', name: 'Закон сна', icon: '🌌', desc: '+2ч оффлайн-лимита и +5% эффективности', base: 2, growth: 1.70, max: 10 }
];

const RELICS = [
  { id: 'coin_charm', name: 'Медный жетон', icon: '🪙', stat: 'coin', val: 8, text: 'к монетам' },
  { id: 'bone_six', name: 'Костяная шестёрка', icon: '🎲', stat: 'dice', val: 8, text: 'к кубикам' },
  { id: 'ace', name: 'Козырный туз', icon: '🃏', stat: 'deck', val: 8, text: 'к колодам' },
  { id: 'spoke', name: 'Золотая спица', icon: '🎡', stat: 'wheel', val: 8, text: 'к колесу' },
  { id: 'whisker', name: 'Кошачий ус', icon: '〰️', stat: 'all', val: 6, text: 'ко всему доходу' },
  { id: 'paw', name: 'Бархатная лапка', icon: '🐾', stat: 'offline', val: 8, text: 'к оффлайну' },
  { id: 'purr_crystal', name: 'Мурчащий кристалл', icon: '🔮', stat: 'crit', val: 2, text: 'к шансу крита' },
  { id: 'yarn', name: 'Пыльный клубок', icon: '🧶', stat: 'speed', val: 8, text: 'к скорости автоматики' },
  { id: 'collar', name: 'Лунный ошейник', icon: '🌙', stat: 'cat', val: 12, text: 'к силе Барона' },
  { id: 'fishbone', name: 'Рыбья косточка', icon: '🐟', stat: 'all', val: 4, text: 'ко всему доходу' },
  { id: 'warm_nose', name: 'Тёплый нос', icon: '👃', stat: 'all', val: 5, text: 'ко всему доходу' },
  { id: 'crown', name: 'Корона Барона', icon: '👑', stat: 'all', val: 18, text: 'ко всему доходу' }
];

const RARITY = [
  { name: 'Обычная', cls: '', mult: 1, shards: 1, weight: 58 },
  { name: 'Редкая', cls: 'rare', mult: 2, shards: 2, weight: 27 },
  { name: 'Эпическая', cls: 'epic', mult: 3.5, shards: 4, weight: 11 },
  { name: 'Легендарная', cls: 'legend', mult: 6, shards: 8, weight: 4 }
];

const ACHIEVEMENTS = [
  { id: 'click1', name: 'Первый шаг', desc: 'Сделать первый клик', icon: '👆', test: () => S.stats.clicks >= 1 },
  { id: 'click100', name: 'Разминка', desc: '100 кликов', icon: '🖐️', test: () => S.stats.clicks >= 100 },
  { id: 'click1000', name: 'Палец судьбы', desc: '1 000 кликов', icon: '☝️', test: () => S.stats.clicks >= 1000 },
  { id: 'earn1k', name: 'Первая тысяча', desc: 'Заработать 1K удачи', icon: '🌱', test: () => S.totalLuck >= 1e3 },
  { id: 'earn1m', name: 'Миллионер', desc: 'Заработать 1M удачи', icon: '💰', test: () => S.totalLuck >= 1e6 },
  { id: 'earn1b', name: 'Миллиардер', desc: 'Заработать 1B удачи', icon: '🏦', test: () => S.totalLuck >= 1e9 },
  { id: 'lvl25', name: 'Инженер', desc: 'Купить 25 уровней механизмов', icon: '🛠️', test: () => S.stats.levels >= 25 },
  { id: 'lvl100', name: 'Мастер механизмов', desc: 'Купить 100 уровней', icon: '🏗️', test: () => S.stats.levels >= 100 },
  { id: 'auto10', name: 'Автоматизация', desc: 'Купить 10 единиц автоматики', icon: '🤖', test: () => S.stats.autos >= 10 },
  { id: 'auto50', name: 'Конвейер', desc: 'Купить 50 единиц автоматики', icon: '🏭', test: () => S.stats.autos >= 50 },
  { id: 'relic1', name: 'Первая реликвия', desc: 'Найти реликвию Барона', icon: '🔮', test: () => relCount() >= 1 },
  { id: 'relic6', name: 'Коллекционер', desc: 'Собрать 6 реликвий', icon: '🗃️', test: () => relCount() >= 6 },
  { id: 'relic12', name: 'Полная коллекция', desc: 'Собрать все 12 реликвий', icon: '🏆', test: () => relCount() >= 12 },
  { id: 'purr1', name: 'Первое мурчание', desc: 'Активировать мурчание', icon: '😽', test: () => S.stats.purrs >= 1 },
  { id: 'purr10', name: 'Мурлыка', desc: 'Активировать мурчание 10 раз', icon: '🎶', test: () => S.stats.purrs >= 10 },
  { id: 'prest1', name: 'Схлопнул реальность', desc: 'Совершить первый перезапуск', icon: '🌀', test: () => S.stats.prestiges >= 1 },
  { id: 'prest5', name: 'Перезапускатель', desc: 'Схлопнуть реальность 5 раз', icon: '♾️', test: () => S.stats.prestiges >= 5 },
  { id: 'wheel', name: 'Колесо фортуны', desc: 'Открыть Колесо', icon: '🎡', test: () => !!S.unlocked.wheel },
  { id: 'edge', name: 'На ребре', desc: 'Монета встала на ребро', icon: '📐', test: () => S.stats.edge >= 1 },
  { id: 'double6', name: 'Дубль шестёрок', desc: 'Выбросить две шестёрки', icon: '🎲', test: () => S.stats.double6 >= 1 },
  { id: 'joker', name: 'Джокер в рукаве', desc: 'Вытянуть Джокера', icon: '🃏', test: () => S.stats.joker >= 1 },
  { id: 'jackpot', name: 'Джекпот', desc: 'Сорвать ×50 на колесе', icon: '🎰', test: () => S.stats.jackpot >= 1 }
];

/* ---------------- СОСТОЯНИЕ ---------------- */
function baseState() {
  return {
    v: 1,
    luck: 0,
    runLuck: 0,
    totalLuck: 0,
    shards: 0,
    totalShards: 0,
    machines: {
      coin: { level: 1, auto: 0 },
      dice: { level: 1, auto: 0 },
      deck: { level: 1, auto: 0 },
      wheel: { level: 1, auto: 0 }
    },
    unlocked: { coin: true, dice: false, deck: false, wheel: false },
    upgrades: { precision: 0, might: 0, crit: 0, critpower: 0, speed: 0, rig: 0, offline: 0 },
    laws: {},
    relics: {},
    cat: { unlocked: false, level: 1, purr: 0, purrUntil: 0, huntT: 0 },
    ach: {},
    stats: { clicks: 0, crits: 0, levels: 0, autos: 0, relics: 0, purrs: 0, prestiges: 0, anomalies: 0, play: 0, rare: 0, edge: 0, joker: 0, jackpot: 0, double6: 0 },
    sound: true,
    intro: false,
    roomHint: false,
    tab: 'machines',
    anomalyBoostUntil: 0,
    lastSeen: Date.now()
  };
}

let S = baseState();
const lastResults = {};
const roomToastQueue = [];
let roomId = null;
let roomBusy = false;
let coinAngle = 0;
let wheelAngle = 0;

/* ---------------- УТИЛИТЫ ---------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function setText(el, value) {
  if (!el) return;
  const text = String(value);
  if (el.textContent !== text) el.textContent = text;
}

const SUFFIX = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd'];

function fmt(n) {
  if (!isFinite(n)) return '∞';
  if (n < 0) return '-' + fmt(-n);
  if (n < 1000) {
    if (n < 10) return (Math.round(n * 10) / 10).toString();
    return Math.floor(n).toString();
  }
  let tier = Math.floor(Math.log10(n) / 3);
  tier = Math.min(tier, SUFFIX.length - 1);
  const v = n / Math.pow(1000, tier);
  const dec = v < 10 ? 2 : v < 100 ? 1 : 0;
  let s = v.toFixed(dec);
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s + SUFFIX[tier];
}

function fmtFull(n) {
  if (!isFinite(n)) return '∞';
  return Math.floor(n).toLocaleString('ru-RU');
}

function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return h + 'ч ' + m + 'м';
  if (m > 0) return m + 'м ' + String(s).padStart(2, '0') + 'с';
  return s + 'с';
}

function fmtClock(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ':' + String(s).padStart(2, '0');
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const rndInt = (a, b) => Math.floor(rnd(a, b + 1));

function pickWeighted(items, weightOf) {
  let total = 0;
  for (const it of items) total += weightOf(it);
  let r = Math.random() * total;
  for (const it of items) {
    r -= weightOf(it);
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

/* ---------------- АУДИО ---------------- */
let AC = null;
let lastClickSfx = 0;
function audioCtx() {
  if (!AC) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    AC = new Ctx();
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}

function tone(freq, delay, dur, type, vol) {
  const ac = audioCtx();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.04, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.03);
}

function sfx(kind) {
  if (!S.sound) return;
  if (kind === 'click') {
    const now = Date.now();
    if (now - lastClickSfx < 90) return;
    lastClickSfx = now;
  }
  try {
    if (kind === 'click') { tone(520 + Math.random() * 80, 0, 0.07, 'triangle', 0.028); }
    else if (kind === 'crit') { tone(700, 0, 0.12, 'sawtooth', 0.04); tone(1050, 0.06, 0.16, 'triangle', 0.035); }
    else if (kind === 'buy') { tone(620, 0, 0.08, 'sine', 0.04); tone(930, 0.05, 0.12, 'sine', 0.035); }
    else if (kind === 'error') { tone(150, 0, 0.12, 'square', 0.025); }
    else if (kind === 'purr') { tone(220, 0, 0.35, 'sine', 0.035); tone(330, 0.08, 0.4, 'sine', 0.03); }
    else if (kind === 'relic') { tone(784, 0, 0.18, 'triangle', 0.045); tone(988, 0.09, 0.24, 'triangle', 0.04); tone(1319, 0.18, 0.34, 'triangle', 0.035); }
    else if (kind === 'prestige') { tone(110, 0, 1.2, 'sine', 0.06); tone(165, 0.1, 1.1, 'sine', 0.05); tone(220, 0.2, 1.0, 'triangle', 0.04); }
    else if (kind === 'anomaly') { tone(880, 0, 0.15, 'sine', 0.04); tone(660, 0.07, 0.2, 'sine', 0.035); }
  } catch (e) { /* тишина лучше ошибки */ }
}

/* ---------------- ПРОИЗВОДНЫЕ ВЕЛИЧИНЫ ---------------- */
function law(id) { return S.laws[id] || 0; }
function relCount() { return Object.keys(S.relics).length; }
function totalAuto() {
  return Object.values(S.machines).reduce((a, m) => a + m.auto, 0);
}

function relicStat(key) {
  let sum = 0;
  for (const id in S.relics) {
    const t = RELICS.find(r => r.id === id);
    if (!t) continue;
    if (t.stat === key) sum += t.val * RARITY[S.relics[id]].mult;
  }
  return Math.round(sum * 10) / 10;
}

function catBonus() {
  if (!S.cat.unlocked) return 0;
  const lvl = S.cat.level;
  const lawBoost = 1 + 0.15 * law('cat');
  const relicBoost = 1 + relicStat('cat') / 100;
  return 0.06 * lvl * lawBoost * relicBoost;
}

function purrActive() { return Date.now() < (S.cat.purrUntil || 0); }
function anomalyBoostActive() { return Date.now() < (S.anomalyBoostUntil || 0); }

function incomeMult() {
  let m = 1 + 0.10 * S.upgrades.precision;
  m *= 1 + 0.25 * law('numbers');
  m *= 1 + catBonus();
  m *= 1 + relicStat('all') / 100;
  if (purrActive()) m *= 2.5;
  if (anomalyBoostActive()) m *= 5;
  return m;
}

function speedMult() {
  return 1 + 0.12 * S.upgrades.speed + relicStat('speed') / 100;
}

function clickMult() {
  return 1 + 0.25 * S.upgrades.might;
}

function critChance() {
  return clamp(0.05 + 0.02 * S.upgrades.crit + 0.03 * law('anomaly') + relicStat('crit') / 100, 0, 0.8);
}

function critMult() {
  return 5 + 0.5 * S.upgrades.critpower + 0.5 * law('anomaly');
}

function machinePayout(id) {
  const cfg = MACHINES[id];
  const m = S.machines[id];
  const relic = 1 + relicStat(id) / 100;
  return cfg.base * (1 + 0.5 * (m.level - 1)) * incomeMult() * relic;
}

/* ---------------- ШАНСЫ ИСХОДОВ ---------------- */
function isRareOutcome(o) {
  return o.rarity === 'rare' || o.rarity === 'epic' || o.rarity === 'legend';
}

function isBoostableOutcome(o) {
  return o.rarity !== 'common' && o.rarity !== 'bad';
}

function outcomeWeight(o) {
  return o.weight * (isBoostableOutcome(o) ? 1 + 0.15 * (S.upgrades.rig || 0) : 1);
}

function outcomeTotalWeight(id) {
  return OUTCOMES[id].reduce((sum, o) => sum + outcomeWeight(o), 0);
}

function outcomeChance(id, o) {
  return outcomeWeight(o) / outcomeTotalWeight(id) * 100;
}

function avgOutcomeMult(id) {
  let weighted = 0;
  let total = 0;
  for (const o of OUTCOMES[id]) {
    const w = outcomeWeight(o);
    total += w;
    weighted += w * o.mult;
  }
  return weighted / total;
}

function rollOutcome(id) {
  let r = Math.random() * outcomeTotalWeight(id);
  for (const o of OUTCOMES[id]) {
    r -= outcomeWeight(o);
    if (r <= 0) return o;
  }
  return OUTCOMES[id][OUTCOMES[id].length - 1];
}

const CARD_SUITS = ['♠', '♥', '♦', '♣'];
const CARD_LOW = ['2', '3', '4', '5', '6', '7', '8', '9', '10'];

function outcomeLabel(id, o) {
  if (id === 'deck') {
    if (o.id === 'low') {
      return CARD_LOW[Math.floor(Math.random() * CARD_LOW.length)] + CARD_SUITS[Math.floor(Math.random() * 4)];
    }
    if (o.id === 'joker') return 'Джокер';
    return o.label + ' ' + CARD_SUITS[Math.floor(Math.random() * 4)];
  }
  return o.label;
}

function openChances(id) {
  const cfg = MACHINES[id];
  const avg = avgOutcomeMult(id);
  const avgClick = machinePayout(id) * clickMult() * avg;
  const rows = OUTCOMES[id].map(o => {
    const meta = RARITY_META[o.rarity];
    const pct = Math.round(outcomeChance(id, o) * 10) / 10;
    return '<div class="chance-row ' + meta.cls + '">' +
      '<span class="ci">' + o.icon + '</span>' +
      '<span class="cn">' + o.label + '</span>' +
      '<span class="cp">' + pct + '%</span>' +
      '<span class="cm">×' + o.mult + '</span></div>';
  }).join('');
  const rig = S.upgrades.rig || 0;
  showModal({
    eyebrow: 'ШАНСЫ · ' + cfg.name.toUpperCase(),
    title: cfg.name,
    html: '<div class="chance-list">' + rows + '</div>' +
      '<p class="chance-note">Средняя выплата: <b>+' + fmt(avgClick) + '</b> за клик. Автоматика получает среднее значение, без случайности.</p>' +
      (rig > 0 ? '<p class="chance-note">🎛️ Смещение вероятностей: +' + (rig * 15) + '% к шансу редких исходов.</p>' : '') +
      '<p class="chance-note">💥 Крит: ' + (Math.round(critChance() * 1000) / 10) + '% · множитель ×' + (Math.round(critMult() * 10) / 10) + '</p>',
    actions: [{ label: 'Понятно', cls: 'gold' }]
  });
}

function machineAutoRate(id) {
  const m = S.machines[id];
  if (!S.unlocked[id] || m.auto <= 0) return 0;
  return m.auto * MACHINES[id].autoRate * speedMult();
}

function machineLps(id) {
  return machineAutoRate(id) * machinePayout(id) * avgOutcomeMult(id);
}

function totalLps() {
  let sum = 0;
  for (const id in MACHINES) sum += machineLps(id);
  return sum;
}

function levelCost(id) {
  const cfg = MACHINES[id];
  const m = S.machines[id];
  return Math.ceil(cfg.levelCost * Math.pow(cfg.levelGrowth, m.level - 1));
}

function autoCost(id) {
  const cfg = MACHINES[id];
  const m = S.machines[id];
  const discount = 1 - 0.08 * law('automation');
  return Math.ceil(cfg.autoBase * Math.pow(cfg.autoGrowth, m.auto) * Math.max(0.35, discount));
}

function upgradeCost(def) {
  const lvl = S.upgrades[def.id] || 0;
  return Math.ceil(def.cost * Math.pow(def.growth, lvl));
}

function lawCost(def) {
  const lvl = law(def.id);
  return Math.ceil(def.base * Math.pow(def.growth, lvl));
}

function feedCost() {
  return Math.ceil(5000 * Math.pow(1.5, S.cat.level - 1));
}

function shardsFrom(luck) {
  if (luck < 1e6) return 0;
  return Math.floor(1.2 * Math.pow(luck / 1e6, 0.55));
}

function offlineInfo() {
  const elapsed = Math.max(0, (Date.now() - (S.lastSeen || Date.now())) / 1000);
  if (elapsed < 60) return null;
  const lps = totalLps();
  if (lps <= 0) return null;
  const capH = 8 + 2 * law('sleep');
  const eff = clamp(0.5 + 0.05 * S.upgrades.offline + 0.05 * law('sleep') + relicStat('offline') / 100, 0, 1.5);
  const secs = Math.min(elapsed, capH * 3600);
  const gain = lps * secs * eff;
  return { elapsed, secs, eff, gain, capH };
}

/* ---------------- ЭКОНОМИКА ---------------- */
function addLuck(n) {
  S.luck += n;
  S.runLuck += n;
  S.totalLuck += n;
}

function doClick(id) {
  if (!S.unlocked[id]) return;
  const inRoom = roomId === id && !$('#roomRoot').classList.contains('hidden');
  const btn = document.querySelector(inRoom ? '#roomAction' : '.machine[data-id="' + id + '"] .machine-click');
  const outcome = rollOutcome(id);
  const label = outcomeLabel(id, outcome);
  let gain = machinePayout(id) * clickMult() * outcome.mult;
  const isCrit = Math.random() < critChance();
  if (isCrit) {
    gain *= critMult();
    S.stats.crits++;
  }
  addLuck(gain);
  S.stats.clicks++;
  if (!S.roomHint) {
    S.roomHint = true;
    setTimeout(() => {
      if (!roomId) toast('🎬', 'Загляни в игровой зал', 'Нажми «Открыть зал» на карточке — там большие анимации и джекпоты', 'violet');
    }, 600);
  }
  if (isRareOutcome(outcome)) S.stats.rare++;
  if (id === 'coin' && outcome.id === 'edge') S.stats.edge++;
  if (id === 'dice' && outcome.id === 'double6') S.stats.double6++;
  if (id === 'deck' && outcome.id === 'joker') S.stats.joker++;
  if (id === 'wheel' && outcome.id === 'jackpot') S.stats.jackpot++;

  lastResults[id] = { label, mult: outcome.mult, rarity: outcome.rarity, gain, crit: isCrit, outcomeId: outcome.id };

  if (S.cat.unlocked && !purrActive()) {
    S.cat.purr = Math.min(100, S.cat.purr + 7);
  }
  sfx(outcome.rarity === 'legend' ? 'relic' : outcome.rarity === 'bad' ? 'error' : isCrit ? 'crit' : 'click');
  animateMachine(id);
  cardFlash(id, outcome.rarity);
  if (btn) {
    floatNumber(btn, (isCrit ? 'КРИТ! ' : '') + label + ' +' + fmt(gain), isCrit, outcome.rarity);
    if (isCrit || outcome.rarity !== 'common') {
      let sparkCount = outcome.rarity === 'legend' ? 18 : outcome.rarity === 'epic' ? 12 : outcome.rarity === 'rare' ? 7 : outcome.rarity === 'bad' ? 2 : 6;
      if (window.innerWidth < 760) sparkCount = Math.max(2, Math.round(sparkCount * 0.6));
      sparks(btn, sparkCount);
    }
  }
  renderCardResult(id);
  updateLuckHud();
}

function buyLevel(id) {
  const cost = levelCost(id);
  if (S.luck < cost) { sfx('error'); return; }
  S.luck -= cost;
  S.machines[id].level++;
  S.stats.levels++;
  sfx('buy');
  checkAchievements();
  updateCurrent();
}

function buyAuto(id) {
  const cost = autoCost(id);
  if (S.luck < cost) { sfx('error'); return; }
  S.luck -= cost;
  S.machines[id].auto++;
  S.stats.autos++;
  sfx('buy');
  checkAchievements();
  updateCurrent();
}

function buyUpgrade(id) {
  const def = UPGRADES.find(u => u.id === id);
  if (!def) return;
  const lvl = S.upgrades[id] || 0;
  if (lvl >= def.max) return;
  const cost = upgradeCost(def);
  if (S.luck < cost) { sfx('error'); return; }
  S.luck -= cost;
  S.upgrades[id] = lvl + 1;
  sfx('buy');
  updateCurrent();
}

function buyLaw(id) {
  const def = LAWS.find(l => l.id === id);
  if (!def) return;
  const lvl = law(id);
  if (lvl >= def.max) return;
  const cost = lawCost(def);
  if (S.shards < cost) { sfx('error'); return; }
  S.shards -= cost;
  S.laws[id] = lvl + 1;
  sfx('buy');
  updateCurrent();
}

function feedCat() {
  if (!S.cat.unlocked) return;
  if (S.cat.level >= 60) return;
  const cost = feedCost();
  if (S.luck < cost) { sfx('error'); return; }
  S.luck -= cost;
  S.cat.level++;
  sfx('buy');
  const bonus = Math.round(catBonus() * 1000) / 10;
  toast('🐟', 'Барон доволен!', 'Уровень ' + S.cat.level + ' · бонус +' + bonus + '%', 'violet');
  sparks($('#feedBtn'), 8);
  updateCurrent();
}

function activatePurr() {
  if (!S.cat.unlocked || S.cat.purr < 100) return;
  S.cat.purr = 0;
  S.cat.purrUntil = Date.now() + 30000;
  S.stats.purrs++;
  sfx('purr');
  toast('😽', 'Мурчание!', '×2.5 к доходу на 30 секунд', 'violet');
  sparks($('#purrBtn'), 14);
  checkAchievements();
  updateCurrent();
}

/* ---------------- ОТКРЫТИЕ МЕХАНИЗМОВ / БАРОНА ---------------- */
function checkUnlocks() {
  let changed = false;
  for (const id in MACHINES) {
    if (!S.unlocked[id] && S.luck >= MACHINES[id].unlock) {
      S.unlocked[id] = true;
      changed = true;
      if (id !== 'coin') {
        toast(MACHINES[id].icon, 'Открыт новый механизм: ' + MACHINES[id].name, MACHINES[id].flavor, 'violet');
        sfx('relic');
      }
    }
  }
  if (!S.cat.unlocked && S.luck >= 2000) {
    S.cat.unlocked = true;
    changed = true;
    sfx('purr');
    showModal({
      eyebrow: 'ХРАНИТЕЛЬ УДАЧИ',
      title: 'Барон проснулся',
      html: '<div class="big-emoji">🐈‍⬛</div>' +
        '<p>Из-за печки выходит <b>кот Барон</b>. Он потягивается, смотрит на ваши механизмы и одобрительно мурчит.</p>' +
        '<p class="muted">Барон даёт <b>+6% к доходу</b> за каждый уровень. Кормите его, чтобы усиливать бонус. И главное: каждые 3 минуты он находит <b>реликвию</b> — постоянный бонус, который останется с вами даже после перезапуска реальности.</p>' +
        '<p class="muted small">Мурчание копится от кликов и автоматики. Когда шкала заполнится — жмите «Мурчание».</p>',
      actions: [{ label: 'Погладить Барона', cls: 'gold' }]
    });
  }
  if (changed) {
    buildMachines();
    updateCat();
  }
}

/* ---------------- РЕЛИКВИИ ---------------- */
function findRelic() {
  const type = pickWeighted(RELICS, () => 1);
  const rarity = pickWeighted(RARITY, r => r.weight);
  const rarityIndex = RARITY.indexOf(rarity);
  const owned = S.relics[type.id];
  let duplicateShards = 0;
  let upgraded = false;

  if (owned === undefined) {
    S.relics[type.id] = rarityIndex;
    S.stats.relics++;
  } else if (rarityIndex > owned) {
    S.relics[type.id] = rarityIndex;
    upgraded = true;
  } else {
    duplicateShards = rarity.shards;
    S.shards += duplicateShards;
    S.totalShards += duplicateShards;
  }

  S.cat.huntT = 0;
  sfx('relic');
  buildRelics();
  updateCat();

  const effectVal = Math.round(type.val * rarity.mult * 10) / 10;
  let effectLine = '<div class="reward-line"><span>Эффект</span><b>+' + effectVal + '% ' + type.text + '</b></div>';
  let sub = '';
  if (upgraded) sub = '<p style="color:#ffe6a1">Реликвия улучшена до ' + rarity.name.toLowerCase() + '!</p>';
  if (duplicateShards > 0) {
    sub = '<p class="muted">Такая реликвия уже есть. Барон выторговал за неё <b>+' + duplicateShards + ' 💎</b>.</p>';
    effectLine = '';
  }

  showModal({
    eyebrow: rarity.name.toUpperCase() + ' РЕЛИКВИЯ',
    title: type.name,
    html: '<div class="big-emoji">' + type.icon + '</div>' + effectLine + sub,
    actions: [{ label: duplicateShards > 0 ? 'Забрать осколки' : 'Спасибо, Барон', cls: 'gold' }]
  });
  checkAchievements();
  save();
}

/* ---------------- ПРЕСТИЖ ---------------- */
function doPrestige() {
  const gain = shardsFrom(S.runLuck);
  if (gain <= 0) return;
  closeModal();
  $('#collapse').classList.remove('hidden');
  sfx('prestige');

  setTimeout(() => {
    S.shards += gain;
    S.totalShards += gain;
    S.stats.prestiges++;
    resetRun();
    save();
    updateAll();
  }, 1600);

  setTimeout(() => {
    $('#collapse').classList.add('hidden');
    const best = Object.keys(S.relics).length;
    showModal({
      eyebrow: 'РЕАЛЬНОСТЬ ПЕРЕСОЗДАНА',
      title: 'Новый забег',
      html: '<div class="big-emoji">🌀</div>' +
        '<div class="reward-line"><span>Получено осколков</span><b>+' + gain + ' 💎</b></div>' +
        '<div class="reward-line"><span>Всего осколков</span><b>' + S.shards + ' 💎</b></div>' +
        '<p class="muted small" style="margin-top:10px">Механизмы и улучшения сброшены. Законы, Барон, реликвии (' + best + '/12) и достижения остались с вами.</p>',
      actions: [{ label: 'Строить заново', cls: 'gold' }]
    });
    checkAchievements();
    save();
  }, 3000);
}

function resetRun() {
  const startLuck = 50000 * law('headstart');
  S.luck = startLuck;
  S.runLuck = 0;
  for (const id in S.machines) S.machines[id] = { level: 1, auto: 0 };
  for (const id in S.upgrades) S.upgrades[id] = 0;
  S.unlocked = { coin: true, dice: false, deck: false, wheel: false };
  S.cat.purr = 0;
  S.cat.purrUntil = 0;
  S.cat.huntT = 0;
  S.anomalyBoostUntil = 0;
  for (const key in lastResults) delete lastResults[key];
  if (roomId) closeRoom();
  checkUnlocks();
}

/* ---------------- ДОСТИЖЕНИЯ ---------------- */
function checkAchievements() {
  let earned = 0;
  for (const a of ACHIEVEMENTS) {
    if (!S.ach[a.id] && a.test()) {
      S.ach[a.id] = true;
      S.shards++;
      S.totalShards++;
      earned++;
      toast(a.icon, 'Достижение: ' + a.name, '+1 💎 осколок', 'violet');
    }
  }
  if (earned > 0) {
    sfx('relic');
    updateAch();
    updatePrestige();
    save();
  }
}

/* ---------------- АНОМАЛИИ ---------------- */
let anomalyState = { active: false, expires: 0, next: 0 };

function resetAnomalyTimer() {
  anomalyState.active = false;
  anomalyState.expires = 0;
  anomalyState.next = Date.now() + rnd(100000, 170000);
  $('#anomalyBtn').classList.add('hidden');
}

function spawnAnomaly() {
  anomalyState.active = true;
  anomalyState.expires = Date.now() + 18000;
  $('#anomalyBtn').classList.remove('hidden');
  sfx('anomaly');
}

function collectAnomaly() {
  if (!anomalyState.active) return;
  anomalyState.active = false;
  $('#anomalyBtn').classList.add('hidden');
  S.stats.anomalies++;
  const roll = Math.random();
  if (roll < 0.55) {
    const gain = Math.max(totalLps() * 90, S.luck * 0.08, 250);
    addLuck(gain);
    sfx('buy');
    toast('✨', 'Золотая пыль', '+' + fmt(gain) + ' удачи', 'violet');
    sparks($('#anomalyBtn'), 12);
  } else if (roll < 0.80) {
    S.anomalyBoostUntil = Date.now() + 20000;
    sfx('crit');
    toast('⚡', 'Перегрузка вероятности', '×5 к доходу на 20 секунд');
  } else if (roll < 0.92) {
    S.shards++;
    S.totalShards++;
    sfx('relic');
    toast('💎', 'Осколок вероятности', '+1 осколок', 'violet');
  } else {
    const loss = S.luck * 0.06;
    S.luck = Math.max(0, S.luck - loss);
    sfx('error');
    toast('🌀', 'Сбой реальности', 'Барон отвлёкся: −' + fmt(loss) + ' удачи', 'danger');
  }
  anomalyState.next = Date.now() + rnd(100000, 170000);
  checkAchievements();
  updateCurrent();
}

/* ---------------- ВИЗУАЛЬНЫЕ ЭФФЕКТЫ ---------------- */
function animateMachine(id) {
  const cfg = MACHINES[id];
  const el = document.querySelector('.machine[data-id="' + id + '"] .machine-icon');
  if (!el) return;
  el.classList.remove(cfg.anim);
  void el.offsetWidth;
  el.classList.add(cfg.anim);
  setTimeout(() => el.classList.remove(cfg.anim), 800);
}

function floatNumber(el, text, crit, rarity) {
  if (!el) return;
  const fx = $('#fx');
  if (!fx) return;
  while (fx.childElementCount > 22) fx.removeChild(fx.firstChild);
  const r = el.getBoundingClientRect();
  const span = document.createElement('span');
  span.className = 'float-num' + (crit ? ' crit' : '') +
    (rarity && rarity !== 'common' ? ' rar-' + rarity : '');
  span.textContent = text;
  span.style.left = (r.left + r.width * (0.3 + Math.random() * 0.4)) + 'px';
  span.style.top = (r.top + r.height * 0.55) + 'px';
  fx.appendChild(span);
  setTimeout(() => span.remove(), 1000);
}

function sparks(el, count) {
  if (!el) return;
  const fx = $('#fx');
  if (!fx || fx.childElementCount > 34) return;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  for (let i = 0; i < count; i++) {
    const sp = document.createElement('span');
    sp.className = 'spark';
    const ang = Math.random() * Math.PI * 2;
    const dist = 26 + Math.random() * 54;
    sp.style.left = cx + 'px';
    sp.style.top = cy + 'px';
    sp.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
    sp.style.setProperty('--dy', Math.sin(ang) * dist - 14 + 'px');
    sp.style.background = Math.random() < 0.3
      ? 'radial-gradient(circle,#fff,#a78bfa 50%,transparent 72%)'
      : 'radial-gradient(circle,#fff,#f6cf6b 48%,transparent 70%)';
    fx.appendChild(sp);
    setTimeout(() => sp.remove(), 750);
  }
}

/* ---------------- ТОСТЫ / МОДАЛКИ ---------------- */
let toastCount = 0;
function toast(icon, title, sub, kind) {
  if (roomId) {
    roomToastQueue.push([icon, title, sub, kind]);
    return;
  }
  const wrap = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + (kind || '');
  el.innerHTML = '<span class="t-ico">' + icon + '</span><div><div>' + title + '</div>' +
    (sub ? '<small>' + sub + '</small>' : '') + '</div>';
  wrap.appendChild(el);
  toastCount++;
  if (toastCount > 3 && wrap.firstChild) {
    wrap.firstChild.remove();
    toastCount--;
  }
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => { el.remove(); toastCount = Math.max(0, toastCount - 1); }, 280);
  }, 3600);
}

function showModal(opts) {
  const root = $('#modalRoot');
  const actions = opts.actions || [{ label: 'Закрыть', cls: 'ghost' }];
  let body = '<div class="modal" role="dialog" aria-modal="true">';
  if (opts.eyebrow) body += '<div class="eyebrow">' + opts.eyebrow + '</div>';
  if (opts.title) body += '<h2>' + opts.title + '</h2>';
  body += (opts.html || '');
  body += '<div class="modal-actions">';
  actions.forEach((a, i) => {
    body += '<button class="btn ' + (a.cls || 'ghost') + '" data-mi="' + i + '">' + a.label + '</button>';
  });
  body += '</div></div>';
  root.innerHTML = body;
  root.classList.add('open');

  root.querySelectorAll('[data-mi]').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = actions[Number(btn.getAttribute('data-mi'))];
      if (a && typeof a.fn === 'function') a.fn();
      if (!a || a.close !== false) closeModal();
    });
  });
  if (opts.onOpen) opts.onOpen(root.querySelector('.modal'));
}

function closeModal() {
  const root = $('#modalRoot');
  root.classList.remove('open');
  root.innerHTML = '';
}

/* ---------------- ПОСТРОЕНИЕ UI ---------------- */
function buildMachines() {
  const grid = $('#machineGrid');
  grid.innerHTML = '';
  for (const id in MACHINES) {
    const cfg = MACHINES[id];
    const card = document.createElement('article');
    card.className = 'machine card' + (S.unlocked[id] ? '' : ' locked');
    card.dataset.id = id;
    card.innerHTML =
      '<div class="machine-head">' +
        '<div class="machine-icon" style="color:' + cfg.accent + '" data-act="room" title="Открыть зал"><span class="icon-glyph">' + cfg.icon + '</span></div>' +
        '<div class="machine-name"><h3>' + cfg.name + '</h3>' +
          '<div class="machine-sub">Уровень <b data-lvl>1</b> · средняя <b data-pay>1</b> за клик</div>' +
          '<div class="machine-links"><button class="chance-link" data-act="chances">шансы</button></div></div>' +
        '<div class="machine-auto"><b data-rate>0</b><span data-autocount>0 шт.</span></div>' +
      '</div>' +
      '<button class="machine-click" data-act="click" aria-label="' + cfg.verb + '">' +
        '<span class="mc-icon">' + cfg.icon + '</span>' +
        '<span class="mc-label">' + cfg.verb + '<small class="mc-result" data-result>испытать шанс</small></span>' +
        '<span class="mc-gain" data-gain>+1</span>' +
      '</button>' +
      '<div class="machine-buy">' +
        '<button class="buy" data-act="level"><span>Уровень</span><span class="buy-cost" data-levelcost>0</span></button>' +
        '<button class="buy" data-act="auto"><span>' + cfg.autoName + '</span><span class="buy-cost" data-autocost>0</span></button>' +
      '</div>' +
      '<button class="room-open" data-act="room"><span class="ro-ico">🎬</span><span>Открыть зал</span><span class="ro-arrow">→</span></button>' +
      '<div class="machine-lock">' +
        '<div class="lock-ico">🔒</div><b>' + cfg.name + ' ' + cfg.lockedWord + '</b>' +
        '<small data-locktext>Нужно ' + fmt(cfg.unlock) + ' удачи</small>' +
        '<div class="bar mini-bar"><div class="bar-fill" data-lockfill></div></div>' +
      '</div>';
    grid.appendChild(card);
  }
  grid.onclick = onMachineGridClick;
}

function onMachineGridClick(e) {
  const card = e.target.closest('.machine');
  if (!card) return;
  const id = card.dataset.id;
  if (!S.unlocked[id]) return;
  const act = e.target.closest('[data-act]');
  if (!act) return;
  const action = act.dataset.act;
  if (action === 'chances') openChances(id);
  else if (action === 'room') openRoom(id);
  else if (action === 'click') doClick(id);
  else if (action === 'level') buyLevel(id);
  else if (action === 'auto') buyAuto(id);
}

function buildUpgrades() {
  const list = $('#upgradeList');
  list.innerHTML = '';
  for (const def of UPGRADES) {
    const row = document.createElement('div');
    row.className = 'row-card';
    row.dataset.uid = def.id;
    row.innerHTML =
      '<div class="row-ico">' + def.icon + '</div>' +
      '<div class="row-main"><b>' + def.name + ' <span class="muted" data-ulvl>0</span></b><small>' + def.desc + '</small></div>' +
      '<div class="row-right"><button class="btn gold small-btn" data-ubuy>◆ <span data-ucost>0</span></button></div>';
    list.appendChild(row);
  }
  list.addEventListener('click', e => {
    const btn = e.target.closest('[data-ubuy]');
    if (!btn) return;
    buyUpgrade(btn.closest('[data-uid]').dataset.uid);
  });
}

function buildLaws() {
  const list = $('#lawList');
  list.innerHTML = '';
  for (const def of LAWS) {
    const row = document.createElement('div');
    row.className = 'row-card law';
    row.dataset.lid = def.id;
    row.innerHTML =
      '<div class="row-ico">' + def.icon + '</div>' +
      '<div class="row-main"><b>' + def.name + ' <span class="muted" data-llvl>0</span></b><small>' + def.desc + '</small></div>' +
      '<div class="row-right"><button class="btn gold small-btn" data-lbuy>💎 <span data-lcost>0</span></button></div>';
    list.appendChild(row);
  }
  list.addEventListener('click', e => {
    const btn = e.target.closest('[data-lbuy]');
    if (!btn) return;
    buyLaw(btn.closest('[data-lid]').dataset.lid);
  });
}

function buildRelics() {
  const grid = $('#relicGrid');
  grid.innerHTML = '';
  for (const rel of RELICS) {
    const owned = S.relics[rel.id];
    const card = document.createElement('div');
    card.className = 'relic' + (owned !== undefined ? ' found ' + RARITY[owned].cls : '');
    card.dataset.rid = rel.id;
    const rarName = owned !== undefined ? RARITY[owned].name : '???';
    const val = owned !== undefined ? Math.round(rel.val * RARITY[owned].mult * 10) / 10 : rel.val;
    card.innerHTML =
      '<span class="r-rar">' + rarName + '</span>' +
      '<span class="r-ico">' + (owned !== undefined ? rel.icon : '❔') + '</span>' +
      '<span class="r-name">' + (owned !== undefined ? rel.name : 'Не найдена') + '</span>' +
      '<span class="r-desc">' + (owned !== undefined ? '+' + val + '% ' + rel.text : 'Барон ещё ищет') + '</span>';
    grid.appendChild(card);
  }
  updateRelicBonus();
}

function updateRelicBonus() {
  const total = relicStat('all') + relicStat('coin') + relicStat('dice') + relicStat('deck') +
    relicStat('wheel') + relicStat('offline') + relicStat('crit') + relicStat('speed') + relicStat('cat');
  $('#relicBonus').textContent = '+' + (Math.round(total * 10) / 10) + '% суммарных бонусов';
}

function buildAch() {
  const grid = $('#achGrid');
  grid.innerHTML = '';
  for (const a of ACHIEVEMENTS) {
    const el = document.createElement('div');
    el.className = 'ach' + (S.ach[a.id] ? ' done' : '');
    el.dataset.aid = a.id;
    el.innerHTML = '<div class="a-ico">' + a.icon + '</div><div><div class="a-name">' + a.name + '</div><div class="a-desc">' + a.desc + '</div></div>';
    grid.appendChild(el);
  }
}

const STAT_DEFS = [
  ['clicks', 'Кликов'], ['crits', 'Критов'], ['rare', 'Редких исходов'], ['levels', 'Уровней куплено'], ['autos', 'Автоматики'],
  ['prestiges', 'Перезапусков'], ['relics', 'Реликвий найдено'], ['purrs', 'Мурчаний'], ['anomalies', 'Аномалий'],
  ['totalLuck', 'Всего удачи'], ['play', 'В игре'], ['runLuck', 'Удача за забег'], ['shards', 'Осколков']
];

function buildStats() {
  const grid = $('#statsGrid');
  grid.innerHTML = '';
  for (const [id, label] of STAT_DEFS) {
    const el = document.createElement('div');
    el.className = 'stat';
    el.innerHTML = '<span>' + label + '</span><b data-stat="' + id + '">0</b>';
    grid.appendChild(el);
  }
}

/* ---------------- ОБНОВЛЕНИЕ UI ---------------- */
let lastStatsUpdate = 0;

function updateAll() {
  updateHud();
  updateMachines();
  updateUpgrades();
  updateCat();
  updatePrestige();
  updateLaws();
  updateAch();
  updateStats();
  updateRoom();
}

let lastBadgeHtml = '';
function updateHud() {
  const luckEl = $('#luckVal');
  const luckText = fmt(S.luck);
  if (luckEl && luckEl.textContent !== luckText) {
    luckEl.textContent = luckText;
    luckEl.title = fmtFull(S.luck) + ' удачи';
  }
  const clickAvg = machinePayout('coin') * clickMult() * avgOutcomeMult('coin');
  const lpsText = '+' + fmt(totalLps()) + ' / сек' +
    (S.stats.clicks > 0 ? ' · клик ' + fmt(clickAvg) : '');
  setText($('#lpsVal'), lpsText);
  setText($('#shardVal'), fmt(S.shards));
  setText($('#shardVal2'), fmt(S.shards));

  const now = Date.now();
  const badges = [];
  if (purrActive()) badges.push('<span class="badge violet">😽 ×2.5 · ' + Math.ceil((S.cat.purrUntil - now) / 1000) + 'с</span>');
  if (anomalyBoostActive()) badges.push('<span class="badge">⚡ ×5 · ' + Math.ceil((S.anomalyBoostUntil - now) / 1000) + 'с</span>');
  if (S.cat.unlocked && S.cat.purr >= 100 && !purrActive()) badges.push('<span class="badge violet">😽 Мурчание готово</span>');
  const badgeHtml = badges.join('');
  if (badgeHtml !== lastBadgeHtml) {
    lastBadgeHtml = badgeHtml;
    const el = $('#boostBadges');
    if (el) el.innerHTML = badgeHtml;
  }

  setText($('#eraName'), eraName());
  updateHero();
  updateSoundBtn();
}

function eraName() {
  if (S.totalShards >= 100) return 'бог случая';
  if (S.stats.prestiges >= 3) return 'архитектор судьбы';
  if (S.unlocked.wheel) return 'кудесник вероятностей';
  if (S.unlocked.deck) return 'плетущий шансы';
  if (S.unlocked.dice) return 'инженер монет';
  return 'подмастерье';
}

function updateLuckHud() {
  const el = $('#luckVal');
  if (!el) return;
  const text = fmt(S.luck);
  if (el.textContent !== text) {
    el.textContent = text;
    el.title = fmtFull(S.luck) + ' удачи';
  }
}

function updateHero() {
  let title = 'Эра монет';
  let desc = 'Каждый клик — кирпич в стене удачи. Пока что.';
  if (S.unlocked.wheel) {
    title = 'Эра колеса';
    desc = 'Фортуна больше не случайность. Она — ваша конструкция.';
  } else if (S.unlocked.deck) {
    title = 'Эра карт';
    desc = 'Колода помнит все ваши шансы. И подыгрывает.';
  } else if (S.unlocked.dice) {
    title = 'Эра кубиков';
    desc = 'Кости уже не те, что были. Теперь они знают своё место.';
  }
  setText($('#heroTitle'), title);
  setText($('#heroDesc'), desc);
}

function renderCardResult(id) {
  const card = document.querySelector('.machine[data-id="' + id + '"]');
  if (!card) return;
  const el = card.querySelector('[data-result]');
  if (!el) return;
  const lr = lastResults[id];
  const text = lr ? (lr.crit ? 'КРИТ · ' : '') + lr.label + ' · +' + fmt(lr.gain) : 'испытать шанс';
  const cls = lr ? 'mc-result res-' + lr.rarity : 'mc-result';
  if (el.textContent !== text) el.textContent = text;
  if (el.className !== cls) el.className = cls;
}

function updateMachines() {
  setText($('#autoSummary'), 'автоматика: ' + fmt(totalLps()) + ' / сек');
  for (const id in MACHINES) {
    const card = document.querySelector('.machine[data-id="' + id + '"]');
    if (!card) continue;
    const cfg = MACHINES[id];
    const m = S.machines[id];
    const unlocked = S.unlocked[id];
    if (card.classList.contains('locked') === unlocked) card.classList.toggle('locked', !unlocked);

    const pay = machinePayout(id);
    const avgMult = avgOutcomeMult(id);
    const clickGain = pay * clickMult() * avgMult;
    setText(card.querySelector('[data-lvl]'), String(m.level));
    setText(card.querySelector('[data-pay]'), fmt(clickGain));
    setText(card.querySelector('[data-rate]'), fmt(machineLps(id)) + '/с');
    setText(card.querySelector('[data-autocount]'), m.auto + ' шт.');
    setText(card.querySelector('[data-gain]'), '+' + fmt(clickGain));

    const clickBtn = card.querySelector('.machine-click');
    const critTitle = 'Крит: ' + Math.round(critChance() * 100) + '% · ×' + (Math.round(critMult() * 10) / 10);
    if (clickBtn.title !== critTitle) clickBtn.title = critTitle;

    renderCardResult(id);

    const lc = levelCost(id);
    const ac = autoCost(id);
    const levelBtn = card.querySelector('[data-levelcost]');
    const autoBtn = card.querySelector('[data-autocost]');
    setText(levelBtn, fmt(lc));
    setText(autoBtn, fmt(ac));
    const levelBuy = levelBtn.closest('.buy');
    const autoBuy = autoBtn.closest('.buy');
    const canLevel = unlocked && S.luck >= lc;
    const canAuto = unlocked && S.luck >= ac;
    if (levelBuy.disabled === canLevel) levelBuy.disabled = !canLevel;
    if (autoBuy.disabled === canAuto) autoBuy.disabled = !canAuto;
    levelBuy.classList.toggle('can-buy', canLevel);
    autoBuy.classList.toggle('can-buy', canAuto);
    const inc = cfg.base * 0.5 * incomeMult() * (1 + relicStat(id) / 100) * avgMult * clickMult();
    const incTitle = 'Уровень ' + (m.level + 1) + ' · +' + fmt(inc) + ' к средней выплате';
    if (levelBuy.title !== incTitle) levelBuy.title = incTitle;

    if (!unlocked) {
      const need = cfg.unlock;
      const pct = clamp((S.luck / need) * 100, 0, 100);
      const lockEl = card.querySelector('[data-locktext]');
      setText(lockEl, 'Нужно ' + fmt(need) + ' удачи');
      const fill = card.querySelector('[data-lockfill]');
      if (fill) {
        const w = pct + '%';
        if (fill.style.width !== w) fill.style.width = w;
      }
    }
  }
}

function updateUpgrades() {
  const critEl = $('#critInfo');
  if (critEl) {
    critEl.textContent = 'Шанс крита: ' + (Math.round(critChance() * 1000) / 10) + '% · множитель ×' +
      (Math.round(critMult() * 10) / 10);
  }
  for (const def of UPGRADES) {
    const row = document.querySelector('[data-uid="' + def.id + '"]');
    if (!row) continue;
    const lvl = S.upgrades[def.id] || 0;
    const maxed = lvl >= def.max;
    const cost = upgradeCost(def);
    row.querySelector('[data-ulvl]').textContent = lvl + ' / ' + def.max;
    row.querySelector('[data-ucost]').textContent = maxed ? 'MAX' : fmt(cost);
    const btn = row.querySelector('[data-ubuy]');
    btn.disabled = maxed || S.luck < cost;
    btn.classList.toggle('pulse', !maxed && S.luck >= cost);
  }
}

function updateCat() {
  const card = $('#baronCard');
  card.classList.toggle('awake', S.cat.unlocked);

  if (!S.cat.unlocked) {
    const pct = clamp((S.luck / 2000) * 100, 0, 100);
    $('#baronUnlockFill').style.width = pct + '%';
    $('#baronUnlockText').textContent = fmt(S.luck) + ' / 2K';
    return;
  }

  $('#catLevel').textContent = S.cat.level;
  $('#catBonus').textContent = '+' + (Math.round(catBonus() * 1000) / 10) + '%';
  $('#relicCount').textContent = relCount() + ' / ' + RELICS.length;
  $('#feedCost').textContent = fmt(feedCost());
  const feedBtn = $('#feedBtn');
  feedBtn.disabled = S.cat.level >= 60 || S.luck < feedCost();
  if (S.cat.level >= 60) feedBtn.innerHTML = 'Барон сыт (макс. уровень)';

  const now = Date.now();
  const purr = S.cat.purr;
  if (purrActive()) {
    const left = (S.cat.purrUntil - now) / 1000;
    $('#purrFill').style.width = clamp(left / 30 * 100, 0, 100) + '%';
    $('#purrText').textContent = '×2.5 · ' + Math.ceil(left) + 'с';
    const pb = $('#purrBtn');
    pb.disabled = true;
    pb.textContent = 'Барон мурчит...';
    pb.classList.remove('pulse');
  } else {
    $('#purrFill').style.width = purr + '%';
    $('#purrText').textContent = Math.floor(purr) + '%';
    const pb = $('#purrBtn');
    pb.disabled = purr < 100;
    pb.textContent = 'Мурчание ×2.5 · 30 сек';
    pb.classList.toggle('pulse', purr >= 100);
  }

  const huntPct = clamp(S.cat.huntT / 180 * 100, 0, 100);
  $('#huntFill').style.width = huntPct + '%';
  $('#huntText').textContent = fmtClock(Math.max(0, 180 - S.cat.huntT));
  $('#relicBonus').textContent = '+' + relicStat('all') + '% к общему доходу';

  $('#baronFlavor').textContent = baronFlavor();
}

function baronFlavor() {
  if (purrActive()) return 'Мурчит так, что дрожат вероятности.';
  if (S.cat.purr >= 100) return 'Смотрит на вас. Пора мурчать.';
  if (S.cat.purr >= 60) return 'Довольно щурится. Что-то задумал.';
  const lines = [
    'Мурчит. Значит, всё идёт по плану.',
    'Спит на тёплом роторе. Не будите.',
    'Следит за колесом. Одобряет.',
    'Вылизывает лапу. Вероятности под контролем.',
    'Нашёл где-то пылинку. Считает её реликвией.',
    'Смотрит в пустоту. Там явно что-то есть.'
  ];
  return lines[Math.floor(Date.now() / 9000) % lines.length];
}

function updatePrestige() {
  const gain = shardsFrom(S.runLuck);
  $('#runLuckVal').textContent = fmt(S.runLuck);
  $('#prestigeGain').textContent = '+' + gain;
  const btn = $('#prestigeBtn');
  btn.disabled = gain <= 0;
  $('#prestigeHint').textContent = gain > 0
    ? 'Вы получите ' + gain + ' 💎 и сохраните законы, Барона и реликвии.'
    : 'Нужно накопить 1M удачи за забег. Сейчас: ' + fmt(S.runLuck) + '.';
}

function updateLaws() {
  for (const def of LAWS) {
    const row = document.querySelector('[data-lid="' + def.id + '"]');
    if (!row) continue;
    const lvl = law(def.id);
    const maxed = lvl >= def.max;
    const cost = lawCost(def);
    row.querySelector('[data-llvl]').textContent = lvl + ' / ' + def.max;
    row.querySelector('[data-lcost]').textContent = maxed ? 'MAX' : cost;
    const btn = row.querySelector('[data-lbuy]');
    btn.disabled = maxed || S.shards < cost;
    btn.classList.toggle('pulse', !maxed && S.shards >= cost);
  }
}

function updateAch() {
  for (const a of ACHIEVEMENTS) {
    const el = document.querySelector('[data-aid="' + a.id + '"]');
    if (el) el.classList.toggle('done', !!S.ach[a.id]);
  }
  $('#achCount').textContent = Object.keys(S.ach).length + ' / ' + ACHIEVEMENTS.length;
}

function updateStats() {
  const now = Date.now();
  if (now - lastStatsUpdate < 800) return;
  lastStatsUpdate = now;
  const values = {
    clicks: fmtFull(S.stats.clicks),
    crits: fmtFull(S.stats.crits),
    rare: fmtFull(S.stats.rare),
    levels: fmtFull(S.stats.levels),
    autos: fmtFull(S.stats.autos),
    prestiges: fmtFull(S.stats.prestiges),
    relics: relCount() + ' / 12',
    purrs: fmtFull(S.stats.purrs),
    anomalies: fmtFull(S.stats.anomalies),
    totalLuck: fmt(S.totalLuck),
    play: fmtTime(S.stats.play),
    runLuck: fmt(S.runLuck),
    shards: fmt(S.shards)
  };
  for (const key in values) {
    const el = document.querySelector('[data-stat="' + key + '"]');
    if (el) el.textContent = values[key];
  }
}

function updateSoundBtn() {
  const icon = S.sound ? '🔊' : '🔇';
  setText($('#soundBtn'), icon);
  setText($('#soundBtn2'), S.sound ? 'Вкл' : 'Выкл');
  const b = $('#soundBtn2');
  if (b) b.classList.toggle('gold', S.sound);
}

/* ---------------- ИГРОВОЙ ЦИКЛ ---------------- */
let lastTick = Date.now();
let lastChecks = 0;

function updateCurrent() {
  updateHud();
  if (roomId) {
    updateRoom();
    return;
  }
  const tab = S.tab;
  if (tab === 'machines') updateMachines();
  else if (tab === 'upgrades') updateUpgrades();
  else if (tab === 'cat') updateCat();
  else if (tab === 'laws') { updatePrestige(); updateLaws(); }
  else if (tab === 'more') updateStats();
}

function tick() {
  const now = Date.now();
  if (document.hidden) {
    lastTick = now;
    return;
  }
  let dt = (now - lastTick) / 1000;
  lastTick = now;
  if (dt > 5) dt = 5;
  if (dt < 0) dt = 0;

  S.stats.play += dt;
  const lps = totalLps();
  if (lps > 0) addLuck(lps * dt);

  if (S.cat.unlocked) {
    if (!purrActive() && totalAuto() > 0) {
      S.cat.purr = Math.min(100, S.cat.purr + dt * 0.55);
    }
    S.cat.huntT += dt;
    if (S.cat.huntT >= 180) {
      S.cat.huntT = 0;
      findRelic();
    }
  }

  if (now - lastChecks > 500) {
    lastChecks = now;
    checkUnlocks();
    checkAchievements();
  }

  if (anomalyState.next === 0) resetAnomalyTimer();
  if (anomalyState.active) {
    if (now > anomalyState.expires) {
      anomalyState.active = false;
      $('#anomalyBtn').classList.add('hidden');
    } else {
      setText($('#anomalyTimer'), String(Math.ceil((anomalyState.expires - now) / 1000)));
    }
  } else if (now >= anomalyState.next) {
    spawnAnomaly();
  }

  updateCurrent();
}

/* ---------------- СОХРАНЕНИЕ ---------------- */
function save() {
  // lastSeen двигается только когда игра на экране — так оффлайн не «съедается»
  if (!document.hidden) S.lastSeen = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(S));
  } catch (e) { /* приватный режим — играем без сохранения */ }
}

function load() {
  let raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
  if (!raw) return false;
  let d;
  try { d = JSON.parse(raw); } catch (e) { return false; }
  if (!d || typeof d !== 'object') return false;

  const b = baseState();
  S = Object.assign(b, d);
  S.machines = Object.assign(b.machines, d.machines || {});
  for (const id in MACHINES) {
    if (!S.machines[id]) S.machines[id] = { level: 1, auto: 0 };
    S.machines[id].level = Math.max(1, Math.floor(S.machines[id].level || 1));
    S.machines[id].auto = Math.max(0, Math.floor(S.machines[id].auto || 0));
  }
  S.upgrades = Object.assign(b.upgrades, d.upgrades || {});
  for (const def of UPGRADES) S.upgrades[def.id] = clamp(Math.floor(S.upgrades[def.id] || 0), 0, def.max);
  S.laws = Object.assign({}, d.laws || {});
  for (const def of LAWS) S.laws[def.id] = clamp(Math.floor(S.laws[def.id] || 0), 0, def.max);
  S.unlocked = Object.assign(b.unlocked, d.unlocked || {});
  S.relics = Object.assign({}, d.relics || {});
  S.cat = Object.assign(b.cat, d.cat || {});
  S.ach = Object.assign({}, d.ach || {});
  S.stats = Object.assign(b.stats, d.stats || {});
  S.sound = d.sound !== false;
  S.intro = !!d.intro;
  S.tab = d.tab || 'machines';

  if (!isFinite(S.luck) || S.luck < 0) S.luck = 0;
  if (!isFinite(S.shards) || S.shards < 0) S.shards = 0;
  if (!isFinite(S.runLuck) || S.runLuck < 0) S.runLuck = 0;
  if (!isFinite(S.totalLuck) || S.totalLuck < 0) S.totalLuck = 0;
  return true;
}

/* ---------------- ВКЛАДКИ / СОБЫТИЯ ---------------- */
function switchTab(tab) {
  S.tab = tab;
  $$('.tab').forEach(el => el.classList.toggle('active', el.id === 'tab-' + tab));
  $$('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (tab === 'machines') updateMachines();
  else if (tab === 'upgrades') updateUpgrades();
  else if (tab === 'cat') updateCat();
  else if (tab === 'laws') { updatePrestige(); updateLaws(); }
  else if (tab === 'more') { lastStatsUpdate = 0; updateStats(); updateAch(); }
  updateHud();
}

function bindEvents() {
  $('#tabs').addEventListener('click', e => {
    const btn = e.target.closest('button[data-tab]');
    if (btn) switchTab(btn.dataset.tab);
  });

  $('#purrBtn').addEventListener('click', activatePurr);
  $('#feedBtn').addEventListener('click', feedCat);
  $('#prestigeBtn').addEventListener('click', () => {
    const gain = shardsFrom(S.runLuck);
    if (gain <= 0) return;
    showModal({
      eyebrow: 'ПЕРЕЗАПУСК',
      title: 'Схлопнуть реальность?',
      html: '<p>Все механизмы, уровни и улучшения исчезнут. Вы получите <b>' + gain + ' 💎</b> осколков.</p>' +
        '<p class="muted small">Останутся: законы, Барон, реликвии, достижения и статистика.</p>',
      actions: [
        { label: 'Схлопнуть', cls: 'danger', fn: doPrestige },
        { label: 'Ещё подожду', cls: 'ghost' }
      ]
    });
  });

  $('#anomalyBtn').addEventListener('click', collectAnomaly);

  $('#soundBtn').addEventListener('click', toggleSound);
  $('#soundBtn2').addEventListener('click', toggleSound);

  $('#exportBtn').addEventListener('click', showExport);
  $('#importBtn').addEventListener('click', showImport);
  $('#resetBtn').addEventListener('click', showReset);

  $('#roomBack').addEventListener('click', closeRoom);
  $('#roomAction').addEventListener('click', roomPlay);
  $('#roomLevel').addEventListener('click', () => {
    if (!roomId) return;
    buyLevel(roomId);
    updateRoom();
  });
  $('#roomAuto').addEventListener('click', () => {
    if (!roomId) return;
    buyAuto(roomId);
    updateRoom();
  });
  $('#roomChances').addEventListener('click', () => {
    if (roomId) openChances(roomId);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save();
    } else {
      const info = offlineInfo();
      if (info && info.gain > 0) {
        addLuck(info.gain);
        updateAll();
        showOffline(info);
      }
      lastTick = Date.now();
      save();
    }
  });

  window.addEventListener('beforeunload', save);

  // Первый жест — включаем звук (политика браузеров)
  document.addEventListener('pointerdown', () => { audioCtx(); }, { once: true });

  // Закрытие модалки по клику на фон
  $('#modalRoot').addEventListener('click', e => {
    if (e.target === $('#modalRoot')) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if ($('#modalRoot').classList.contains('open')) closeModal();
      else if (roomId) closeRoom();
    }
  });
}

function toggleSound() {
  S.sound = !S.sound;
  updateSoundBtn();
  if (S.sound) sfx('buy');
  save();
}

function showExport() {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  showModal({
    eyebrow: 'РЕЗЕРВНАЯ КОПИЯ',
    title: 'Код сохранения',
    html: '<p class="muted small">Скопируйте код и сохраните. Его можно вставить на другом устройстве.</p>' +
      '<textarea id="saveArea" readonly>' + code + '</textarea>',
    actions: [
      {
        label: 'Скопировать', cls: 'gold', close: false, fn: () => {
          const ta = $('#saveArea');
          ta.select();
          try { document.execCommand('copy'); toast('📋', 'Скопировано', 'Код сохранения в буфере'); }
          catch (e) { toast('⚠️', 'Не удалось скопировать', 'Выделите текст вручную'); }
        }
      },
      { label: 'Закрыть', cls: 'ghost' }
    ],
    onOpen: () => {
      const ta = $('#saveArea');
      if (ta) setTimeout(() => ta.select(), 120);
    }
  });
}

function showImport() {
  showModal({
    eyebrow: 'ПЕРЕНОС ПРОГРЕССА',
    title: 'Импорт сохранения',
    html: '<p class="muted small">Вставьте код. Текущий прогресс будет заменён.</p>' +
      '<textarea id="importArea" placeholder="Вставьте код сохранения..."></textarea>',
    actions: [
      {
        label: 'Импортировать', cls: 'danger', close: false, fn: () => {
          const ta = $('#importArea');
          const val = (ta.value || '').trim();
          if (!val) return;
          try {
            const json = decodeURIComponent(escape(atob(val)));
            const data = JSON.parse(json);
            if (!data || typeof data !== 'object') throw new Error('bad');
            closeModal();
            try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) {}
            location.reload();
          } catch (e) {
            toast('⚠️', 'Код не подошёл', 'Проверьте, что скопировали его целиком', 'danger');
          }
        }
      },
      { label: 'Отмена', cls: 'ghost' }
    ]
  });
}

function showReset() {
  showModal({
    eyebrow: 'ОПАСНО',
    title: 'Удалить весь прогресс?',
    html: '<p>Это удалит <b>всё</b>: удачу, осколки, законы, реликвии и достижения. Отменить нельзя.</p>',
    actions: [
      {
        label: 'Да, удалить всё', cls: 'danger', fn: () => {
          try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
          location.reload();
        }
      },
      { label: 'Нет, я передумал', cls: 'ghost' }
    ]
  });
}

/* ---------------- ЗВЁЗДНЫЙ ФОН ---------------- */
function initStars() {
  const canvas = $('#stars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1;

  function draw() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const count = Math.min(80, Math.floor(w * h / 22000));
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 1.3 + 0.25;
      const a = Math.random() * 0.5 + 0.12;
      ctx.beginPath();
      ctx.fillStyle = Math.random() < 0.3
        ? 'rgba(246,207,107,' + a + ')'
        : 'rgba(220,225,255,' + a + ')';
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  draw();
  window.addEventListener('resize', draw);
}

/* ---------------- СТАРТ ---------------- */
function showIntro() {
  showModal({
    eyebrow: 'ДОБРО ПОЖАЛОВАТЬ',
    title: 'Удача не случайна',
    html: '<div class="big-emoji">🎩</div>' +
      '<p>Вы — <b>архитектор удачи</b>. Подбрасывайте монету, бросайте кубики, тяните карты и крутите колесо. Чем больше удачи — тем мощнее механизмы.</p>' +
      '<p class="muted">У каждого механизма свои шансы: <b>орёл или решка</b>, значения кубика, карты и сектора колеса. Редкие исходы платят в разы больше, а неудачные — меньше. Нажмите «шансы» на карточке, чтобы увидеть всю таблицу.</p>' +
      '<p class="muted">А ещё у каждого механизма есть свой <b>игровой зал</b> с большой сценой и анимациями. Нажмите <b>«🎬 Открыть зал»</b> на карточке — монета закрутится, кубики покатятся, карта вылетит из колоды, а колесо завертится.</p>' +
      '<p class="muted">Покупайте <b>уровни</b> (сила клика) и <b>автоматику</b> (доход без вас). Когда реальность переполнится — схлопните её и получите вечные <b>осколки вероятности</b>.</p>' +
      '<p class="muted">А ещё здесь живёт <b>кот Барон</b>. Он мурчит, усиливает доход и каждые 3 минуты находит реликвии. Это моя маленькая фишка для вас.</p>',
    actions: [{ label: 'Начать строить удачу', cls: 'gold' }]
  });
}

function showOffline(info) {
  const days = info.elapsed >= 86400 ? Math.floor(info.elapsed / 86400) + ' д ' : '';
  showModal({
    eyebrow: 'С ВОЗВРАЩЕНИЕМ',
    title: 'Барон стерёг мастерскую',
    html: '<div class="big-emoji">🐈‍⬛</div>' +
      '<p>Вас не было <b>' + days + fmtTime(info.elapsed % 86400) + '</b>. Механизмы не спали.</p>' +
      '<div class="reward-line"><span>Оффлайн-доход</span><b>+' + fmt(info.gain) + '</b></div>' +
      '<div class="reward-line"><span>Эффективность</span><b>' + Math.round(info.eff * 100) + '%</b></div>' +
      '<p class="muted small" style="margin-top:10px">Учитывается не больше ' + info.capH + ' ч. Улучшайте «Сонного архитектора» и «Закон сна», чтобы получать больше.</p>',
    actions: [{ label: 'Забрать удачу', cls: 'gold' }]
  });
}

function init() {
  const hadSave = load();

  // оффлайн считаем до первого сохранения
  const off = hadSave ? offlineInfo() : null;
  if (off) addLuck(off.gain);

  buildMachines();
  buildUpgrades();
  buildLaws();
  buildRelics();
  buildAch();
  buildStats();
  bindEvents();
  updateAll();
  switchTab(S.tab || 'machines');

  if (!S.intro) {
    S.intro = true;
    setTimeout(showIntro, 420);
  } else if (off && off.gain > 0) {
    setTimeout(() => showOffline(off), 420);
  }

  lastTick = Date.now();
  S.lastSeen = Date.now();
  setInterval(tick, 250);
  setInterval(save, 5000);
  initStars();
  save();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
}

window.addEventListener('load', init);

// Небольшой отладочный доступ (не мешает игре)
window.LuckArchitect = {
  get state() { return S; },
  save, resetRun, shardsFrom,
  resume() {
    const info = offlineInfo();
    if (info && info.gain > 0) {
      addLuck(info.gain);
      updateAll();
      showOffline(info);
    }
    lastTick = Date.now();
    save();
  }
};

/* ============================================================
   ИГРОВЫЕ ЗАЛЫ: отдельная сцена для каждого механизма
   ============================================================ */
const ROOM_THEMES = {
  coin: { verb: 'Подбросить', eyebrow: 'ХРАНИЛИЩЕ УДАЧИ', icons: ['🪙', '✨', '🪙', '💫'] },
  dice: { verb: 'Бросить', eyebrow: 'НЕОНОВЫЙ ЗАЛ', icons: ['🎲', '⚄', '✨', '🎲'] },
  deck: { verb: 'Тянуть карту', eyebrow: 'БАРХАТНЫЙ САЛОН', icons: ['🃏', '♠', '♥', '♦', '♣'] },
  wheel: { verb: 'Крутить', eyebrow: 'КАРНАВАЛ ФОРТУНЫ', icons: ['✨', '💫', '🎡', '🌟'] }
};

function setDie(el, value) {
  if (!el) return;
  const pips = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[value] || [5];
  let html = '';
  for (let i = 1; i <= 9; i++) html += '<i' + (pips.includes(i) ? ' class="pip"' : '') + '></i>';
  el.innerHTML = html;
}

function buildWheel() {
  const disk = $('#wheelDisk');
  if (!disk) return;
  const total = outcomeTotalWeight('wheel');
  const colors = ['#37314f', '#6b5624', '#245c63', '#4b3a76', '#6d3457', '#7a4a1c', '#e3ad45'];
  let acc = 0;
  const stops = [];
  let labels = '';
  OUTCOMES.wheel.forEach((o, i) => {
    const sweep = outcomeWeight(o) / total * 360;
    const color = colors[i % colors.length];
    stops.push(color + ' ' + acc + 'deg ' + (acc + sweep) + 'deg');
    const mid = acc + sweep / 2;
    if (sweep >= 24) {
      labels += '<span class="ws" style="transform:translate(-50%,-50%) rotate(' + mid + 'deg) translateY(-118px) rotate(' + (-mid) + 'deg)">×' + o.mult + '</span>';
    }
    acc += sweep;
  });
  disk.style.background = 'conic-gradient(from 0deg,' + stops.join(',') + ')';
  disk.innerHTML = labels;
}

function buildRoomParticles(id) {
  const wrap = $('#roomDecor');
  if (!wrap) return;
  const icons = ROOM_THEMES[id].icons;
  wrap.innerHTML = '';
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    s.textContent = icons[i % icons.length];
    s.style.left = (Math.random() * 100) + '%';
    s.style.animationDelay = (-Math.random() * 14) + 's';
    s.style.animationDuration = (8 + Math.random() * 8) + 's';
    s.style.fontSize = (12 + Math.random() * 17) + 'px';
    s.style.opacity = (0.16 + Math.random() * 0.38).toFixed(2);
    wrap.appendChild(s);
  }
}

function resetRoomResult() {
  const box = $('#roomResult');
  if (!box) return;
  box.className = 'room-result';
  $('#roomResultLabel').textContent = 'Готов испытать шанс';
  $('#roomResultGain').textContent = '+0';
}

function buildRoom(id) {
  const cfg = MACHINES[id];
  const theme = ROOM_THEMES[id];
  $('#roomEyebrow').textContent = theme.eyebrow;
  $('#roomName').textContent = cfg.name;
  $('#roomLps').textContent = fmt(totalLps());

  let html = '';
  if (id === 'coin') {
    html = '<div class="scene-coin">' +
      '<div class="coin-bob"><div class="coin3d" id="coin3d">' +
        '<div class="coin-face">🦅</div>' +
        '<div class="coin-face back">🌑</div>' +
      '</div></div>' +
      '<div class="scene-shadow"></div>' +
      '<div class="scene-hint">орёл · решка · ребро</div>' +
    '</div>';
  } else if (id === 'dice') {
    html = '<div class="scene-dice">' +
      '<div class="dice-wrap"><div class="die" id="die1"></div><div class="die small hidden" id="die2"></div></div>' +
      '<div class="scene-hint">1–6 · дубль шестёрок · змеиные глаза</div>' +
    '</div>';
  } else if (id === 'deck') {
    html = '<div class="scene-deck">' +
      '<div class="card-fan"><div class="card-back"></div><div class="card-back"></div><div class="card-back"></div><div class="card-back"></div></div>' +
      '<div class="drawn-card" id="drawnCard"><span class="dc-rank">?</span><span class="dc-suit">✦</span></div>' +
      '<div class="scene-hint">2–10 · J · Q · K · A · Joker</div>' +
    '</div>';
  } else {
    html = '<div class="scene-wheel">' +
      '<div class="wheel-pointer">▼</div>' +
      '<div class="wheel-disk" id="wheelDisk"></div>' +
      '<div class="wheel-hub">🎡</div>' +
      '<div class="scene-hint">крути и лови сектор</div>' +
    '</div>';
  }
  $('#roomMachine').innerHTML = html;

  if (id === 'coin') {
    coinAngle = 0;
    const coin = $('#coin3d');
    if (coin) coin.style.transform = 'rotateY(0deg)';
  }
  if (id === 'dice') {
    setDie($('#die1'), 5);
    setDie($('#die2'), 6);
  }
  if (id === 'wheel') {
    wheelAngle = 0;
    buildWheel();
    const disk = $('#wheelDisk');
    if (disk) disk.style.transform = 'rotate(0deg)';
  }
  buildRoomParticles(id);
  resetRoomResult();
}

function openRoom(id) {
  if (!S.unlocked[id]) return;
  closeModal();
  roomId = id;
  roomBusy = false;
  S.roomHint = true;
  const root = $('#roomRoot');
  root.className = 'theme-' + id;
  root.setAttribute('aria-hidden', 'false');
  document.body.classList.add('room-open');
  const tw = $('#toasts');
  if (tw) tw.innerHTML = '';
  toastCount = 0;
  buildRoom(id);
  updateRoom();
  sfx('buy');
}

function closeRoom() {
  roomId = null;
  roomBusy = false;
  const root = $('#roomRoot');
  if (!root) return;
  root.classList.add('hidden');
  root.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('room-open');
  if (roomToastQueue.length) {
    const queued = roomToastQueue.splice(0, roomToastQueue.length);
    queued.forEach(args => toast(args[0], args[1], args[2], args[3]));
  }
}

function updateRoom() {
  if (!roomId) return;
  const id = roomId;
  const cfg = MACHINES[id];
  const avg = machinePayout(id) * clickMult() * avgOutcomeMult(id);
  $('#roomLps').textContent = fmt(totalLps());
  $('#roomAction').textContent = ROOM_THEMES[id].verb + ' · +' + fmt(avg);
  const lc = levelCost(id);
  const ac = autoCost(id);
  $('#roomLevelCost').textContent = fmt(lc);
  $('#roomAutoCost').textContent = fmt(ac);
  const lb = $('#roomLevel');
  const ab = $('#roomAuto');
  lb.disabled = S.luck < lc;
  ab.disabled = S.luck < ac;
  lb.classList.toggle('can-buy', S.luck >= lc);
  ab.classList.toggle('can-buy', S.luck >= ac);
  lb.firstElementChild.textContent = 'Уровень ' + S.machines[id].level;
  ab.firstElementChild.textContent = 'Автоматика · ' + S.machines[id].auto;
  lb.title = 'Уровень ' + (S.machines[id].level + 1) + ' · +' +
    fmt(cfg.base * 0.5 * incomeMult() * (1 + relicStat(id) / 100) * avgOutcomeMult(id) * clickMult()) + ' к средней выплате';
}

function setRoomResult(r) {
  const box = $('#roomResult');
  if (!box) return;
  box.className = 'room-result res-' + r.rarity;
  const multText = r.label.charAt(0) === '×' ? '' : ' · ×' + r.mult;
  $('#roomResultLabel').textContent = (r.crit ? 'КРИТ! ' : '') + r.label + multText;
  $('#roomResultGain').textContent = '+' + fmt(r.gain);
  void box.offsetWidth;
  box.classList.add('pop');
}

function shakeRoom() {
  const scene = $('#roomScene');
  if (!scene) return;
  scene.classList.remove('shake');
  void scene.offsetWidth;
  scene.classList.add('shake');
  setTimeout(() => scene.classList.remove('shake'), 450);
}

function roomConfetti(count) {
  const box = $('#roomConfetti');
  if (!box) return;
  box.innerHTML = '';
  const colors = ['#f6cf6b', '#a78bfa', '#67e8f9', '#fb7185', '#fff3c4', '#6ee7b7'];
  for (let i = 0; i < count; i++) {
    const s = document.createElement('i');
    s.className = 'confetti';
    s.style.left = (Math.random() * 100) + '%';
    s.style.background = colors[Math.floor(Math.random() * colors.length)];
    s.style.animationDelay = (Math.random() * 0.45) + 's';
    s.style.animationDuration = (1.1 + Math.random() * 0.9) + 's';
    s.style.width = (6 + Math.random() * 6) + 'px';
    s.style.height = (10 + Math.random() * 10) + 'px';
    box.appendChild(s);
  }
  setTimeout(() => { if (box) box.innerHTML = ''; }, 2600);
}

function roomFx(r) {
  const flash = $('#roomFlash');
  if (flash) {
    flash.className = 'room-flash flash-' + r.rarity;
    void flash.offsetWidth;
    flash.classList.add('active');
    setTimeout(() => { if (flash) flash.className = 'room-flash'; }, 900);
  }
  if (r.rarity === 'legend' || r.rarity === 'epic' || (r.crit && r.rarity !== 'bad')) {
    roomConfetti(r.rarity === 'legend' ? 34 : r.crit ? 26 : 20);
  }
  if (r.rarity === 'legend' || r.rarity === 'bad' || r.crit) shakeRoom();
}

function flipCoin(r) {
  const coin = $('#coin3d');
  if (!coin) return;
  const wantBack = r.label === 'Решка';
  const parity = Math.abs(Math.round(coinAngle / 180)) % 2;
  let add = 720;
  if (parity !== (wantBack ? 1 : 0)) add += 180;
  coinAngle += add;
  coin.style.transform = 'rotateY(' + coinAngle + 'deg)';
  if (r.rarity === 'legend' || r.rarity === 'epic') {
    coin.classList.add('gold-glow');
    setTimeout(() => coin.classList.remove('gold-glow'), 1300);
  }
}

function rollDice(r) {
  const die1 = $('#die1');
  const die2 = $('#die2');
  if (!die1) return;
  let v1 = parseInt(r.label, 10);
  let v2 = null;
  if (r.label === 'Дубль шестёрок') { v1 = 6; v2 = 6; }
  else if (r.label === 'Змеиные глаза') { v1 = 1; v2 = 1; }
  if (!v1 || v1 < 1 || v1 > 6) v1 = 5;
  setDie(die1, v1);
  die2.classList.toggle('hidden', v2 === null);
  if (v2 !== null) setDie(die2, v2);
  die1.classList.remove('rolling');
  void die1.offsetWidth;
  die1.classList.add('rolling');
  if (v2 !== null) {
    die2.classList.remove('rolling');
    void die2.offsetWidth;
    die2.classList.add('rolling');
  }
  setTimeout(() => {
    die1.classList.remove('rolling');
    if (die2) die2.classList.remove('rolling');
  }, 700);
}

function drawCard(r) {
  const card = $('#drawnCard');
  if (!card) return;
  const rankMap = { 'Валет': 'J', 'Дама': 'Q', 'Король': 'K', 'Туз': 'A' };
  let rank = '?';
  let suit = '✦';
  if (r.label === 'Джокер') {
    rank = '🃏';
    suit = 'JOKER';
  } else {
    const m = /^(.+?)([♠♥♦♣])$/.exec(r.label);
    if (m) {
      const key = m[1].trim();
      rank = rankMap[key] || key;
      suit = m[2];
    } else {
      rank = r.label;
    }
  }
  card.classList.remove('joker', 'red', 'drawing');
  if (r.label === 'Джокер') card.classList.add('joker');
  if (suit === '♥' || suit === '♦') card.classList.add('red');
  card.style.setProperty('--corner', '"' + (r.label === 'Джокер' ? '★' : suit) + '"');
  card.querySelector('.dc-rank').textContent = rank;
  card.querySelector('.dc-suit').textContent = suit;
  void card.offsetWidth;
  card.classList.add('drawing');
}

function spinWheel(r) {
  const disk = $('#wheelDisk');
  if (!disk) return;
  const total = outcomeTotalWeight('wheel');
  let acc = 0;
  let mid = 0;
  for (const o of OUTCOMES.wheel) {
    const sweep = outcomeWeight(o) / total * 360;
    if (o.id === r.outcomeId) { mid = acc + sweep / 2; break; }
    acc += sweep;
  }
  const target = (360 - mid) % 360;
  const current = ((wheelAngle % 360) + 360) % 360;
  const delta = (target - current + 360) % 360;
  wheelAngle += 360 * 4 + delta;
  disk.style.transform = 'rotate(' + wheelAngle + 'deg)';
}

function animateRoom(id, r) {
  if (id === 'coin') flipCoin(r);
  else if (id === 'dice') rollDice(r);
  else if (id === 'deck') drawCard(r);
  else if (id === 'wheel') spinWheel(r);
  roomFx(r);
}

function roomPlay() {
  if (!roomId || roomBusy) return;
  const id = roomId;
  doClick(id);
  const r = lastResults[id];
  if (!r) return;
  setRoomResult(r);
  animateRoom(id, r);
  roomBusy = true;
  const wait = id === 'wheel' ? 1500 : id === 'coin' ? 950 : id === 'dice' ? 700 : 540;
  setTimeout(() => { if (roomId === id) roomBusy = false; }, wait);
}

function cardFlash(id, rarity) {
  if (rarity === 'common') return;
  const card = document.querySelector('.machine[data-id="' + id + '"]');
  if (!card) return;
  const cls = 'flash-' + rarity;
  card.classList.remove('flash-rare', 'flash-epic', 'flash-legend', 'flash-bad');
  void card.offsetWidth;
  card.classList.add(cls);
  setTimeout(() => card.classList.remove(cls), 950);
}
