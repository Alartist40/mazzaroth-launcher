import React, { useState } from 'react';
import { ArchitecturalCrosshairs } from './ArchitecturalFrame';
import { playClick, playSuccess, playToggle } from '../utils/sfx';

type Subject = 'bible' | 'egw' | 'jym' | 'botany' | 'astronomy';

interface Props {
  isCream: boolean;
  onReward: (subject: Subject, xp: number, label: string, unlockCard?: boolean) => void;
}

interface SpotDiffPoint {
  id: string;
  x: number;
  y: number;
  r: number;
  clue: string;
}

interface SpotScene {
  id: string;
  title: string;
  scriptureRef: string;
  subject: Subject;
  diffs: SpotDiffPoint[];
  renderPanel: (isModified: boolean) => React.ReactNode;
}

const SPOT_SCENES: SpotScene[] = [
  {
    id: 'noah',
    title: 'Noah’s Ark & Covenant Rainbow',
    scriptureRef: 'Genesis 8:11 · 9:13',
    subject: 'bible',
    diffs: [
      { id: 'd1', x: 76, y: 42, r: 22, clue: 'Sun / Golden Halo position' },
      { id: 'd2', x: 185, y: 68, r: 22, clue: 'Olive branch in the Dove’s beak' },
      { id: 'd3', x: 250, y: 124, r: 22, clue: 'Upper Ark roof window' },
      { id: 'd4', x: 125, y: 150, r: 22, clue: 'Third hull porthole' },
      { id: 'd5', x: 335, y: 196, r: 24, clue: 'Ararat olive sapling on the peak' },
    ],
    renderPanel: (mod) => (
      <>
        <rect width="400" height="240" fill="#182a42" />
        {/* Covenant Rainbow */}
        <path d="M 30 190 A 175 155 0 0 1 370 190" stroke="#ef4444" strokeWidth="6" fill="none" opacity="0.7" />
        <path d="M 38 190 A 167 147 0 0 1 362 190" stroke="#f59e0b" strokeWidth="6" fill="none" opacity="0.7" />
        <path d="M 46 190 A 159 139 0 0 1 354 190" stroke="#34d399" strokeWidth="6" fill="none" opacity="0.7" />
        <path d="M 54 190 A 151 131 0 0 1 346 190" stroke="#38bdf8" strokeWidth="6" fill="none" opacity="0.7" />
        {/* Diff 1: Sun */}
        <circle cx={mod ? 92 : 72} cy={42} r={mod ? 11 : 17} fill={mod ? '#fb923c' : '#facc15'} />
        {/* Clouds */}
        <ellipse cx="305" cy="46" rx="34" ry="12" fill="#cbd5e1" opacity="0.45" />
        <ellipse cx="325" cy="50" rx="24" ry="10" fill="#e2e8f0" opacity="0.45" />
        {/* Dove + Diff 2: Olive Leaf */}
        <g transform="translate(172, 66)">
          <ellipse cx="0" cy="0" rx="13" ry="7" fill="#f8fafc" />
          <path d="M -4 -4 L -14 -16 L 2 -6 Z" fill="#e2e8f0" />
          <circle cx="10" cy="-2" r="4" fill="#f8fafc" />
          <polygon points="14,-2 19,0 14,2" fill="#f59e0b" />
          {!mod && (
            <g stroke="#4ade80" strokeWidth="2" fill="#4ade80">
              <line x1="18" y1="0" x2="29" y2="6" />
              <ellipse cx="25" cy="2" rx="4" ry="2" />
              <ellipse cx="28" cy="6" rx="4" ry="2" />
            </g>
          )}
        </g>
        {/* Mount Ararat Peaks */}
        <polygon points="280,220 340,145 398,220" fill="#334155" />
        <polygon points="325,164 340,145 356,165 346,169 334,167" fill="#e2e8f0" />
        {/* Diff 5: Olive Sapling on Rock */}
        {mod ? (
          <circle cx="336" cy="198" r="7" fill="#94a3b8" />
        ) : (
          <g transform="translate(335, 198)">
            <line x1="0" y1="8" x2="0" y2="-10" stroke="#78350f" strokeWidth="3" />
            <circle cx="-5" cy="-10" r="6" fill="#22c55e" />
            <circle cx="4" cy="-12" r="7" fill="#4ade80" />
          </g>
        )}
        {/* Ark Hull & Cabin */}
        <polygon points="75,138 285,138 260,185 100,185" fill="#7c4a21" stroke="#451a03" strokeWidth="2" />
        <rect x="108" y="106" width="144" height="32" fill="#9a5b25" stroke="#451a03" strokeWidth="2" />
        <polygon points="98,106 180,84 262,106" fill="#5c3314" />
        {/* Cabin Windows + Diff 3 */}
        <rect x="124" y="115" width="16" height="14" fill="#fde047" />
        <rect x="172" y="115" width="16" height="14" fill="#fde047" />
        {!mod && <rect x="242" y="116" width="14" height="13" fill="#fde047" />}
        {/* Hull Portholes + Diff 4 */}
        <circle cx="155" cy="154" r="5.5" fill="#38bdf8" stroke="#451a03" strokeWidth="1.5" />
        <circle cx="185" cy="154" r="5.5" fill="#38bdf8" stroke="#451a03" strokeWidth="1.5" />
        <circle cx="215" cy="154" r="5.5" fill="#38bdf8" stroke="#451a03" strokeWidth="1.5" />
        {!mod && <circle cx="125" cy="154" r="5.5" fill="#fde047" stroke="#451a03" strokeWidth="1.5" />}
        {/* Sea Waves */}
        <rect x="0" y="182" width="400" height="58" fill="#0e4a6f" opacity="0.88" />
        <path d="M 0 198 Q 40 190 80 198 T 160 198 T 240 198 T 320 198 T 400 198" stroke="#7dd3fc" strokeWidth="2" fill="none" opacity="0.55" />
      </>
    ),
  },
  {
    id: 'david',
    title: 'David in the Valley of Elah',
    scriptureRef: '1 Samuel 17:40',
    subject: 'bible',
    diffs: [
      { id: 'd1', x: 64, y: 188, r: 22, clue: 'Fifth smooth stone by the brook' },
      { id: 'd2', x: 142, y: 132, r: 22, clue: 'Shepherd’s sling pouch color' },
      { id: 'd3', x: 312, y: 66, r: 22, clue: 'Plume crest on Goliath’s bronze helm' },
      { id: 'd4', x: 205, y: 74, r: 22, clue: 'Israelite banner on the ridge tent' },
      { id: 'd5', x: 356, y: 146, r: 24, clue: 'Emblem on Goliath’s tower shield' },
    ],
    renderPanel: (mod) => (
      <>
        <rect width="400" height="240" fill="#233044" />
        {/* Valley Hills */}
        <polygon points="0,150 95,88 210,150" fill="#3b4d3b" />
        <polygon points="165,150 285,78 400,150" fill="#2d3c2e" />
        <rect x="0" y="148" width="400" height="92" fill="#8b7355" />
        {/* Ridge Tent + Diff 4 Banner */}
        <polygon points="185,104 205,82 225,104" fill="#e2d5b5" stroke="#443726" strokeWidth="1.5" />
        <line x1="205" y1="82" x2="205" y2="62" stroke="#e2d5b5" strokeWidth="2" />
        {!mod && <polygon points="205,63 224,69 205,75" fill="#38bdf8" />}
        {/* Brook of Elah */}
        <path d="M 10 240 Q 95 190 175 162 Q 210 150 230 148 L 252 148 Q 225 160 192 176 Q 115 208 48 240 Z" fill="#38bdf8" opacity="0.78" />
        {/* 5 Smooth Stones + Diff 1 */}
        <circle cx="40" cy="196" r="4.5" fill="#e2e8f0" />
        <circle cx="51" cy="201" r="4.5" fill="#cbd5e1" />
        <circle cx="55" cy="191" r="4.5" fill="#f1f5f9" />
        <circle cx="44" cy="186" r="4" fill="#cbd5e1" />
        {!mod && <circle cx="65" cy="189" r="5" fill="#fde047" />}
        {/* Shepherd David + Diff 2 Sling */}
        <g transform="translate(115, 148)">
          <rect x="-7" y="0" width="14" height="28" fill="#d97706" />
          <circle cx="0" cy="-9" r="8" fill="#f3c69f" />
          <line x1="-12" y1="-16" x2="-12" y2="34" stroke="#78350f" strokeWidth="3" />
          <path d="M 6 4 Q 24 -10 28 -18" stroke="#fef3c7" strokeWidth="2" fill="none" />
          <circle cx="27" cy="-16" r="5.5" fill={mod ? '#ef4444' : '#38bdf8'} />
        </g>
        {/* Giant Champion + Diff 3 Plume + Diff 5 Shield */}
        <g transform="translate(316, 110)">
          <rect x="-15" y="-12" width="30" height="58" fill="#92400e" stroke="#451a03" strokeWidth="2" />
          <circle cx="0" cy="-25" r="12" fill="#d6a57c" />
          <path d="M -13 -27 A 13 13 0 0 1 13 -27 Z" fill="#f59e0b" />
          {!mod && <path d="M -4 -48 Q 6 -56 14 -40 Q 2 -38 -4 -40 Z" fill="#ef4444" />}
          <line x1="-26" y1="-44" x2="-26" y2="54" stroke="#cbd5e1" strokeWidth="3.5" />
          <polygon points="-26,-54 -31,-42 -21,-42" fill="#e2e8f0" />
          {/* Tower Shield */}
          <rect x="18" y="-4" width="36" height="56" rx="6" fill="#78350f" stroke="#f59e0b" strokeWidth="2.5" />
          {mod ? (
            <circle cx="36" cy="24" r="8" fill="#f59e0b" />
          ) : (
            <polygon points="36,12 46,24 36,36 26,24" fill="#ef4444" />
          )}
        </g>
      </>
    ),
  },
  {
    id: 'sanctuary',
    title: 'Wilderness Sanctuary Courtyard',
    scriptureRef: 'Exodus 40:6–38',
    subject: 'bible',
    diffs: [
      { id: 'd1', x: 202, y: 42, r: 24, clue: 'Pillar of Cloud / Fire above the Tent' },
      { id: 'd2', x: 96, y: 152, r: 22, clue: 'Horns & flame on the Brazen Altar' },
      { id: 'd3', x: 154, y: 158, r: 20, clue: 'Bronze Laver water basin' },
      { id: 'd4', x: 334, y: 92, r: 22, clue: 'Tribal camp standard flag on right' },
      { id: 'd5', x: 52, y: 196, r: 22, clue: 'Blue-purple-scarlet courtyard gate curtain' },
    ],
    renderPanel: (mod) => (
      <>
        <rect width="400" height="240" fill="#1b1828" />
        {/* Sinai Mountain */}
        <polygon points="30,130 120,58 220,130" fill="#3b2f2f" />
        <polygon points="210,130 315,64 395,130" fill="#2f2525" />
        <rect x="0" y="128" width="400" height="112" fill="#c2a378" />
        {/* Courtyard White Linen Fence */}
        <rect x="34" y="114" width="332" height="96" fill="#a8895e" stroke="#f8fafc" strokeWidth="4" />
        {/* Diff 5: Gate Curtain */}
        <rect x="34" y="182" width="36" height="28" fill={mod ? '#facc15' : '#6366f1'} stroke="#ef4444" strokeWidth="2" />
        {/* Brazen Altar + Diff 2 Flame */}
        <rect x="82" y="152" width="28" height="22" fill="#b45309" stroke="#451a03" strokeWidth="2" />
        {!mod && <polygon points="88,152 96,132 104,152" fill="#fb923c" />}
        {/* Diff 3: Bronze Laver */}
        {!mod && (
          <g transform="translate(154, 160)">
            <ellipse cx="0" cy="0" rx="12" ry="6" fill="#38bdf8" stroke="#b45309" strokeWidth="3" />
            <rect x="-5" y="6" width="10" height="8" fill="#b45309" />
          </g>
        )}
        {/* Tabernacle Proper */}
        <rect x="192" y="122" width="118" height="58" fill="#7f1d1d" stroke="#facc15" strokeWidth="2.5" />
        <rect x="192" y="130" width="16" height="50" fill="#312e81" />
        {/* Diff 1: Pillar of Cloud / Fire */}
        <ellipse cx="204" cy="44" rx={mod ? 16 : 32} ry="16" fill={mod ? '#94a3b8' : '#fde047'} opacity="0.85" />
        <path d="M 196 56 L 236 122 L 214 122 Z" fill={mod ? '#94a3b8' : '#fb923c'} opacity="0.55" />
        {/* Diff 4: Tribal Flag */}
        <line x1="334" y1="112" x2="334" y2="78" stroke="#451a03" strokeWidth="2.5" />
        {!mod && <polygon points="334,79 356,86 334,94" fill="#22c55e" />}
      </>
    ),
  },
  {
    id: 'bethlehem',
    title: 'Starry Night Over Bethlehem',
    scriptureRef: 'Luke 2:8–16',
    subject: 'astronomy',
    diffs: [
      { id: 'd1', x: 200, y: 40, r: 22, clue: 'Bethlehem Star vertical ray length' },
      { id: 'd2', x: 76, y: 60, r: 22, clue: 'Crescent moon in night sky' },
      { id: 'd3', x: 108, y: 186, r: 22, clue: 'Third white lamb on the hillside' },
      { id: 'd4', x: 294, y: 170, r: 22, clue: 'Golden lantern hung in the stable arch' },
      { id: 'd5', x: 356, y: 138, r: 22, clue: 'Palm tree fronds beside the inn' },
    ],
    renderPanel: (mod) => (
      <>
        <rect width="400" height="240" fill="#0b132b" />
        {/* Diff 2: Moon */}
        {!mod && (
          <g transform="translate(76, 60)">
            <circle cx="0" cy="0" r="13" fill="#fef08a" />
            <circle cx="5" cy="-3" r="11" fill="#0b132b" />
          </g>
        )}
        {/* Diff 1: Guiding Star */}
        <g transform="translate(200, 40)" stroke="#fde047" strokeWidth="2.5">
          <circle cx="0" cy="0" r="6" fill="#ffffff" />
          <line x1="-22" y1="0" x2="22" y2="0" />
          <line x1="0" y1="-20" x2="0" y2={mod ? 12 : 34} />
        </g>
        {/* Rolling Judean Hills */}
        <path d="M 0 155 Q 110 125 220 158 T 400 148 L 400 240 L 0 240 Z" fill="#1c2541" />
        <path d="M 0 185 Q 130 162 260 188 T 400 182 L 400 240 L 0 240 Z" fill="#25344f" />
        {/* Shepherd & Lambs + Diff 3 */}
        <rect x="64" y="162" width="10" height="28" fill="#92400e" />
        <circle cx="69" cy="155" r="6" fill="#f3c69f" />
        <path d="M 56 190 L 56 152 Q 56 144 63 148" stroke="#d97706" strokeWidth="2.5" fill="none" />
        <ellipse cx="86" cy="188" rx="9" ry="6" fill="#f8fafc" />
        <ellipse cx="128" cy="194" rx="9" ry="6" fill="#f8fafc" />
        {!mod && <ellipse cx="108" cy="186" rx="10" ry="6.5" fill="#fde68a" />}
        {/* Stable Cave / Arch + Diff 4 Lantern */}
        <rect x="258" y="138" width="74" height="58" fill="#47362b" stroke="#9a7b56" strokeWidth="2" />
        <path d="M 274 196 L 274 162 A 20 20 0 0 1 314 162 L 314 196 Z" fill="#1e1510" />
        <rect x="284" y="182" width="20" height="10" fill="#d97706" />
        {!mod && <circle cx="294" cy="168" r="5.5" fill="#facc15" />}
        {/* Diff 5: Palm Tree */}
        <line x1="356" y1="196" x2="356" y2="144" stroke="#78350f" strokeWidth="4" />
        <path d="M 356 144 Q 340 136 334 148" stroke="#22c55e" strokeWidth="4" fill="none" />
        <path d="M 356 144 Q 372 136 378 148" stroke="#22c55e" strokeWidth="4" fill="none" />
        {!mod && <path d="M 356 144 Q 356 124 370 128" stroke="#4ade80" strokeWidth="4" fill="none" />}
      </>
    ),
  },
  {
    id: 'galilee',
    title: 'Tempest on the Sea of Galilee',
    scriptureRef: 'Mark 4:39',
    subject: 'jym',
    diffs: [
      { id: 'd1', x: 84, y: 48, r: 22, clue: 'Lightning bolt in the storm cloud' },
      { id: 'd2', x: 196, y: 90, r: 22, clue: 'Patch/stripe on the Galilean sail' },
      { id: 'd3', x: 128, y: 168, r: 22, clue: 'Wooden oar extending into the waves' },
      { id: 'd4', x: 268, y: 142, r: 22, clue: 'Coiled anchor rope on the bow' },
      { id: 'd5', x: 342, y: 112, r: 22, clue: 'Beacon fire on the distant cliff' },
    ],
    renderPanel: (mod) => (
      <>
        <rect width="400" height="240" fill="#132030" />
        {/* Storm Clouds + Diff 1 Lightning */}
        <ellipse cx="92" cy="34" rx="58" ry="20" fill="#334155" />
        <ellipse cx="150" cy="38" rx="46" ry="18" fill="#475569" />
        {!mod && <polyline points="88,44 76,62 88,62 78,80" stroke="#facc15" strokeWidth="3" fill="none" />}
        {/* Distant Shore Cliff + Diff 5 Beacon */}
        <polygon points="296,170 340,116 400,145 400,175" fill="#1e293b" />
        {!mod && <polygon points="336,116 342,100 348,116" fill="#fb923c" />}
        {/* Boat + Mast + Sail (Diff 2) */}
        <polygon points="105,144 285,144 256,180 132,180" fill="#7c4a21" stroke="#3e2009" strokeWidth="2" />
        <line x1="196" y1="62" x2="196" y2="144" stroke="#451a03" strokeWidth="4" />
        <path d="M 196 68 Q 246 92 232 132 L 196 132 Z" fill="#f1f5f9" />
        {!mod && <path d="M 196 92 L 226 92 L 228 104 L 196 104 Z" fill="#38bdf8" />}
        {/* Diff 4: Bow Anchor / Coil */}
        {!mod && <circle cx="268" cy="142" r="7" fill="none" stroke="#facc15" strokeWidth="3" />}
        {/* Diff 3: Oar */}
        {!mod && <line x1="146" y1="152" x2="112" y2="186" stroke="#eab308" strokeWidth="3.5" />}
        {/* Waves */}
        <path d="M 0 172 Q 50 156 100 172 T 200 172 T 300 172 T 400 172 L 400 240 L 0 240 Z" fill="#0c4a6e" opacity="0.9" />
        <path d="M 0 196 Q 60 182 120 196 T 240 196 T 360 196 L 400 240 L 0 240 Z" fill="#075985" />
      </>
    ),
  },
];

interface HiddenObjItem {
  id: string;
  label: string;
  x: number;
  y: number;
  r: number;
  draw: () => React.ReactNode;
}

interface HiddenScene {
  id: string;
  title: string;
  subtitle: string;
  subject: Subject;
  backdrop: () => React.ReactNode;
  objects: HiddenObjItem[];
}

const HIDDEN_SCENES: HiddenScene[] = [
  {
    id: 'jerusalem_market',
    title: 'Ancient Jerusalem Gate & Marketplace',
    subtitle: 'Locate all 7 hidden Biblical artifacts scattered around the stone market',
    subject: 'bible',
    backdrop: () => (
      <>
        <rect width="560" height="280" fill="#2c221e" />
        {/* Sky & City Wall */}
        <rect width="560" height="92" fill="#3b4c6b" />
        <rect x="0" y="66" width="560" height="58" fill="#a88f6d" stroke="#5c4934" strokeWidth="2" />
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={i * 40 + 6} y="54" width="22" height="14" fill="#a88f6d" />
        ))}
        {/* Stone Archway */}
        <path d="M 236 124 L 236 86 A 44 38 0 0 1 324 86 L 324 124 Z" fill="#231c18" />
        {/* Cobblestone Courtyard */}
        <rect x="0" y="124" width="560" height="156" fill="#8b7355" />
        {/* Market Awning Left & Right */}
        <polygon points="24,132 164,132 150,158 14,158" fill="#b91c1c" />
        <rect x="28" y="158" width="122" height="58" fill="#6b4c35" />
        <polygon points="396,132 536,132 548,158 408,158" fill="#1d4ed8" />
        <rect x="410" y="158" width="124" height="58" fill="#6b4c35" />
        {/* Decorative background barrels, crates, palms */}
        <rect x="190" y="190" width="32" height="34" fill="#5c3a21" stroke="#3b2313" />
        <circle cx="364" cy="210" r="16" fill="#7c4a21" />
        <circle cx="196" cy="144" r="10" fill="#475569" />
      </>
    ),
    objects: [
      {
        id: 'scroll',
        label: 'Isaiah Scroll',
        x: 64,
        y: 184,
        r: 20,
        draw: () => (
          <g transform="translate(64,184)">
            <rect x="-12" y="-5" width="24" height="10" rx="3" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5" />
            <line x1="-8" y1="-8" x2="-8" y2="8" stroke="#78350f" strokeWidth="2.5" />
            <line x1="8" y1="-8" x2="8" y2="8" stroke="#78350f" strokeWidth="2.5" />
          </g>
        ),
      },
      {
        id: 'lamp',
        label: 'Clay Oil Lamp',
        x: 132,
        y: 176,
        r: 20,
        draw: () => (
          <g transform="translate(132,176)">
            <ellipse cx="0" cy="3" rx="11" ry="6" fill="#d97706" />
            <polygon points="10,0 16,-8 13,3" fill="#fde047" />
          </g>
        ),
      },
      {
        id: 'shofar',
        label: 'Ram’s Horn Shofar',
        x: 280,
        y: 76,
        r: 20,
        draw: () => (
          <path d="M 268 78 Q 282 88 294 68 Q 288 65 280 76 Z" fill="#fde68a" stroke="#78350f" strokeWidth="1.5" />
        ),
      },
      {
        id: 'amphora',
        label: 'Alabaster Jar',
        x: 232,
        y: 232,
        r: 20,
        draw: () => (
          <g transform="translate(232,232)">
            <ellipse cx="0" cy="4" rx="8" ry="11" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="-4" y="-11" width="8" height="5" fill="#e2e8f0" />
          </g>
        ),
      },
      {
        id: 'harp',
        label: 'David’s Lyre',
        x: 444,
        y: 186,
        r: 20,
        draw: () => (
          <g transform="translate(444,186)" stroke="#facc15" strokeWidth="2" fill="none">
            <path d="M -9 -10 L -9 8 Q 0 14 9 8 L 9 -10" />
            <line x1="-11" y1="-10" x2="11" y2="-10" />
            <line x1="-3" y1="-10" x2="-3" y2="10" strokeWidth="1" />
            <line x1="3" y1="-10" x2="3" y2="10" strokeWidth="1" />
          </g>
        ),
      },
      {
        id: 'coin',
        label: 'Silver Shekel',
        x: 332,
        y: 248,
        r: 18,
        draw: () => (
          <g transform="translate(332,248)">
            <circle cx="0" cy="0" r="7" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="3" fill="#94a3b8" />
          </g>
        ),
      },
      {
        id: 'pomegranate',
        label: 'Ruby Pomegranate',
        x: 506,
        y: 184,
        r: 20,
        draw: () => (
          <g transform="translate(506,184)">
            <circle cx="0" cy="2" r="8" fill="#dc2626" />
            <polygon points="-4,-6 0,-10 4,-6" fill="#dc2626" />
          </g>
        ),
      },
    ],
  },
  {
    id: 'pathfinder_camp',
    title: 'Pathfinder Wilderness Ridge Camp',
    subtitle: 'Find all 7 essential fieldcraft & nature items hidden around camp',
    subject: 'jym',
    backdrop: () => (
      <>
        <rect width="560" height="280" fill="#0f241d" />
        {/* Night Sky & Stars */}
        <rect width="560" height="104" fill="#10192c" />
        <polygon points="40,104 140,36 240,104" fill="#1e2f27" />
        <polygon points="210,104 340,28 465,104" fill="#172620" />
        <polygon points="390,104 495,46 560,104" fill="#1e2f27" />
        {/* Pine Trees */}
        {[46, 92, 476, 522].map((tx) => (
          <g key={tx} transform={`translate(${tx}, 118)`}>
            <rect x="-3" y="16" width="6" height="20" fill="#5c3a21" />
            <polygon points="0,-24 -18,16 18,16" fill="#14532d" />
            <polygon points="0,-36 -14,-2 14,-2" fill="#166534" />
          </g>
        ))}
        {/* Ridge Tent & Campfire */}
        <polygon points="150,188 215,124 280,188" fill="#d97706" stroke="#78350f" strokeWidth="2" />
        <polygon points="200,188 215,142 230,188" fill="#451a03" />
        <g transform="translate(335, 212)">
          <line x1="-16" y1="8" x2="16" y2="-2" stroke="#78350f" strokeWidth="5" />
          <line x1="-16" y1="-2" x2="16" y2="8" stroke="#5c3a21" strokeWidth="5" />
          <polygon points="-10,2 0,-22 10,2" fill="#fb923c" />
          <polygon points="-5,2 0,-12 5,2" fill="#fde047" />
        </g>
      </>
    ),
    objects: [
      {
        id: 'compass',
        label: 'Brass Compass',
        x: 118,
        y: 232,
        r: 20,
        draw: () => (
          <g transform="translate(118,232)">
            <circle cx="0" cy="0" r="9" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <polygon points="0,-6 3,0 0,6 -3,0" fill="#ef4444" />
          </g>
        ),
      },
      {
        id: 'knot',
        label: 'Figure-Eight Rope',
        x: 254,
        y: 236,
        r: 20,
        draw: () => (
          <g transform="translate(254,236)" stroke="#eab308" strokeWidth="3" fill="none">
            <circle cx="-5" cy="0" r="6" />
            <circle cx="5" cy="0" r="6" />
          </g>
        ),
      },
      {
        id: 'canteen',
        label: 'Steel Canteen',
        x: 168,
        y: 184,
        r: 20,
        draw: () => (
          <g transform="translate(168,184)">
            <rect x="-7" y="-8" width="14" height="16" rx="4" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.5" />
            <rect x="-3" y="-12" width="6" height="4" fill="#94a3b8" />
          </g>
        ),
      },
      {
        id: 'firstaid',
        label: 'First-Aid Pouch',
        x: 416,
        y: 202,
        r: 20,
        draw: () => (
          <g transform="translate(416,202)">
            <rect x="-10" y="-8" width="20" height="16" rx="2" fill="#f8fafc" stroke="#dc2626" strokeWidth="1.5" />
            <line x1="-5" y1="0" x2="5" y2="0" stroke="#dc2626" strokeWidth="3" />
            <line x1="0" y1="-5" x2="0" y2="5" stroke="#dc2626" strokeWidth="3" />
          </g>
        ),
      },
      {
        id: 'dipper',
        label: 'Big Dipper Asterism',
        x: 215,
        y: 44,
        r: 24,
        draw: () => (
          <g stroke="#7dd3fc" strokeWidth="1.2" fill="#fde047">
            <polyline points="192,42 204,46 214,52 224,50 226,60 238,58 238,48 224,50" fill="none" />
            <circle cx="192" cy="42" r="2" />
            <circle cx="204" cy="46" r="2" />
            <circle cx="214" cy="52" r="2" />
            <circle cx="224" cy="50" r="2" />
            <circle cx="238" cy="48" r="2.5" />
          </g>
        ),
      },
      {
        id: 'owl',
        label: 'Perching Watch-Owl',
        x: 476,
        y: 94,
        r: 20,
        draw: () => (
          <g transform="translate(476,94)">
            <ellipse cx="0" cy="2" rx="6" ry="8" fill="#a16207" />
            <circle cx="-2.5" cy="-2" r="2" fill="#fde047" />
            <circle cx="2.5" cy="-2" r="2" fill="#fde047" />
          </g>
        ),
      },
      {
        id: 'yarrow',
        label: 'White Yarrow Herb',
        x: 504,
        y: 242,
        r: 20,
        draw: () => (
          <g transform="translate(504,242)">
            <line x1="0" y1="10" x2="0" y2="-4" stroke="#4ade80" strokeWidth="2" />
            <circle cx="-4" cy="-5" r="3" fill="#f8fafc" />
            <circle cx="0" cy="-7" r="3.5" fill="#f8fafc" />
            <circle cx="4" cy="-5" r="3" fill="#f8fafc" />
          </g>
        ),
      },
    ],
  },
  {
    id: 'galilee_harbor',
    title: 'Capernaum Fishing Harbor',
    subtitle: 'Find all 6 hidden parable & harbor treasures along the shore',
    subject: 'bible',
    backdrop: () => (
      <>
        <rect width="560" height="280" fill="#16324f" />
        <rect width="560" height="96" fill="#2a4d69" />
        {/* Pier & Stone Quay */}
        <rect x="0" y="176" width="350" height="104" fill="#9c8265" />
        <rect x="330" y="162" width="120" height="16" fill="#6b4423" />
        <rect x="352" y="178" width="10" height="44" fill="#4a2e16" />
        <rect x="424" y="178" width="10" height="44" fill="#4a2e16" />
        {/* Parked Fishing Skiff */}
        <polygon points="365,126 515,126 492,154 388,154" fill="#7c4a21" />
      </>
    ),
    objects: [
      {
        id: 'loaves',
        label: 'Basket of 5 Loaves',
        x: 78,
        y: 222,
        r: 22,
        draw: () => (
          <g transform="translate(78,222)">
            <polygon points="-14,-2 14,-2 10,10 -10,10" fill="#b45309" />
            <ellipse cx="-5" cy="-4" rx="5" ry="3.5" fill="#fbbf24" />
            <ellipse cx="4" cy="-4" rx="5" ry="3.5" fill="#fbbf24" />
          </g>
        ),
      },
      {
        id: 'pearl',
        label: 'Pearl of Great Price',
        x: 204,
        y: 246,
        r: 20,
        draw: () => (
          <g transform="translate(204,246)">
            <ellipse cx="0" cy="3" rx="11" ry="6" fill="#cbd5e1" />
            <circle cx="0" cy="0" r="4.5" fill="#ffffff" stroke="#38bdf8" strokeWidth="1" />
          </g>
        ),
      },
      {
        id: 'net',
        label: 'Mended Casting Net',
        x: 288,
        y: 204,
        r: 22,
        draw: () => (
          <g transform="translate(288,204)" stroke="#e2e8f0" strokeWidth="1.2" fill="none">
            <polygon points="-14,8 0,-10 14,8" />
            <line x1="-7" y1="-1" x2="7" y2="-1" />
            <line x1="0" y1="-10" x2="0" y2="8" />
          </g>
        ),
      },
      {
        id: 'anchor',
        label: 'Iron Hope Anchor',
        x: 492,
        y: 142,
        r: 20,
        draw: () => (
          <g transform="translate(492,142)" stroke="#e2e8f0" strokeWidth="2.2" fill="none">
            <line x1="0" y1="-8" x2="0" y2="8" />
            <path d="M -8 3 Q 0 12 8 3" />
          </g>
        ),
      },
      {
        id: 'fish',
        label: 'Two Silver Fishes',
        x: 472,
        y: 232,
        r: 22,
        draw: () => (
          <g transform="translate(472,232)" fill="#7dd3fc">
            <ellipse cx="-4" cy="-3" rx="8" ry="3.5" />
            <ellipse cx="5" cy="4" rx="8" ry="3.5" />
          </g>
        ),
      },
      {
        id: 'lantern_pier',
        label: 'Harbor Watch Lantern',
        x: 336,
        y: 148,
        r: 20,
        draw: () => (
          <g transform="translate(336,148)">
            <rect x="-5" y="-8" width="10" height="14" fill="#fde047" stroke="#451a03" strokeWidth="1.5" />
          </g>
        ),
      },
    ],
  },
];

export const OrionPictureGames: React.FC<Props> = ({ isCream, onReward }) => {
  const [mode, setMode] = useState<'spot' | 'hidden'>('spot');

  // Game 1: Spot the Difference State
  const [spotIdx, setSpotIdx] = useState(0);
  const [foundDiffs, setFoundDiffs] = useState<string[]>([]);
  const [spotHint, setSpotHint] = useState<string | null>(null);
  const activeSpot = SPOT_SCENES[spotIdx % SPOT_SCENES.length];
  const spotComplete = foundDiffs.length === activeSpot.diffs.length;

  // Game 2: Seek & Find Hidden Object State
  const [hidIdx, setHidIdx] = useState(0);
  const [foundObjs, setFoundObjs] = useState<string[]>([]);
  const [hidHintId, setHidHintId] = useState<string | null>(null);
  const activeHid = HIDDEN_SCENES[hidIdx % HIDDEN_SCENES.length];
  const hidComplete = foundObjs.length === activeHid.objects.length;

  const cardCls = 'relative border border-[var(--mz-border)] bg-[var(--mz-surface)] text-[var(--mz-ink)]';
  const btnCls = isCream ? 'border-[#2B241C]/40 hover:bg-[#2B241C]/10' : 'border-[var(--mz-border)] hover:bg-white/10';

  const handleSpotSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (spotComplete) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 400;
    const y = ((e.clientY - rect.top) / rect.height) * 240;
    const hit = activeSpot.diffs.find(
      (d) => !foundDiffs.includes(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6
    );
    if (hit) {
      playSuccess();
      const next = [...foundDiffs, hit.id];
      setFoundDiffs(next);
      setSpotHint(`✓ Spotted: ${hit.clue}!`);
      if (next.length === activeSpot.diffs.length) {
        onReward(activeSpot.subject, 30, `Spot the Difference: ${activeSpot.title}`, true);
      }
    } else {
      playClick();
    }
  };

  const handleHiddenSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (hidComplete) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 560;
    const y = ((e.clientY - rect.top) / rect.height) * 280;
    const hit = activeHid.objects.find(
      (o) => !foundObjs.includes(o.id) && Math.hypot(o.x - x, o.y - y) <= o.r + 6
    );
    if (hit) {
      playSuccess();
      const next = [...foundObjs, hit.id];
      setFoundObjs(next);
      setHidHintId(null);
      if (next.length === activeHid.objects.length) {
        onReward(activeHid.subject, 35, `Seek & Find: ${activeHid.title}`, true);
      }
    } else {
      playClick();
    }
  };

  return (
    <div className="space-y-4">
      <div className={`border p-3.5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs ${cardCls}`}>
        <ArchitecturalCrosshairs isDark={!isCream} arm={3} />
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => { playToggle(); setMode('spot'); }}
            className={`px-3 py-1.5 border uppercase font-bold ${
              mode === 'spot' ? 'border-[#F0CC66] bg-[#F0CC66] text-[#141218]' : btnCls
            }`}
          >
            01 · SPOT THE DIFFERENCE ({SPOT_SCENES.length} SCENES)
          </button>
          <button
            onClick={() => { playToggle(); setMode('hidden'); }}
            className={`px-3 py-1.5 border uppercase font-bold ${
              mode === 'hidden' ? 'border-[#4ECDC4] bg-[#4ECDC4] text-[#141218]' : btnCls
            }`}
          >
            02 · SEEK &amp; FIND HIDDEN OBJECTS ({HIDDEN_SCENES.length} SCENES)
          </button>
        </div>
        <span className="text-[10.5px] opacity-75">Visual Observation &amp; Scripture Detail Training</span>
      </div>

      {mode === 'spot' ? (
        <div className={`border p-4 space-y-3 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <div>
              <span className="font-bold text-sm text-[#F0CC66]">{activeSpot.title}</span>
              <span className="ml-2 text-[11px] opacity-75">({activeSpot.scriptureRef})</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-1 border border-[#4ECDC4]/60 text-[#4ECDC4] font-bold">
                FOUND {foundDiffs.length} / {activeSpot.diffs.length}
              </span>
              <button
                onClick={() => {
                  const rem = activeSpot.diffs.find((d) => !foundDiffs.includes(d.id));
                  if (rem) {
                    playClick();
                    setSpotHint(`Lantern Hint: Inspect the ${rem.clue}.`);
                  }
                }}
                className={`px-2.5 py-1 border text-[10px] font-bold uppercase ${btnCls}`}
              >
                LANTERN HINT
              </button>
              <button
                onClick={() => {
                  playClick();
                  setSpotIdx((i) => i + 1);
                  setFoundDiffs([]);
                  setSpotHint(null);
                }}
                className={`px-2.5 py-1 border text-[10px] font-bold uppercase ${btnCls}`}
              >
                NEXT SCENE ↻
              </button>
            </div>
          </div>

          <p className="text-xs opacity-80">
            Compare the Original Scene (left) and Altered Scene (right). Click directly on either picture wherever you spot a visual difference!
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {[false, true].map((isMod, panelIdx) => (
              <div key={panelIdx} className="space-y-1">
                <div className="font-mono text-[10px] uppercase opacity-70">
                  {isMod ? 'PANEL B · ALTERED SCENE' : 'PANEL A · ORIGINAL SCRIPTURE SCENE'}
                </div>
                <svg
                  viewBox="0 0 400 240"
                  onClick={handleSpotSvgClick}
                  className="w-full aspect-[5/3] border border-current/25 cursor-crosshair select-none"
                >
                  {activeSpot.renderPanel(isMod)}
                  {activeSpot.diffs
                    .filter((d) => foundDiffs.includes(d.id))
                    .map((d) => (
                      <g key={d.id}>
                        <circle cx={d.x} cy={d.y} r={d.r} fill="none" stroke="#4ECDC4" strokeWidth="3" />
                        <circle cx={d.x} cy={d.y} r={d.r + 3} fill="none" stroke="#fde047" strokeWidth="1.2" strokeDasharray="4 3" />
                      </g>
                    ))}
                </svg>
              </div>
            ))}
          </div>

          {spotHint && <div className="font-mono text-xs text-[#F0CC66]">{spotHint}</div>}
          {spotComplete && (
            <div className="p-2.5 border border-[#4ECDC4] bg-[#4ECDC4]/15 text-[#4ECDC4] font-mono text-xs font-bold flex items-center justify-between">
              <span>★ EAGLE-EYED! All {activeSpot.diffs.length} differences discovered! (+30 XP &amp; Study Card)</span>
              <button
                onClick={() => { setSpotIdx((i) => i + 1); setFoundDiffs([]); setSpotHint(null); }}
                className="px-3 py-1 border border-[#4ECDC4] uppercase text-[10px]"
              >
                PLAY NEXT →
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className={`border p-4 space-y-3 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <div>
              <span className="font-bold text-sm text-[#4ECDC4]">{activeHid.title}</span>
              <div className="text-[11px] font-sans opacity-75">{activeHid.subtitle}</div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-1 border border-[#F0CC66]/60 text-[#F0CC66] font-bold">
                FOUND {foundObjs.length} / {activeHid.objects.length}
              </span>
              <button
                onClick={() => {
                  const rem = activeHid.objects.find((o) => !foundObjs.includes(o.id));
                  if (rem) {
                    playClick();
                    setHidHintId(rem.id);
                  }
                }}
                className={`px-2.5 py-1 border text-[10px] font-bold uppercase ${btnCls}`}
              >
                HIGHLIGHT 1
              </button>
              <button
                onClick={() => {
                  playClick();
                  setHidIdx((i) => i + 1);
                  setFoundObjs([]);
                  setHidHintId(null);
                }}
                className={`px-2.5 py-1 border text-[10px] font-bold uppercase ${btnCls}`}
              >
                NEXT MAP ↻
              </button>
            </div>
          </div>

          {/* Checklist of items to find */}
          <div className="flex flex-wrap gap-1.5 font-mono text-[10.5px]">
            {activeHid.objects.map((o) => {
              const done = foundObjs.includes(o.id);
              return (
                <span
                  key={o.id}
                  className={`px-2.5 py-1 border ${
                    done
                      ? 'border-[#6FE0A4] bg-[#6FE0A4]/15 text-[#6FE0A4] line-through opacity-75'
                      : hidHintId === o.id
                      ? 'border-[#F0CC66] bg-[#F0CC66]/20 text-[#F0CC66] font-bold'
                      : 'border-current/25'
                  }`}
                >
                  {done ? '✓ ' : '○ '}{o.label}
                </span>
              );
            })}
          </div>

          <svg
            viewBox="0 0 560 280"
            onClick={handleHiddenSvgClick}
            className="w-full aspect-[2/1] border border-current/25 cursor-crosshair select-none"
          >
            {activeHid.backdrop()}
            {activeHid.objects.map((o) => {
              const found = foundObjs.includes(o.id);
              const hinted = hidHintId === o.id;
              return (
                <g key={o.id}>
                  {o.draw()}
                  {hinted && !found && (
                    <circle cx={o.x} cy={o.y} r={o.r + 4} fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="4 3" />
                  )}
                  {found && (
                    <circle cx={o.x} cy={o.y} r={o.r} fill="rgba(78,205,196,0.18)" stroke="#4ECDC4" strokeWidth="2.5" />
                  )}
                </g>
              );
            })}
          </svg>

          {hidComplete && (
            <div className="p-2.5 border border-[#6FE0A4] bg-[#6FE0A4]/15 text-[#6FE0A4] font-mono text-xs font-bold flex items-center justify-between">
              <span>★ SCENE CLEARED! Every hidden artifact discovered! (+35 XP &amp; Study Card)</span>
              <button
                onClick={() => { setHidIdx((i) => i + 1); setFoundObjs([]); setHidHintId(null); }}
                className="px-3 py-1 border border-[#6FE0A4] uppercase text-[10px]"
              >
                NEXT SCENE →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
