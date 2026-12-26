import React, { useEffect, useRef, useState } from 'react';
import * as api from '../api';
import { playClick, playSuccess, playToggle } from '../utils/sfx';

export type BiblicalHeroClass = 'Prophet' | 'Crusader' | 'Samaritan' | 'Berean' | 'Shepherd' | 'Pathfinder';
type LegacyHeroClass = 'Scholar' | 'Explorer' | 'Medic' | 'Guardian' | 'Priest';
export type AnyHeroClass = BiblicalHeroClass | LegacyHeroClass;
type Difficulty = 0.5 | 1 | 1.5 | 2;
type RpgSubTab = 'board' | 'missions' | 'market' | 'calling' | 'heatmap';

export function normalizeBiblicalClass(raw: string): BiblicalHeroClass {
  if (raw === 'Prophet' || raw === 'Crusader' || raw === 'Samaritan' || raw === 'Berean' || raw === 'Shepherd' || raw === 'Pathfinder') {
    return raw;
  }
  if (raw === 'Scholar') return 'Prophet';
  if (raw === 'Guardian') return 'Crusader';
  if (raw === 'Medic' || raw === 'Priest') return 'Samaritan';
  if (raw === 'Explorer') return 'Pathfinder';
  return 'Prophet';
}

export const BIBLICAL_CLASSES: {
  id: BiblicalHeroClass;
  title: string;
  rpgRole: string;
  archetype: string;
  primaryStat: 'INT' | 'STR' | 'CON' | 'PER';
  color: string;
  spritePath: string;
  lore: string;
}[] = [
  { id: 'Prophet', title: 'Prophet', rpgRole: 'CASTER · INT', archetype: 'Elijah & Daniel · Wisdom', primaryStat: 'INT', color: '#a78bfa', spritePath: '/resources/orion/classes/prophet.png', lore: 'Biblical Caster: channels high Spirit (MP) into double-XP prophetic scrolls and heavy elemental boss strikes.' },
  { id: 'Crusader', title: 'Crusader', rpgRole: 'TANK · STR', archetype: 'Joshua & Gideon · Valor', primaryStat: 'STR', color: '#facc15', spritePath: '/resources/orion/classes/crusader.png', lore: 'Biblical Tank: frontline watchman clad in the Armor of God (Eph 6); blocks streak damage and crushes boss armor.' },
  { id: 'Samaritan', title: 'Priest / Samaritan', rpgRole: 'HEALER · CON', archetype: 'Aaron, Luke & Good Samaritan · Mercy', primaryStat: 'CON', color: '#6FE0A4', spritePath: '/resources/orion/classes/samaritan.png', lore: 'Biblical Healer: restores lost HP, cleanses missed-daily penalties, and brews Balm of Gilead for steady endurance.' },
  { id: 'Berean', title: 'Berean Scribe', rpgRole: 'SCHOLAR · PER', archetype: 'Ezra & Bereans · Diligence', primaryStat: 'PER', color: '#38bdf8', spritePath: '/resources/orion/classes/berean.png', lore: 'Searches the Scriptures daily (Acts 17:11); multiplies Talent Gold (GP) and uncovers rare Sanctuary Eggs & Elixirs.' },
  { id: 'Shepherd', title: 'Shepherd', rpgRole: 'RANGER · STR', archetype: 'David · Stewardship', primaryStat: 'STR', color: '#fb923c', spritePath: '/resources/orion/classes/shepherd.png', lore: 'Fearless guardian of the flock; slings five smooth stones at giant obstacles and sings Psalms of calm restoration.' },
  { id: 'Pathfinder', title: 'Pathfinder', rpgRole: 'SCOUT · PER', archetype: 'Caleb · Wayfinder', primaryStat: 'PER', color: '#4ECDC4', spritePath: '/resources/orion/classes/pathfinder.png', lore: 'Wilderness scout who wholly follows the Lord; excels at outdoor expedition missions, knots, and trail treasures.' },
];

interface HabitItem { id: string; label: string; tag: string; plus: number; minus: number; score: number; diff: Difficulty }
interface DailyItem { id: string; label: string; done: boolean; streak: number; diff: Difficulty }
interface TodoItem { id: string; label: string; done: boolean; diff: Difficulty; subs: { id: string; text: string; done: boolean }[] }
interface CustomReward { id: string; label: string; costGp: number; note: string }

interface MarketCatalogItem {
  id: string;
  name: string;
  category: 'gear' | 'consumable' | 'camp';
  costGp: number;
  statBonus?: { stat: 'str' | 'int' | 'con' | 'per'; val: number };
  effect: string;
}

const GRAND_MARKET_ITEMS: MarketCatalogItem[] = [
  // Gear & Relics (Permanent Stat Upgrades)
  { id: 'mk_belt_truth', name: 'Belt of Truth (Eph 6:14)', category: 'gear', costGp: 35, statBonus: { stat: 'con', val: 1 }, effect: '+1 CON (+10 Max HP)' },
  { id: 'mk_breastplate', name: 'Breastplate of Righteousness', category: 'gear', costGp: 55, statBonus: { stat: 'con', val: 2 }, effect: '+2 CON (+20 Max HP)' },
  { id: 'mk_gospel_boots', name: 'Sandals of Peace Readiness', category: 'gear', costGp: 45, statBonus: { stat: 'per', val: 1 }, effect: '+1 PER (Higher Loot & Gold)' },
  { id: 'mk_shield_faith', name: 'Tempered Shield of Faith', category: 'gear', costGp: 65, statBonus: { stat: 'con', val: 2 }, effect: '+2 CON & Shield Charge' },
  { id: 'mk_helm_salv', name: 'Helmet of Salvation', category: 'gear', costGp: 70, statBonus: { stat: 'int', val: 2 }, effect: '+2 INT (+20 Max MP & XP%)' },
  { id: 'mk_sword_spirit', name: 'Sword of the Spirit', category: 'gear', costGp: 85, statBonus: { stat: 'str', val: 3 }, effect: '+3 STR (+9 Boss DMG/Task)' },
  { id: 'mk_david_sling', name: 'Shepherd’s Woven Sling', category: 'gear', costGp: 40, statBonus: { stat: 'str', val: 1 }, effect: '+1 STR (+3 Boss DMG/Task)' },
  { id: 'mk_berean_lamp', name: 'Brass Berean Oil Lamp', category: 'gear', costGp: 50, statBonus: { stat: 'per', val: 2 }, effect: '+2 PER (Rare Egg Discovery)' },
  { id: 'mk_ezra_quill', name: 'Ezra’s Reed Quill & Inkhorn', category: 'gear', costGp: 60, statBonus: { stat: 'int', val: 2 }, effect: '+2 INT (Faster MP Mastery)' },
  { id: 'mk_caleb_staff', name: 'Caleb’s Hebron Walking Staff', category: 'gear', costGp: 55, statBonus: { stat: 'str', val: 2 }, effect: '+2 STR (Expedition Power)' },
  { id: 'mk_gideon_horn', name: 'Gideon’s Shofar Trumpet', category: 'gear', costGp: 75, statBonus: { stat: 'int', val: 2 }, effect: '+2 INT & Instant +20 MP' },
  { id: 'mk_urim_pouch', name: 'High Priest’s Ephod Pouch', category: 'gear', costGp: 95, statBonus: { stat: 'con', val: 3 }, effect: '+3 CON (+30 Max HP)' },
  // Consumables & Stables Supplies
  { id: 'mk_healing_tonic', name: 'Balm of Gilead Tonic', category: 'consumable', costGp: 15, effect: 'Restores +35 HP immediately' },
  { id: 'mk_spirit_draught', name: 'Living Water Draught', category: 'consumable', costGp: 18, effect: 'Restores +25 Spirit (MP)' },
  { id: 'mk_manna_wafer', name: 'Golden Manna Grain (×2)', category: 'consumable', costGp: 20, effect: '+2 Pet Food for Raising Mounts' },
  { id: 'mk_mystery_egg', name: 'Sanctuary Mystery Egg', category: 'consumable', costGp: 25, effect: 'Adds 1 Rare Biblical Companion Egg' },
  { id: 'mk_royal_elixir', name: 'Sinai Starlight Elixir', category: 'consumable', costGp: 25, effect: 'Adds 1 Hatching Elixir to Stables' },
  { id: 'mk_aegis_scroll', name: 'Scroll of Double Wisdom', category: 'consumable', costGp: 30, effect: '2× XP on your next 3 tasks' },
  { id: 'mk_covenant_seal', name: 'Shield of Grace Scroll', category: 'consumable', costGp: 22, effect: 'Blocks next missed-daily penalty' },
  { id: 'mk_boss_bolt', name: 'Carmel Lightning Scroll', category: 'consumable', costGp: 35, effect: 'Deals 65 instant DMG to Active Boss' },
  // Pathfinder Camp & Sanctum Upgrades
  { id: 'mk_camp_tent', name: 'Cedar Ridge Expedition Tent', category: 'camp', costGp: 80, statBonus: { stat: 'con', val: 1 }, effect: 'Unlocks Camp Crest +1 CON' },
  { id: 'mk_camp_astrolabe', name: 'Brass Mariner Astrolabe', category: 'camp', costGp: 90, statBonus: { stat: 'per', val: 2 }, effect: 'Unlocks Navigator Crest +2 PER' },
  { id: 'mk_camp_harp', name: 'Ten-Stringed Bethlehem Harp', category: 'camp', costGp: 110, statBonus: { stat: 'int', val: 2 }, effect: 'Unlocks Psalmist Crest +2 INT' },
  { id: 'mk_camp_altar', name: 'Twelve-Stone Memorial Cairn', category: 'camp', costGp: 140, statBonus: { stat: 'str', val: 3 }, effect: 'Unlocks Jordan Memorial +3 STR' },
];

const QUEST_CHAPTERS = [
  { id: 'q1', title: 'Ch.1 · Fog of Sloth', hp: 100, rewardGp: 25, desc: 'Clear morning habits to lift the valley mist.', badge: 'Morning Watchman' },
  { id: 'q2', title: 'Ch.2 · Giant of Elah Valley', hp: 220, rewardGp: 45, desc: 'Five faithful daily stones topple towering procrastination.', badge: 'Champion of Elah' },
  { id: 'q3', title: 'Ch.3 · Walls of Jericho', hp: 320, rewardGp: 60, desc: 'Seven steady circuits of consistency bring down stubborn barriers.', badge: 'Jericho Trumpeter' },
  { id: 'q4', title: 'Ch.4 · Furnace of Babylon', hp: 420, rewardGp: 80, desc: 'Stand firm in temperance, study, and integrity under pressure.', badge: 'Refined Gold' },
  { id: 'q5', title: 'Ch.5 · Tempest of Galilee', hp: 520, rewardGp: 100, desc: 'Keep peace and prayer steady when schedules grow stormy.', badge: 'Galilean Mariner' },
  { id: 'q6', title: 'Ch.6 · Lions’ Den Watch', hp: 650, rewardGp: 125, desc: 'Unbroken devotion three times a day silences roaring distractions.', badge: 'Daniel’s Seal' },
  { id: 'q7', title: 'Ch.7 · Mount Carmel Trial', hp: 740, rewardGp: 140, desc: 'Repair the altar of daily discipline and call down focus.', badge: 'Carmel Torchbearer' },
  { id: 'q8', title: 'Ch.8 · Nehemiah’s Broken Wall', hp: 820, rewardGp: 155, desc: 'Build stone by stone for 52 days without losing heart.', badge: 'Wall Rebuilder' },
  { id: 'q9', title: 'Ch.9 · Wilderness of Sinai', hp: 900, rewardGp: 170, desc: 'Gather daily Manna early before the sun melts resolve.', badge: 'Sinai Wayfarer' },
  { id: 'q10', title: 'Ch.10 · Brook Cherith Solitude', hp: 980, rewardGp: 185, desc: 'Trust quiet preparation when nobody is watching.', badge: 'Cherith Steward' },
  { id: 'q11', title: 'Ch.11 · Midnight Prison of Philippi', hp: 1080, rewardGp: 200, desc: 'Sing hymns of gratitude even on difficult days.', badge: 'Philippian Singer' },
  { id: 'q12', title: 'Ch.12 · Crown of Patmos', hp: 1250, rewardGp: 240, desc: 'Overcomer’s marathon of faith, service, and wisdom.', badge: 'Overcomer of Patmos' },
];

const EXPEDITION_MISSIONS = [
  { id: 'em1', title: 'Berean Scripture Sprint', goal: 'Read 3 Bible chapters in Sanctuary & check 3 Dailies', rewardXp: 45, rewardGp: 30, badge: 'Berean Scroll' },
  { id: 'em2', title: 'Pathfinder Knot & Field Readiness', goal: 'Practice 2 knots in Academy Tiro & 1 outdoor walk', rewardXp: 50, rewardGp: 35, badge: 'Master Knotter' },
  { id: 'em3', title: 'Good Samaritan Household Service', goal: 'Complete 3 unprompted chores or acts of kindness', rewardXp: 55, rewardGp: 40, badge: 'Mercy Lantern' },
  { id: 'em4', title: 'Terra Cartographer Pilgrimage', goal: 'Finish 1 narrated 3D Biblical Story Trail in Terra Orbis', rewardXp: 45, rewardGp: 30, badge: 'Sinai Cartographer' },
  { id: 'em5', title: 'Caelum Night-Sky Watch', goal: 'Identify 3 constellations or planets in Caelum Dome', rewardXp: 50, rewardGp: 35, badge: 'Orion Stargazer' },
  { id: 'em6', title: 'Temperance & Early Rising', goal: 'Drink clean water & keep Morning Watch 5 days straight', rewardXp: 70, rewardGp: 55, badge: 'Daniel’s Pulse' },
];

const CLASS_SKILLS: Record<BiblicalHeroClass, { name: string; cost: number; desc: string; kind: 'xp2' | 'dmg' | 'drop' | 'heal' | 'cleanse' | 'shield' | 'gold' }[]> = {
  Prophet: [
    { name: 'Scroll of Prophecy', cost: 15, desc: '2× XP & GP on next 3 tasks', kind: 'xp2' },
    { name: 'Fire of Carmel', cost: 20, desc: '45 Quest Boss DMG', kind: 'dmg' },
    { name: 'Still Small Voice', cost: 22, desc: 'Restore +25 HP & guaranteed drop', kind: 'drop' },
  ],
  Crusader: [
    { name: 'Shield of Faith', cost: 15, desc: 'Blocks missed-Daily & negative DMG', kind: 'shield' },
    { name: 'Trumpet of Jericho', cost: 18, desc: '42 Quest Boss DMG', kind: 'dmg' },
    { name: 'Sword of the Spirit', cost: 26, desc: '65 Critical Boss DMG', kind: 'dmg' },
  ],
  Samaritan: [
    { name: 'Balm of Gilead', cost: 14, desc: 'Heal +35 HP immediately', kind: 'heal' },
    { name: 'Living Water', cost: 22, desc: 'Full HP restore + Shield active', kind: 'cleanse' },
    { name: 'Oil & Wine', cost: 18, desc: 'Heal +20 HP & +25 Boss DMG', kind: 'dmg' },
  ],
  Berean: [
    { name: 'Berean Lamp', cost: 15, desc: 'Guaranteed Rare Egg or Elixir drop', kind: 'drop' },
    { name: 'Talents Multiplied', cost: 18, desc: '+30 Gold Coins (GP) immediately', kind: 'gold' },
    { name: 'Ezra’s Chronicle', cost: 22, desc: '2× XP on next 3 tasks + 25 DMG', kind: 'xp2' },
  ],
  Shepherd: [
    { name: 'Five Smooth Stones', cost: 18, desc: '50 Boss DMG vs Giants', kind: 'dmg' },
    { name: 'Psalm 23 Calm', cost: 15, desc: 'Heal +30 HP', kind: 'heal' },
    { name: 'Green Pastures', cost: 20, desc: 'Shield streaks + Rare Drop', kind: 'drop' },
  ],
  Pathfinder: [
    { name: 'Polaris Bearing', cost: 15, desc: '35 Boss DMG & +15 GP', kind: 'gold' },
    { name: 'Trailblazer Cache', cost: 16, desc: 'Finds Sanctuary Egg or Elixir', kind: 'drop' },
    { name: 'Caleb’s Mountain', cost: 24, desc: '55 Boss DMG ("Give me this mountain!")', kind: 'dmg' },
  ],
};

const EGGS = ['Dove Egg', 'Lamb Egg', 'Lion Cub Egg', 'Eagle Egg', 'Ibex Egg', 'Owl Egg', 'Olive Foal Egg', 'Camel Egg'];
const POTIONS = ['Starlight Elixir', 'Golden Manna Elixir', 'Cedar Forest Elixir', 'Sapphire River Elixir', 'Sinai Ember Elixir'];

export const HabiticaRpgBoard: React.FC<{
  heroClass: AnyHeroClass;
  onSelectClass?: (c: BiblicalHeroClass) => void;
  xpBalance: number;
  heroHp: number;
  setHeroHp: React.Dispatch<React.SetStateAction<number>>;
  onEarnXp: (pts: number, reason: string) => void;
  cardCls: string;
  childrenHistory?: React.ReactNode;
}> = ({ heroClass: rawClass, onSelectClass, xpBalance, heroHp, setHeroHp, onEarnXp, cardCls, childrenHistory }) => {
  const activeClass = normalizeBiblicalClass(rawClass);
  const classMeta = BIBLICAL_CLASSES.find((c) => c.id === activeClass) || BIBLICAL_CLASSES[0];

  const [subTab, setSubTab] = useState<RpgSubTab>('board');
  const [marketFilter, setMarketFilter] = useState<'all' | 'gear' | 'consumable' | 'camp' | 'parent'>('all');
  const [mp, setMp] = useState(35);
  const [gold, setGold] = useState(55);
  const [tavernRest, setTavernRest] = useState(false);
  const [doubleXpCharges, setDoubleXpCharges] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  const [stats, setStats] = useState({ str: 2, int: 2, con: 2, per: 2 });
  const [questIdx, setQuestIdx] = useState(0);
  const [questHp, setQuestHp] = useState(QUEST_CHAPTERS[0].hp);
  const [ownedMarketIds, setOwnedMarketIds] = useState<string[]>([]);
  const [claimedMissions, setClaimedMissions] = useState<string[]>([]);
  const [stickers, setStickers] = useState<string[]>(['Covenant Initiate']);
  const [inventory, setInventory] = useState({
    eggs: ['Dove Egg', 'Lamb Egg'] as string[],
    potions: ['Starlight Elixir', 'Golden Manna Elixir'] as string[],
    food: 3,
    hatched: ['Starlight Dove'] as string[],
    mounts: ['Golden Olive Foal'] as string[],
    activePet: 'Starlight Dove',
    activeMount: 'Golden Olive Foal',
  });

  const [habits, setHabits] = useState<HabitItem[]>([
    { id: 'h1', label: 'Morning Watch / Scripture & Prayer', tag: 'Spirit', plus: 2, minus: 0, score: 3, diff: 1 },
    { id: 'h2', label: 'Drink Clean Water & Temperance', tag: 'Health', plus: 3, minus: 0, score: 3, diff: 1 },
    { id: 'h3', label: 'Outdoor Exercise / Knot & Trail Practice', tag: 'Field', plus: 1, minus: 0, score: 1, diff: 1.5 },
    { id: 'h4', label: 'Kindness / Household Encouragement', tag: 'Service', plus: 1, minus: 0, score: 2, diff: 1 },
  ]);
  const [newHabitText, setNewHabitText] = useState('');

  const [dailies, setDailies] = useState<DailyItem[]>([
    { id: 'd1', label: '15m Sanctuary Bible or EGW Reading', done: false, streak: 3, diff: 1 },
    { id: 'd2', label: 'Academy Flashcard or Honor Module', done: false, streak: 2, diff: 1.5 },
    { id: 'd3', label: 'Tidy Room & Family Chores', done: false, streak: 4, diff: 1 },
  ]);
  const [newDailyText, setNewDailyText] = useState('');

  const [todos, setTodos] = useState<TodoItem[]>([
    {
      id: 't1',
      label: 'Complete 1 Pathfinder Honor Course in Academy',
      done: false,
      diff: 1.5,
      subs: [
        { id: 's1', text: 'Read all 3 modules', done: true },
        { id: 's2', text: 'Pass Evaluation Quiz', done: false },
      ],
    },
    { id: 't2', label: 'Explore 1 Full 3D Story Trail in Terra', done: false, diff: 1, subs: [] },
  ]);
  const [newTodo, setNewTodo] = useState('');
  const [newSubText, setNewSubText] = useState<Record<string, string>>({});

  const [rewards, setRewards] = useState<CustomReward[]>([
    { id: 'r1', label: '30m Family Board / Trivia Game Night', costGp: 40, note: 'Redeem with Parent / Teacher' },
    { id: 'r2', label: 'Pick Special Sabbath / Weekend Meal', costGp: 75, note: 'Redeem with Parent' },
    { id: 'r3', label: 'Nature Hike or Stargazing Outing', costGp: 110, note: 'Family Expedition' },
    { id: 'r4', label: 'Choose Next Family Read-Aloud Book', costGp: 60, note: 'Redeem with Parent / Teacher' },
  ]);
  const [newRewardLabel, setNewRewardLabel] = useState('');
  const [newRewardCost, setNewRewardCost] = useState('50');

  const [dropLog, setDropLog] = useState<string | null>(null);
  const [failedSprites, setFailedSprites] = useState<Record<string, boolean>>({});
  const hydrated = useRef(false);

  const level = Math.max(1, Math.floor(xpBalance / 100) + 1);
  const gearBonus = ownedMarketIds.reduce(
    (acc, id) => {
      const it = GRAND_MARKET_ITEMS.find((m) => m.id === id);
      if (it?.statBonus) acc[it.statBonus.stat] += it.statBonus.val;
      return acc;
    },
    { str: 0, int: 0, con: 0, per: 0 }
  );
  const totalStats = {
    str: stats.str + gearBonus.str,
    int: stats.int + gearBonus.int,
    con: stats.con + gearBonus.con,
    per: stats.per + gearBonus.per,
  };
  const spentStatPts = stats.str + stats.int + stats.con + stats.per - 8;
  const freeStatPts = Math.max(0, level + 1 - Math.max(0, spentStatPts));
  const maxHp = 100 + (totalStats.con - 1) * 10;
  const maxMp = 50 + (totalStats.int - 1) * 10;
  const curQuest = QUEST_CHAPTERS[questIdx % QUEST_CHAPTERS.length];

  useEffect(() => {
    api.getAcademyPack('orion_habitica_state').then((res) => {
      const p = res?.pack || res;
      if (p && typeof p === 'object') {
        if (typeof p.mp === 'number') setMp(p.mp);
        if (typeof p.gold === 'number') setGold(p.gold);
        if (typeof p.tavernRest === 'boolean') setTavernRest(p.tavernRest);
        if (p.stats) setStats(p.stats);
        if (typeof p.questIdx === 'number') setQuestIdx(p.questIdx);
        if (typeof p.questHp === 'number') setQuestHp(p.questHp);
        if (Array.isArray(p.ownedMarketIds)) setOwnedMarketIds(p.ownedMarketIds);
        if (Array.isArray(p.claimedMissions)) setClaimedMissions(p.claimedMissions);
        if (Array.isArray(p.stickers) && p.stickers.length) setStickers(p.stickers);
        if (p.inventory) setInventory((prev) => ({ ...prev, ...p.inventory }));
        if (Array.isArray(p.habits) && p.habits.length) setHabits(p.habits.map((h: any) => ({ tag: 'Habit', ...h })));
        if (Array.isArray(p.dailies) && p.dailies.length) setDailies(p.dailies);
        if (Array.isArray(p.todos) && p.todos.length) setTodos(p.todos);
        if (Array.isArray(p.rewards) && p.rewards.length) setRewards(p.rewards);
      }
      hydrated.current = true;
    }).catch(() => { hydrated.current = true; });
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    const tid = window.setTimeout(() => {
      api.saveAcademyPack('orion_habitica_state', {
        mp, gold, tavernRest, stats, questIdx, questHp, ownedMarketIds, claimedMissions, stickers, inventory, habits, dailies, todos, rewards,
      }).catch(() => {});
    }, 650);
    return () => clearTimeout(tid);
  }, [mp, gold, tavernRest, stats, questIdx, questHp, ownedMarketIds, claimedMissions, stickers, inventory, habits, dailies, todos, rewards]);

  const dealQuestDmg = (dmg: number) => {
    const nextHp = questHp - dmg;
    if (nextHp <= 0) {
      playSuccess();
      setStickers((s) => (s.includes(curQuest.badge) ? s : [...s, curQuest.badge]));
      setGold((g) => g + curQuest.rewardGp);
      const nextIdx = (questIdx + 1) % QUEST_CHAPTERS.length;
      setQuestIdx(nextIdx);
      setQuestHp(QUEST_CHAPTERS[nextIdx].hp);
      setDropLog(`★ BOSS DEFEATED! Earned "${curQuest.badge}" & +${curQuest.rewardGp} GP!`);
    } else {
      setQuestHp(nextHp);
    }
  };

  const maybeDropLoot = (guaranteed = false) => {
    const perBonus = activeClass === 'Berean' || activeClass === 'Pathfinder' ? 0.14 : 0;
    const chance = Math.min(0.92, 0.35 + (totalStats.per - 1) * 0.06 + perBonus);
    if (!guaranteed && Math.random() > chance) return;
    const roll = Math.random();
    if (roll < 0.38) {
      const egg = EGGS[Math.floor(Math.random() * EGGS.length)];
      setInventory((inv) => ({ ...inv, eggs: [...inv.eggs, egg] }));
      setDropLog(`★ Sanctuary Drop: Found ${egg}!`);
    } else if (roll < 0.74) {
      const pot = POTIONS[Math.floor(Math.random() * POTIONS.length)];
      setInventory((inv) => ({ ...inv, potions: [...inv.potions, pot] }));
      setDropLog(`★ Sanctuary Drop: Found ${pot}!`);
    } else {
      setInventory((inv) => ({ ...inv, food: inv.food + 1 }));
      setDropLog('★ Sanctuary Drop: Found Manna Grain (+1 Pet Food)!');
    }
  };

  const rewardTask = (diff: Difficulty, reason: string) => {
    const classXpMult = activeClass === 'Prophet' ? 1.15 : 1;
    const mult = (doubleXpCharges > 0 ? 2 : 1) * diff * (1 + (totalStats.int - 1) * 0.05) * classXpMult;
    if (doubleXpCharges > 0) setDoubleXpCharges((c) => c - 1);
    const pts = Math.round(14 * mult);
    const gpEarned = Math.max(3, Math.round(6 * diff + (totalStats.per - 1) * 1.5));
    const strBonus = activeClass === 'Crusader' || activeClass === 'Shepherd' ? 6 : 0;
    const dmg = Math.round(12 * diff + (totalStats.str - 1) * 3 + strBonus);
    onEarnXp(pts, reason);
    setGold((g) => g + gpEarned);
    setMp((m) => Math.min(maxMp, m + 6));
    dealQuestDmg(dmg);
    maybeDropLoot();
  };

  const buyMarketItem = (item: MarketCatalogItem) => {
    if (gold < item.costGp) return;
    const isPermanent = item.category === 'gear' || item.category === 'camp';
    if (isPermanent && ownedMarketIds.includes(item.id)) return;
    playSuccess();
    setGold((g) => g - item.costGp);
    if (isPermanent) {
      setOwnedMarketIds((p) => [...p, item.id]);
      if (item.id === 'mk_shield_faith') setShieldActive(true);
      if (item.id === 'mk_gideon_horn') setMp((m) => Math.min(maxMp + 20, m + 20));
      setStickers((s) => (s.includes(item.name) ? s : [...s, item.name]));
      setDropLog(`★ Equipped ${item.name} (${item.effect})`);
      return;
    }
    if (item.id === 'mk_healing_tonic') setHeroHp((h) => Math.min(maxHp, h + 35));
    else if (item.id === 'mk_spirit_draught') setMp((m) => Math.min(maxMp, m + 25));
    else if (item.id === 'mk_manna_wafer') setInventory((inv) => ({ ...inv, food: inv.food + 2 }));
    else if (item.id === 'mk_mystery_egg') {
      const egg = EGGS[Math.floor(Math.random() * EGGS.length)];
      setInventory((inv) => ({ ...inv, eggs: [...inv.eggs, egg] }));
    } else if (item.id === 'mk_royal_elixir') {
      const pot = POTIONS[Math.floor(Math.random() * POTIONS.length)];
      setInventory((inv) => ({ ...inv, potions: [...inv.potions, pot] }));
    } else if (item.id === 'mk_aegis_scroll') setDoubleXpCharges((c) => c + 3);
    else if (item.id === 'mk_covenant_seal') setShieldActive(true);
    else if (item.id === 'mk_boss_bolt') dealQuestDmg(65);
    setDropLog(`★ Purchased ${item.name}: ${item.effect}`);
  };

  const tempBorder = (score: number) =>
    score >= 4 ? 'border-[#F0CC66]' : score >= 2 ? 'border-[#38bdf8]' : score <= -2 ? 'border-rose-400' : 'border-current/20';
  const diffLabel = (d: Difficulty) => (d === 0.5 ? 'TRV' : d === 1 ? 'ESY' : d === 1.5 ? 'MED' : 'HRD');
  const nextDiff = (d: Difficulty): Difficulty => (d === 0.5 ? 1 : d === 1 ? 1.5 : d === 1.5 ? 2 : 0.5);

  return (
    <div className="space-y-3 font-mono text-xs pb-6">
      {/* Compact Hero Status Bar + Sub-Navigation Pills (Minimised Design) */}
      <div className={`border p-3.5 space-y-3 ${cardCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 border-2 flex items-center justify-center shrink-0 overflow-hidden bg-black/30"
              style={{ borderColor: classMeta.color }}
              title={`${classMeta.title} (${classMeta.rpgRole})`}
            >
              {!failedSprites[classMeta.id] ? (
                <img
                  src={classMeta.spritePath}
                  alt={classMeta.title}
                  className="w-full h-full object-cover"
                  onError={() => setFailedSprites((p) => ({ ...p, [classMeta.id]: true }))}
                />
              ) : (
                <span className="font-black text-sm" style={{ color: classMeta.color }}>
                  {classMeta.title.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-sm" style={{ color: classMeta.color }}>
                  LV.{level} {classMeta.title.toUpperCase()}
                </span>
                <span className="px-1.5 py-0.5 border border-current/25 text-[9.5px] opacity-85">{classMeta.rpgRole}</span>
                {shieldActive && <span className="px-1.5 py-0.5 border border-[#4ECDC4] text-[#4ECDC4] text-[9px] font-bold">SHIELD</span>}
                {doubleXpCharges > 0 && <span className="px-1.5 py-0.5 border border-[#a78bfa] text-[#a78bfa] text-[9px] font-bold">2×XP ({doubleXpCharges})</span>}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] pt-0.5">
                <span className="text-rose-400 font-bold">♥ {heroHp}/{maxHp} HP</span>
                <span className="text-[#38bdf8] font-bold">⚡ {mp}/{maxMp} MP</span>
                <span className="text-[#F0CC66] font-bold">◈ {gold} GP</span>
                <span className="opacity-75 hidden sm:inline">Companion: {inventory.activePet}</span>
              </div>
            </div>
          </div>

          {/* Clean 5-View Switcher so the screen stays spacious & uncrowded */}
          <div className="flex flex-wrap items-center gap-1 text-[10px]">
            {([
              ['board', '01 · DAILY BOARD'],
              ['missions', `02 · MISSIONS (${QUEST_CHAPTERS.length + EXPEDITION_MISSIONS.length})`],
              ['market', `03 · MARKET (${GRAND_MARKET_ITEMS.length + rewards.length})`],
              ['calling', '04 · HERO & STABLES'],
              ['heatmap', '05 · 28D STREAKS'],
            ] as const).map(([id, lbl]) => (
              <button
                key={id}
                onClick={() => { playClick(); setSubTab(id); }}
                className={`px-2.5 py-1.5 border uppercase font-bold transition-colors ${
                  subTab === id
                    ? 'border-[#F0CC66] bg-[#F0CC66] text-[#141218]'
                    : 'border-current/25 opacity-80 hover:opacity-100'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Slim Active Boss Progress Bar */}
        <div className="pt-2 border-t border-current/15 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
          <span className="font-bold text-[#4ECDC4] truncate">
            ⚔ {curQuest.title} <span className="font-normal opacity-75 hidden md:inline">— {curQuest.desc}</span>
          </span>
          <div className="flex items-center gap-2.5">
            <div className="w-36 sm:w-48 h-2 bg-black/35 overflow-hidden border border-current/20">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-[#F0CC66] transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, (questHp / curQuest.hp) * 100))}%` }}
              />
            </div>
            <span className="text-rose-400 font-bold">{questHp}/{curQuest.hp} HP</span>
          </div>
        </div>
      </div>

      {dropLog && (
        <div className="px-3 py-1.5 border border-[#4ECDC4] bg-[#4ECDC4]/10 text-[#4ECDC4] flex justify-between items-center text-[11px]">
          <span>{dropLog}</span>
          <button onClick={() => setDropLog(null)} className="px-1">✕</button>
        </div>
      )}

      {/* =====================================================================
          VIEW 01 · CLEAN 3-COLUMN DAILY BOARD (HABITS | DAILIES | TO-DOS)
         ===================================================================== */}
      {subTab === 'board' && (
        <div className="space-y-3">
          {/* Quick Class Spells Strip */}
          <div className={`border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] ${cardCls}`}>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-[#38bdf8] uppercase mr-1">{classMeta.title} Skills:</span>
              {CLASS_SKILLS[activeClass].map((sk) => (
                <button
                  key={sk.name}
                  disabled={mp < sk.cost}
                  title={sk.desc}
                  onClick={() => {
                    setMp((m) => m - sk.cost);
                    playSuccess();
                    if (sk.kind === 'xp2') { setDoubleXpCharges(3); dealQuestDmg(15); }
                    else if (sk.kind === 'dmg') dealQuestDmg(sk.cost >= 24 ? 65 : 45);
                    else if (sk.kind === 'drop') { setHeroHp((h) => Math.min(maxHp, h + 20)); maybeDropLoot(true); }
                    else if (sk.kind === 'heal') setHeroHp((h) => Math.min(maxHp, h + 35));
                    else if (sk.kind === 'cleanse') { setHeroHp(maxHp); setShieldActive(true); }
                    else if (sk.kind === 'shield') setShieldActive(true);
                    else if (sk.kind === 'gold') { setGold((g) => g + 30); dealQuestDmg(25); }
                    setDropLog(`⚡ ${sk.name}: ${sk.desc}`);
                  }}
                  className="px-2.5 py-1 border border-[#38bdf8]/60 hover:bg-[#38bdf8]/15 text-[#38bdf8] disabled:opacity-35"
                >
                  {sk.name} ({sk.cost}MP)
                </button>
              ))}
            </div>
            <button
              onClick={() => { playToggle(); setTavernRest((r) => !r); }}
              className={`px-2.5 py-1 border uppercase ${tavernRest ? 'border-[#6FE0A4] bg-[#6FE0A4]/20 text-[#6FE0A4] font-bold' : 'border-current/25 opacity-75'}`}
              title="Rest in Sanctuary Inn while traveling/sick so missed Dailies deal 0 HP damage"
            >
              {tavernRest ? 'INN: RESTING' : 'SANCTUARY INN'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
            {/* COL 1: HABITS */}
            <div className={`border p-3.5 space-y-2.5 ${cardCls}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F0CC66] uppercase">Habits (+ / −)</span>
                <span className="text-[10px] opacity-60">{habits.length} active</span>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newHabitText}
                  onChange={(e) => setNewHabitText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newHabitText.trim()) {
                      setHabits((p) => [...p, { id: `hb-${Date.now()}`, label: newHabitText.trim(), tag: 'Custom', plus: 0, minus: 0, score: 0, diff: 1 }]);
                      setNewHabitText('');
                    }
                  }}
                  placeholder="New positive habit…"
                  className="flex-1 px-2.5 py-1.5 border border-current/25 bg-transparent text-[11px]"
                />
                <button
                  onClick={() => {
                    if (!newHabitText.trim()) return;
                    setHabits((p) => [...p, { id: `hb-${Date.now()}`, label: newHabitText.trim(), tag: 'Custom', plus: 0, minus: 0, score: 0, diff: 1 }]);
                    setNewHabitText('');
                  }}
                  className="px-3 border border-[#F0CC66] text-[#F0CC66] font-bold"
                >
                  +
                </button>
              </div>
              <div className="space-y-2">
                {habits.map((h) => (
                  <div key={h.id} className={`flex items-center justify-between gap-2 border p-2.5 ${tempBorder(h.score)}`}>
                    <button
                      onClick={() => setHabits((p) => p.map((x) => (x.id === h.id ? { ...x, diff: nextDiff(x.diff) } : x)))}
                      className="px-1.5 py-0.5 border border-current/25 text-[9px] shrink-0 opacity-75 hover:opacity-100"
                      title="Cycle difficulty"
                    >
                      {diffLabel(h.diff)}
                    </button>
                    <span className="text-[11px] leading-snug flex-1">{h.label}</span>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setHabits((p) => p.map((x) => (x.id === h.id ? { ...x, plus: x.plus + 1, score: x.score + 1 } : x)));
                          rewardTask(h.diff, h.label);
                        }}
                        className="px-2 py-0.5 border border-[#6FE0A4] text-[#6FE0A4] font-bold hover:bg-[#6FE0A4]/15"
                      >
                        +{h.plus}
                      </button>
                      <button
                        onClick={() => {
                          setHabits((p) => p.map((x) => (x.id === h.id ? { ...x, minus: x.minus + 1, score: x.score - 1 } : x)));
                          if (shieldActive) {
                            setShieldActive(false);
                            setDropLog('Shield of Faith blocked negative habit damage!');
                          } else {
                            setHeroHp((hp) => Math.max(0, hp - Math.round(8 * h.diff)));
                          }
                        }}
                        className="px-1.5 py-0.5 border border-rose-400/60 text-rose-300 opacity-80 hover:opacity-100"
                      >
                        −{h.minus}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* COL 2: DAILIES */}
            <div className={`border p-3.5 space-y-2.5 ${cardCls}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#4ECDC4] uppercase">Dailies (Streaks)</span>
                <button
                  onClick={() => {
                    if (!tavernRest && !shieldActive) {
                      const missed = dailies.filter((d) => !d.done).length;
                      if (missed > 0) setHeroHp((hp) => Math.max(0, hp - missed * 8));
                    }
                    setShieldActive(false);
                    setDailies((p) => p.map((d) => ({ ...d, streak: d.done ? d.streak : 0, done: false })));
                    setDropLog('New day started — fresh Daily checklist ready!');
                  }}
                  className="px-2 py-0.5 border border-current/25 text-[9.5px] uppercase hover:border-[#4ECDC4]"
                >
                  NEW DAY ↻
                </button>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newDailyText}
                  onChange={(e) => setNewDailyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newDailyText.trim()) {
                      setDailies((p) => [...p, { id: `dl-${Date.now()}`, label: newDailyText.trim(), done: false, streak: 0, diff: 1 }]);
                      setNewDailyText('');
                    }
                  }}
                  placeholder="New daily commitment…"
                  className="flex-1 px-2.5 py-1.5 border border-current/25 bg-transparent text-[11px]"
                />
                <button
                  onClick={() => {
                    if (!newDailyText.trim()) return;
                    setDailies((p) => [...p, { id: `dl-${Date.now()}`, label: newDailyText.trim(), done: false, streak: 0, diff: 1 }]);
                    setNewDailyText('');
                  }}
                  className="px-3 border border-[#4ECDC4] text-[#4ECDC4] font-bold"
                >
                  +
                </button>
              </div>
              <div className="space-y-2">
                {dailies.map((d) => (
                  <div key={d.id} className={`flex items-center justify-between gap-2 border p-2.5 text-[11px] ${tempBorder(d.streak)}`}>
                    <label className="flex items-center gap-2 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={d.done}
                        onChange={() => {
                          if (!d.done) rewardTask(d.diff, d.label);
                          setDailies((p) => p.map((x) => (x.id === d.id ? { ...x, done: !x.done, streak: !x.done ? x.streak + 1 : Math.max(0, x.streak - 1) } : x)));
                        }}
                      />
                      <span className={d.done ? 'line-through opacity-50' : ''}>{d.label}</span>
                    </label>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-[#F0CC66] font-bold">{d.streak}d</span>
                      <button
                        onClick={() => setDailies((p) => p.map((x) => (x.id === d.id ? { ...x, diff: nextDiff(x.diff) } : x)))}
                        className="px-1.5 py-0.5 border border-current/25 text-[9px] opacity-75"
                      >
                        {diffLabel(d.diff)}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* COL 3: TO-DOS */}
            <div className={`border p-3.5 space-y-2.5 ${cardCls}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#c084fc] uppercase">To-Do Goals</span>
                {todos.some((t) => t.done) && (
                  <button
                    onClick={() => setTodos((p) => p.filter((t) => !t.done))}
                    className="px-2 py-0.5 border border-current/25 text-[9.5px] uppercase"
                  >
                    CLEAR DONE
                  </button>
                )}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newTodo.trim()) {
                      setTodos((p) => [...p, { id: `td-${Date.now()}`, label: newTodo.trim(), done: false, diff: 1, subs: [] }]);
                      setNewTodo('');
                    }
                  }}
                  placeholder="New study or project goal…"
                  className="flex-1 px-2.5 py-1.5 border border-current/25 bg-transparent text-[11px]"
                />
                <button
                  onClick={() => {
                    if (!newTodo.trim()) return;
                    setTodos((p) => [...p, { id: `td-${Date.now()}`, label: newTodo.trim(), done: false, diff: 1, subs: [] }]);
                    setNewTodo('');
                  }}
                  className="px-3 border border-[#c084fc] text-[#c084fc] font-bold"
                >
                  +
                </button>
              </div>
              <div className="space-y-2">
                {todos.map((t) => (
                  <div key={t.id} className="border border-current/20 p-2.5 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={t.done}
                          onChange={() => {
                            if (!t.done) rewardTask(t.diff, t.label);
                            setTodos((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
                          }}
                        />
                        <span className={t.done ? 'line-through opacity-50' : ''}>{t.label}</span>
                      </label>
                      <button
                        onClick={() => setTodos((p) => p.map((x) => (x.id === t.id ? { ...x, diff: nextDiff(x.diff) } : x)))}
                        className="px-1.5 py-0.5 border border-current/25 text-[9px] opacity-75"
                      >
                        {diffLabel(t.diff)}
                      </button>
                    </div>
                    {t.subs.length > 0 && (
                      <div className="pl-5 space-y-1 text-[10px] opacity-85">
                        {t.subs.map((sb) => (
                          <label key={sb.id} className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={sb.done}
                              onChange={() => {
                                if (!sb.done) { onEarnXp(5, sb.text); setGold((g) => g + 2); }
                                setTodos((p) => p.map((x) => (x.id === t.id ? { ...x, subs: x.subs.map((s) => (s.id === sb.id ? { ...s, done: !s.done } : s)) } : x)));
                              }}
                            />
                            <span className={sb.done ? 'line-through opacity-50' : ''}>{sb.text}</span>
                          </label>
                        ))}
                      </div>
                    )}
                    <div className="pl-5 flex gap-1">
                      <input
                        value={newSubText[t.id] || ''}
                        onChange={(e) => setNewSubText((p) => ({ ...p, [t.id]: e.target.value }))}
                        placeholder="+ sub-step"
                        className="flex-1 px-2 py-0.5 border border-current/15 bg-transparent text-[10px]"
                      />
                      <button
                        onClick={() => {
                          const txt = (newSubText[t.id] || '').trim();
                          if (!txt) return;
                          setTodos((p) => p.map((x) => (x.id === t.id ? { ...x, subs: [...x.subs, { id: `sb-${Date.now()}`, text: txt, done: false }] } : x)));
                          setNewSubText((p) => ({ ...p, [t.id]: '' }));
                        }}
                        className="px-2 border border-current/25 text-[10px]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 02 · BOSS CAMPAIGN (12 CHAPTERS) & EXPEDITION MISSIONS
         ===================================================================== */}
      {subTab === 'missions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`lg:col-span-7 border p-4 space-y-3 ${cardCls}`}>
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#F0CC66] uppercase">12-Chapter Biblical Overcomer Campaign</span>
              <span className="text-[10px] opacity-70">Select any unlocked or replayable boss</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUEST_CHAPTERS.map((q, idx) => {
                const isCur = idx === questIdx;
                const cleared = stickers.includes(q.badge);
                return (
                  <div
                    key={q.id}
                    className={`p-3 border space-y-1.5 ${isCur ? 'border-[#4ECDC4] bg-[#4ECDC4]/10' : cleared ? 'border-[#F0CC66]/50' : 'border-current/20'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs">{q.title}</span>
                      <span className="text-[10px] text-[#F0CC66] font-bold">+{q.rewardGp} GP</span>
                    </div>
                    <p className="text-[10.5px] font-sans opacity-80 leading-snug">{q.desc}</p>
                    <div className="flex items-center justify-between pt-1 text-[10px]">
                      <span className="opacity-70">{q.hp} HP · {cleared ? `★ ${q.badge}` : q.badge}</span>
                      {!isCur && (
                        <button
                          onClick={() => {
                            playClick();
                            setQuestIdx(idx);
                            setQuestHp(q.hp);
                            setDropLog(`⚔ Embarked on ${q.title}`);
                          }}
                          className="px-2 py-0.5 border border-current/35 hover:border-[#4ECDC4] uppercase font-bold"
                        >
                          EMBARK
                        </button>
                      )}
                      {isCur && <span className="text-[#4ECDC4] font-bold">ACTIVE ●</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`lg:col-span-5 border p-4 space-y-3 ${cardCls}`}>
            <div className="font-bold text-[#4ECDC4] uppercase">Cross-Suite Expedition Missions</div>
            <p className="text-[11px] font-sans opacity-80">Complete real learning &amp; service milestones across Mazzaroth and claim your expedition seal.</p>
            <div className="space-y-2.5">
              {EXPEDITION_MISSIONS.map((em) => {
                const done = claimedMissions.includes(em.id);
                return (
                  <div key={em.id} className="p-3 border border-current/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">{em.title}</span>
                      <span className="text-[10px] text-[#6FE0A4] font-bold">+{em.rewardXp} XP · +{em.rewardGp} GP</span>
                    </div>
                    <p className="text-[10.5px] font-sans opacity-80">{em.goal}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-[#F0CC66]">Seal: {em.badge}</span>
                      <button
                        disabled={done}
                        onClick={() => {
                          playSuccess();
                          setClaimedMissions((p) => [...p, em.id]);
                          setGold((g) => g + em.rewardGp);
                          setStickers((s) => (s.includes(em.badge) ? s : [...s, em.badge]));
                          onEarnXp(em.rewardXp, em.title);
                          setDropLog(`★ Mission Complete: ${em.title} (+${em.rewardGp} GP)!`);
                        }}
                        className="px-2.5 py-1 border border-[#6FE0A4] text-[#6FE0A4] disabled:opacity-40 text-[10px] font-bold uppercase"
                      >
                        {done ? '★ CLAIMED' : 'COMPLETE MISSION'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 03 · GRAND MARKET (24 GEAR/SCROLLS/CAMP ITEMS + PARENT REWARDS)
         ===================================================================== */}
      {subTab === 'market' && (
        <div className="space-y-3">
          <div className={`border p-3 flex flex-wrap items-center justify-between gap-2 ${cardCls}`}>
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              {([
                ['all', 'ALL STORE ITEMS'],
                ['gear', 'ARMOR OF GOD & RELICS (12)'],
                ['consumable', 'TONICS & SCROLLS (8)'],
                ['camp', 'SANCTUM & CAMP (4)'],
                ['parent', `FAMILY / TEACHER REWARDS (${rewards.length})`],
              ] as const).map(([fid, flbl]) => (
                <button
                  key={fid}
                  onClick={() => setMarketFilter(fid)}
                  className={`px-2.5 py-1 border uppercase font-bold ${
                    marketFilter === fid ? 'border-[#6FE0A4] bg-[#6FE0A4] text-[#141218]' : 'border-current/25 opacity-80'
                  }`}
                >
                  {flbl}
                </button>
              ))}
            </div>
            <span className="font-bold text-sm text-[#F0CC66]">PURSE: ◈ {gold} GP</span>
          </div>

          {marketFilter !== 'parent' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {GRAND_MARKET_ITEMS.filter((it) => marketFilter === 'all' || it.category === marketFilter).map((it) => {
                const isPerm = it.category === 'gear' || it.category === 'camp';
                const owned = isPerm && ownedMarketIds.includes(it.id);
                return (
                  <div key={it.id} className={`border p-3.5 flex flex-col justify-between gap-2.5 ${cardCls}`}>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[9.5px] uppercase opacity-70">
                        <span>{it.category}</span>
                        <span>{owned ? 'OWNED ✓' : `${it.costGp} GP`}</span>
                      </div>
                      <div className="font-bold text-xs">{it.name}</div>
                      <div className="text-[10.5px] text-[#4ECDC4] font-sans">{it.effect}</div>
                    </div>
                    <button
                      disabled={owned || gold < it.costGp}
                      onClick={() => buyMarketItem(it)}
                      className={`w-full py-1.5 border text-[10px] font-bold uppercase transition-colors ${
                        owned
                          ? 'border-[#6FE0A4]/50 text-[#6FE0A4] opacity-75'
                          : 'border-[#F0CC66] text-[#F0CC66] hover:bg-[#F0CC66] hover:text-[#141218] disabled:opacity-35'
                      }`}
                    >
                      {owned ? 'EQUIPPED' : `BUY · ${it.costGp} GP`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {(marketFilter === 'all' || marketFilter === 'parent') && (
            <div className={`border p-4 space-y-3 ${cardCls}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#F0CC66] uppercase">Parent &amp; Teacher Real-Life Reward Coupons</div>
                  <div className="text-[10.5px] font-sans opacity-75">Kids earn Gold through study &amp; chores, then redeem coupons to show parents or club directors.</div>
                </div>
                <div className="flex gap-1.5">
                  <input
                    value={newRewardLabel}
                    onChange={(e) => setNewRewardLabel(e.target.value)}
                    placeholder="Add family reward…"
                    className="px-2.5 py-1 border border-current/25 bg-transparent text-[11px]"
                  />
                  <input
                    value={newRewardCost}
                    onChange={(e) => setNewRewardCost(e.target.value)}
                    className="w-14 px-2 py-1 border border-current/25 bg-transparent text-[11px] text-center"
                  />
                  <button
                    onClick={() => {
                      if (!newRewardLabel.trim()) return;
                      const c = Math.max(5, parseInt(newRewardCost, 10) || 40);
                      setRewards((p) => [...p, { id: `rw-${Date.now()}`, label: newRewardLabel.trim(), costGp: c, note: 'Parent / Teacher Coupon' }]);
                      setNewRewardLabel('');
                    }}
                    className="px-3 py-1 border border-[#6FE0A4] text-[#6FE0A4] font-bold"
                  >
                    + ADD
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {rewards.map((rw) => (
                  <div key={rw.id} className="border border-current/20 p-3 flex flex-col justify-between gap-2">
                    <div>
                      <div className="font-bold text-xs">{rw.label}</div>
                      <div className="text-[10px] opacity-65">{rw.note}</div>
                    </div>
                    <button
                      disabled={gold < rw.costGp}
                      onClick={() => {
                        setGold((g) => g - rw.costGp);
                        playSuccess();
                        setStickers((s) => [...s, `Redeemed: ${rw.label}`]);
                        setDropLog(`★ Redeemed "${rw.label}" — saved to Badge Wall for parent/teacher review!`);
                      }}
                      className="w-full py-1 border border-[#F0CC66] text-[#F0CC66] disabled:opacity-35 text-[10px] font-bold"
                    >
                      REDEEM · {rw.costGp} GP
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          VIEW 04 · BIBLICAL CALLING (6 CLASSES), ATTRIBUTES, STABLES & BADGES
         ===================================================================== */}
      {subTab === 'calling' && (
        <div className="space-y-4">
          <div className={`border p-4 space-y-3 ${cardCls}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#a78bfa] uppercase">Biblical Calling · 6 Hero Archetypes</span>
              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                <span className="text-[#F0CC66] font-bold mr-1">Attributes ({freeStatPts} Free Pts):</span>
                {(['str', 'int', 'con', 'per'] as const).map((k) => (
                  <button
                    key={k}
                    disabled={freeStatPts <= 0}
                    onClick={() => { setStats((s) => ({ ...s, [k]: s[k] + 1 })); playClick(); }}
                    className="px-2 py-0.5 border border-current/30 hover:border-[#F0CC66] disabled:opacity-65 uppercase"
                  >
                    {k}: {totalStats[k]}{gearBonus[k] > 0 ? ` (+${gearBonus[k]})` : ''}{freeStatPts > 0 ? ' +' : ''}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {BIBLICAL_CLASSES.map((bc) => {
                const picked = bc.id === activeClass;
                return (
                  <button
                    key={bc.id}
                    onClick={() => {
                      playSuccess();
                      onSelectClass?.(bc.id);
                      setDropLog(`★ Swore calling as ${bc.title} (${bc.rpgRole})`);
                    }}
                    className={`text-left p-3 border transition-all space-y-1.5 ${picked ? 'border-[#F0CC66] bg-[#F0CC66]/10' : 'border-current/20 hover:border-current/50'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs" style={{ color: bc.color }}>{bc.title}</span>
                      <span className="text-[9.5px] px-1.5 py-0.5 border border-current/25 font-bold">{bc.rpgRole}</span>
                    </div>
                    <div className="text-[10px] opacity-75">{bc.archetype}</div>
                    <p className="text-[11px] leading-snug opacity-90 font-sans">{bc.lore}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className={`border p-4 space-y-3 ${cardCls}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#6FE0A4] uppercase">Sanctuary Stables</span>
                <span className="text-[10px] opacity-75">{inventory.eggs.length} Eggs · {inventory.potions.length} Elixirs · {inventory.food} Grain</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={inventory.eggs.length === 0 || inventory.potions.length === 0}
                  onClick={() => {
                    const egg = inventory.eggs[0].replace(' Egg', '');
                    const pot = inventory.potions[0].replace(' Elixir', '').replace(' Potion', '');
                    const petName = `${pot} ${egg}`;
                    setInventory((inv) => ({
                      ...inv,
                      eggs: inv.eggs.slice(1),
                      potions: inv.potions.slice(1),
                      hatched: [...inv.hatched, petName],
                      activePet: petName,
                    }));
                    setDropLog(`★ Hatched Sanctuary Companion: ${petName}!`);
                    playSuccess();
                  }}
                  className="px-3 py-1.5 border border-[#6FE0A4] text-[#6FE0A4] disabled:opacity-35 text-[10px] uppercase font-bold"
                >
                  HATCH COMPANION
                </button>
                <button
                  disabled={inventory.food <= 0 || inventory.hatched.length === 0}
                  onClick={() => {
                    const pet = inventory.hatched[0];
                    const mountName = `${pet} Steed`;
                    setInventory((inv) => ({
                      ...inv,
                      food: inv.food - 1,
                      hatched: inv.hatched.slice(1),
                      mounts: [...inv.mounts, mountName],
                      activeMount: mountName,
                    }));
                    setDropLog(`★ Raised Noble Mount: ${mountName}!`);
                    playSuccess();
                  }}
                  className="px-3 py-1.5 border border-[#F0CC66] text-[#F0CC66] disabled:opacity-35 text-[10px] uppercase font-bold"
                >
                  RAISE MOUNT
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {inventory.hatched.map((pet, i) => (
                  <button
                    key={`pet-${i}`}
                    onClick={() => { setInventory((inv) => ({ ...inv, activePet: pet })); playClick(); }}
                    className={`px-2.5 py-1 border text-[10.5px] font-bold ${inventory.activePet === pet ? 'border-[#6FE0A4] bg-[#6FE0A4]/20 text-[#6FE0A4]' : 'border-current/25'}`}
                  >
                    Companion: {pet}
                  </button>
                ))}
                {inventory.mounts.map((mt, i) => (
                  <button
                    key={`mt-${i}`}
                    onClick={() => { setInventory((inv) => ({ ...inv, activeMount: mt })); playClick(); }}
                    className={`px-2.5 py-1 border text-[10.5px] font-bold ${inventory.activeMount === mt ? 'border-[#fb923c] bg-[#fb923c]/20 text-[#fb923c]' : 'border-current/25'}`}
                  >
                    Mount: {mt}
                  </button>
                ))}
              </div>
            </div>

            <div className={`border p-4 space-y-2.5 ${cardCls}`}>
              <div className="font-bold text-[#F0CC66] uppercase">Parent / Teacher Verification Sticker Wall ({stickers.length})</div>
              <p className="text-[10.5px] font-sans opacity-75">Every boss victory, mission seal, and redeemed reward is recorded here for parents or teachers to verify.</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {stickers.map((st, i) => (
                  <span key={i} className="px-2.5 py-1 border border-[#F0CC66]/70 bg-[#F0CC66]/10 text-[#F0CC66] text-[10.5px] font-bold">
                    ★ {st}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 05 · 28-DAY CONSISTENCY HEATMAP & STEP GOALS
         ===================================================================== */}
      {subTab === 'heatmap' && childrenHistory}
    </div>
  );
};
