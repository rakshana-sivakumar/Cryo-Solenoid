/**
 * CRYO SOLENOID — 20 Handcrafted Playable Phases
 * Grid: 20 columns x 12 rows (each row is exactly 20 characters).
 * Legend:
 *   # : Cryo Wall (solid)
 *   . : Safe Cryo Floor
 *   S : Player Start Pad
 *   D : Destination Extraction Beacon
 *   F : Brittle Frost Fracture (hazard - avoid!)
 *   X : Cryo-Abyss (void - requires active Cryo-Bridge)
 *   ~ : Cryo-Ice Slick (low-friction glide strip)
 */

window.CRYO_TIERS = [
  {
    tier: 1,
    title: 'TIER I — CRYO INDUCTION',
    range: [1, 5],
    desc: 'Phases 1–5: Master rover steering, brittle frost avoidance, magnetic pulses, and tri-colour barriers.'
  },
  {
    tier: 2,
    title: 'TIER II — MAGNETIC INTERFERENCE',
    range: [6, 10],
    desc: 'Phases 6–10: Navigate magnetic flux coils, patrolling sentinels, and timed solenoid relays.'
  },
  {
    tier: 3,
    title: 'TIER III — MULTI-PHASE CONDUITS',
    range: [11, 15],
    desc: 'Phases 11–15: Synchronize staggered RED/AMBER/CYAN barriers, toggle gates, and slick ice corridors.'
  },
  {
    tier: 4,
    title: 'TIER IV — CORE SOLENOID OVERDRIVE',
    range: [16, 20],
    desc: 'Phases 16–20: High-precision cryogenic gauntlets combining all magnetic and barrier systems.'
  }
];

window.CRYO_LEVELS = [
  // ==================== PHASE 1 ====================
  {
    id: 1,
    tier: 1,
    name: 'Cryo Awakening',
    hint: 'Drive with WASD / Arrows to the glowing Cyan Extraction Pad. Avoid cracked Frost Fractures.',
    parTime: 14,
    parPulses: 0,
    grid: [
      '####################',
      '#..................#',
      '#....##......##....#',
      '#....##..FF..##....#',
      '#..................#',
      '#.S..............D.#',
      '#..................#',
      '#....##..FF..##....#',
      '#....##......##....#',
      '#..................#',
      '#..................#',
      '####################'
    ],
    barriers: [],
    plungers: [],
    gates: [],
    bridges: [],
    magnets: [],
    sentinels: []
  },

  // ==================== PHASE 2 ====================
  {
    id: 2,
    tier: 1,
    name: 'Fracture Corridor',
    hint: 'Steer carefully around Brittle Frost Fractures — touching them shatters the floor!',
    parTime: 18,
    parPulses: 0,
    grid: [
      '####################',
      '#.S....#...........#',
      '#..FF..#...FFFF....#',
      '#......#...........#',
      '#..##..###....###..#',
      '#..........FF......#',
      '#...FFFF...........#',
      '#..........##......#',
      '#...###....##..FF..#',
      '#..............FF..#',
      '#................D.#',
      '####################'
    ],
    barriers: [],
    plungers: [],
    gates: [],
    bridges: [],
    magnets: [],
    sentinels: []
  },

  // ==================== PHASE 3 ====================
  {
    id: 3,
    tier: 1,
    name: 'Solenoid Impulse',
    hint: 'Drive near the Solenoid Plunger and press SPACE to fire a Magnetic Pulse and open the gate.',
    parTime: 18,
    parPulses: 1,
    grid: [
      '####################',
      '#........#.........#',
      '#..S.....#.........#',
      '#.....F..#...FF....#',
      '#........#.........#',
      '#..................#',
      '#..................#',
      '#........#....F....#',
      '#........#.......D.#',
      '#....F...#.........#',
      '#........#.........#',
      '####################'
    ],
    barriers: [],
    plungers: [
      { x: 5, y: 8, mode: 'latch', targets: ['g1'] }
    ],
    gates: [
      { id: 'g1', x: 9, y: 5, w: 1, h: 2 }
    ],
    bridges: [],
    magnets: [],
    sentinels: []
  },

  // ==================== PHASE 4 ====================
  {
    id: 4,
    tier: 1,
    name: 'Tri-Phase Rhythm',
    hint: 'Barriers cycle CYAN (Open) → AMBER (Closing!) → RED (Locked). Time your crossing!',
    parTime: 22,
    parPulses: 0,
    grid: [
      '####################',
      '#.......#....#.....#',
      '#.......#....#.....#',
      '#.......#....#.....#',
      '#.S................#',
      '#................D.#',
      '#..................#',
      '#....F..#....#..F..#',
      '#.......#....#.....#',
      '#.......#....#.....#',
      '#.......#....#.....#',
      '####################'
    ],
    barriers: [
      { x: 8, y: 4, w: 1, h: 3, offset: 0.0, durations: { CYAN: 2.6, AMBER: 1.1, RED: 2.2 } },
      { x: 13, y: 4, w: 1, h: 3, offset: 2.8, durations: { CYAN: 2.6, AMBER: 1.1, RED: 2.2 } }
    ],
    plungers: [],
    gates: [],
    bridges: [],
    magnets: [],
    sentinels: []
  },

  // ==================== PHASE 5 ====================
  {
    id: 5,
    tier: 1,
    name: 'Hard-Light Span',
    hint: 'Pulse the plunger to extend the Cryo-Bridge over the abyss, then time the barrier.',
    parTime: 24,
    parPulses: 1,
    grid: [
      '####################',
      '#........X....#....#',
      '#..S.....X....#....#',
      '#.....F..X....#....#',
      '#........X....#....#',
      '#........X.........#',
      '#........X.........#',
      '#........X....#....#',
      '#........X.F..#..D.#',
      '#........X....#....#',
      '#........X....#....#',
      '####################'
    ],
    barriers: [
      { x: 14, y: 5, w: 1, h: 2, offset: 1.2, durations: { CYAN: 2.5, AMBER: 1.1, RED: 2.3 } }
    ],
    plungers: [
      { x: 4, y: 9, mode: 'latch', targets: ['b1'] }
    ],
    gates: [],
    bridges: [
      { id: 'b1', x: 9, y: 5, w: 1, h: 2 }
    ],
    magnets: [],
    sentinels: []
  },

  // ==================== PHASE 6 ====================
  {
    id: 6,
    tier: 2,
    name: 'Repulsor Well',
    hint: 'Magnetic Repulsor Coils push your rover outward! Counter-steer away from frost edges.',
    parTime: 22,
    parPulses: 0,
    grid: [
      '####################',
      '#FFFF.........#FFFF#',
      '#.............#....#',
      '#.............#....#',
      '#......##..##.#....#',
      '#.S...........#..D.#',
      '#.............#....#',
      '#......##..##.#....#',
      '#..................#',
      '#..................#',
      '#FFFF.........#FFFF#',
      '####################'
    ],
    barriers: [
      { x: 14, y: 8, w: 1, h: 2, offset: 0.5, durations: { CYAN: 2.5, AMBER: 1.1, RED: 2.2 } }
    ],
    plungers: [],
    gates: [],
    bridges: [],
    magnets: [
      { x: 8.5, y: 5.5, polarity: 'repel', radius: 165, strength: 350 }
    ],
    sentinels: []
  },

  // ==================== PHASE 7 ====================
  {
    id: 7,
    tier: 2,
    name: 'Sentinel Patrol',
    hint: 'Watch the laser rail tracks of Mag-Sentinels. Activate the upper plunger to unlock the exit.',
    parTime: 26,
    parPulses: 1,
    grid: [
      '####################',
      '#.............#....#',
      '#.............#....#',
      '#..##.........#....#',
      '#..##..F......#....#',
      '#.S..............D.#',
      '#.........F........#',
      '#..##.........#....#',
      '#..##.........#....#',
      '#.............#....#',
      '#.............#....#',
      '####################'
    ],
    barriers: [],
    plungers: [
      { x: 11, y: 2, mode: 'latch', targets: ['g1'] }
    ],
    gates: [
      { id: 'g1', x: 14, y: 5, w: 1, h: 2 }
    ],
    bridges: [],
    magnets: [],
    sentinels: [
      { waypoints: [{ x: 6, y: 2 }, { x: 6, y: 9 }], speed: 125 },
      { waypoints: [{ x: 10, y: 9 }, { x: 10, y: 4 }], speed: 135 }
    ]
  },

  // ==================== PHASE 8 ====================
  {
    id: 8,
    tier: 2,
    name: 'Timed Solenoid',
    hint: 'Timed Plunger holds the exit gate open for 7 seconds — pulse and sprint through the barrier!',
    parTime: 22,
    parPulses: 1,
    grid: [
      '####################',
      '#........#....#....#',
      '#.S......#....#....#',
      '#........#....#....#',
      '#.....F..#....#....#',
      '#........#....#....#',
      '#..................#',
      '#................D.#',
      '#........##...#....#',
      '#....F........#....#',
      '#........#....#....#',
      '####################'
    ],
    barriers: [
      { x: 9, y: 6, w: 1, h: 2, offset: 0.0, durations: { CYAN: 2.6, AMBER: 1.0, RED: 2.0 } }
    ],
    plungers: [
      { x: 3, y: 9, mode: 'timed', duration: 7.0, targets: ['g1'] }
    ],
    gates: [
      { id: 'g1', x: 14, y: 6, w: 1, h: 2 }
    ],
    bridges: [],
    magnets: [],
    sentinels: []
  },

  // ==================== PHASE 9 ====================
  {
    id: 9,
    tier: 2,
    name: 'Polarity Pull',
    hint: 'Attractor Coils pull you toward the center frost! Pulse the plunger to shut down the 2nd coil.',
    parTime: 26,
    parPulses: 1,
    grid: [
      '####################',
      '#........#.........#',
      '#.S......#.........#',
      '#...FF...#...FF....#',
      '#...FF...#...FF....#',
      '#..................#',
      '#..................#',
      '#...FF...#...FF....#',
      '#........#.........#',
      '#........#.......D.#',
      '#........#.........#',
      '####################'
    ],
    barriers: [
      { x: 9, y: 5, w: 1, h: 2, offset: 1.8, durations: { CYAN: 2.4, AMBER: 1.1, RED: 2.2 } }
    ],
    plungers: [
      { x: 7, y: 9, mode: 'latch', targets: ['m2'] }
    ],
    gates: [],
    bridges: [],
    magnets: [
      { id: 'm1', x: 5.0, y: 4.5, polarity: 'attract', radius: 155, strength: 310 },
      { id: 'm2', x: 14.0, y: 6.0, polarity: 'attract', radius: 175, strength: 380 }
    ],
    sentinels: []
  },

  // ==================== PHASE 10 ====================
  {
    id: 10,
    tier: 2,
    name: 'Crossfire Vault',
    hint: 'Cross the Sentinel patrol, pulse the south plunger for the bridge, and time the final barrier.',
    parTime: 28,
    parPulses: 1,
    grid: [
      '####################',
      '#..........X...#...#',
      '#.S........X...#...#',
      '#......F...X...#...#',
      '#..........X...#...#',
      '#..........X.......#',
      '#..........X.......#',
      '#..........X...#...#',
      '#...F......X...#.D.#',
      '#..........X...#...#',
      '#..........X...#...#',
      '####################'
    ],
    barriers: [
      { x: 15, y: 5, w: 1, h: 2, offset: 2.0, durations: { CYAN: 2.3, AMBER: 1.0, RED: 2.3 } }
    ],
    plungers: [
      { x: 8, y: 9, mode: 'latch', targets: ['b1'] }
    ],
    gates: [],
    bridges: [
      { id: 'b1', x: 11, y: 5, w: 1, h: 2 }
    ],
    magnets: [
      { x: 4.5, y: 6.0, polarity: 'repel', radius: 130, strength: 290 }
    ],
    sentinels: [
      { waypoints: [{ x: 7, y: 2 }, { x: 7, y: 7 }], speed: 130 }
    ]
  },

  // ==================== PHASE 11 ====================
  {
    id: 11,
    tier: 3,
    name: 'Alternating Lockstep',
    hint: 'Three out-of-phase barriers guard the winding vault. Read their phase rings before dashing.',
    parTime: 28,
    parPulses: 0,
    grid: [
      '####################',
      '#....#........#....#',
      '#.S..#..FFFF..#....#',
      '#....#........#....#',
      '#....#..####..#....#',
      '#.......#..#.......#',
      '#.......#..#.......#',
      '#..####.########...#',
      '#.......#..........#',
      '#..FF...#.....FF.D.#',
      '#.......#..........#',
      '####################'
    ],
    barriers: [
      { x: 5, y: 5, w: 1, h: 2, offset: 0.0, durations: { CYAN: 2.2, AMBER: 1.0, RED: 2.4 } },
      { x: 10, y: 1, w: 1, h: 3, offset: 1.8, durations: { CYAN: 2.2, AMBER: 1.0, RED: 2.4 } },
      { x: 14, y: 5, w: 1, h: 2, offset: 3.6, durations: { CYAN: 2.2, AMBER: 1.0, RED: 2.4 } }
    ],
    plungers: [],
    gates: [],
    bridges: [],
    magnets: [],
    sentinels: []
  },

  // ==================== PHASE 12 ====================
  {
    id: 12,
    tier: 3,
    name: 'Toggle Conduit',
    hint: 'Toggle Plunger flips Gate A and Gate B! Pass the open gate, cross the barrier, then flip the conduit.',
    parTime: 28,
    parPulses: 1,
    grid: [
      '####################',
      '#......#.....#.....#',
      '#.S..........#.....#',
      '#.........F..#.....#',
      '#......#.....#.....#',
      '#......##..###.....#',
      '#......#.....#.....#',
      '#..FF..#.....#..F..#',
      '#......#...........#',
      '#......#.........D.#',
      '#......#.....#.....#',
      '####################'
    ],
    barriers: [
      { x: 9, y: 5, w: 2, h: 1, offset: 0.7, durations: { CYAN: 2.3, AMBER: 1.0, RED: 2.3 } }
    ],
    plungers: [
      { x: 11, y: 9, mode: 'toggle', targets: ['g1', 'g2'] }
    ],
    gates: [
      { id: 'g1', x: 7, y: 2, w: 1, h: 2, invert: true },
      { id: 'g2', x: 13, y: 8, w: 1, h: 2, invert: false }
    ],
    bridges: [],
    magnets: [],
    sentinels: []
  },

  // ==================== PHASE 13 ====================
  {
    id: 13,
    tier: 3,
    name: 'Cryo-Slick Gauntlet',
    hint: 'Ice Slick strips carry momentum! Cross Barrier 1 to pulse the plunger, then loop south via Barrier 2.',
    parTime: 30,
    parPulses: 1,
    grid: [
      '####################',
      '#..........#.......#',
      '#.S.~~~~~..........#',
      '#...~~~~~.....FF...#',
      '#..........#.......#',
      '#..######..#########' ,
      '#..........#...#...#',
      '#..F.~~~~~.........#',
      '#....~~~~~.......D.#',
      '#..........#.......#',
      '#..........#...#...#',
      '####################'
    ],
    barriers: [
      { x: 11, y: 2, w: 1, h: 2, offset: 0.2, durations: { CYAN: 2.2, AMBER: 1.0, RED: 2.4 } },
      { x: 11, y: 7, w: 1, h: 2, offset: 2.8, durations: { CYAN: 2.2, AMBER: 1.0, RED: 2.4 } }
    ],
    plungers: [
      { x: 17, y: 2, mode: 'latch', targets: ['g1'] }
    ],
    gates: [
      { id: 'g1', x: 15, y: 7, w: 1, h: 3 }
    ],
    bridges: [],
    magnets: [],
    sentinels: []
  },

  // ==================== PHASE 14 ====================
  {
    id: 14,
    tier: 3,
    name: 'Dual Wing Reactor',
    hint: 'Activate BOTH North and South wing plungers to bridge the abyss and unlock the exit.',
    parTime: 34,
    parPulses: 2,
    grid: [
      '####################',
      '#.......#..X..#....#',
      '#..........X..#....#',
      '#..FF...#..X..#....#',
      '#.......#..X..#....#',
      '#.S........X.......#',
      '#..........X.......#',
      '#.......#..X..#....#',
      '#..FF...#..X..#..D.#',
      '#.......#..X..#....#',
      '#.......#..X..#....#',
      '####################'
    ],
    barriers: [
      { x: 8, y: 1, w: 1, h: 2, offset: 0.0, durations: { CYAN: 2.1, AMBER: 1.0, RED: 2.3 } },
      { x: 8, y: 9, w: 1, h: 2, offset: 2.5, durations: { CYAN: 2.1, AMBER: 1.0, RED: 2.3 } }
    ],
    plungers: [
      { x: 10, y: 2, mode: 'latch', targets: ['b1'] },
      { x: 10, y: 9, mode: 'latch', targets: ['g1'] }
    ],
    gates: [
      { id: 'g1', x: 14, y: 5, w: 1, h: 2 }
    ],
    bridges: [
      { id: 'b1', x: 11, y: 5, w: 1, h: 2 }
    ],
    magnets: [
      { x: 5.5, y: 8.5, polarity: 'repel', radius: 120, strength: 300 }
    ],
    sentinels: [
      { waypoints: [{ x: 5, y: 2 }, { x: 5, y: 5 }], speed: 120 }
    ]
  },

  // ==================== PHASE 15 ====================
  {
    id: 15,
    tier: 3,
    name: 'Phase Stabilizer',
    hint: 'The final barrier locks RED for long periods! Pulse the Stabilizer Plunger to force it CYAN.',
    parTime: 26,
    parPulses: 1,
    grid: [
      '####################',
      '#......#.....#.....#',
      '#.S....#.....#.....#',
      '#......#..F..#.....#',
      '#..##..#...........#',
      '#................D.#',
      '#..................#',
      '#..F...#.....#..F..#',
      '#......#.....#.....#',
      '#......#.....#.....#',
      '#......#.....#.....#',
      '####################'
    ],
    barriers: [
      { x: 7, y: 5, w: 1, h: 2, offset: 0.0, durations: { CYAN: 2.3, AMBER: 1.0, RED: 2.3 } },
      { id: 'barFast', x: 13, y: 4, w: 1, h: 3, offset: 2.0, durations: { CYAN: 1.1, AMBER: 0.7, RED: 4.5 } }
    ],
    plungers: [
      { x: 10, y: 9, mode: 'timed', duration: 6.5, targets: ['barFast'] }
    ],
    gates: [],
    bridges: [],
    magnets: [],
    sentinels: [
      { waypoints: [{ x: 10, y: 2 }, { x: 10, y: 7 }], speed: 135 }
    ]
  },

  // ==================== PHASE 16 ====================
  {
    id: 16,
    tier: 4,
    name: 'Magnet Matrix',
    hint: 'Attract & Repel fields alternate! Pulse the mid-chamber plunger to neutralize the exit attractor.',
    parTime: 32,
    parPulses: 1,
    grid: [
      '####################',
      '#..FFFF.....#.FFFF.#',
      '#.S................#',
      '#...........#......#',
      '#.....##....#......#',
      '#..................#',
      '#..................#',
      '#.....##....#......#',
      '#...........#....D.#',
      '#..FFFF.....#.FFFF.#',
      '#...........#......#',
      '####################'
    ],
    barriers: [
      { x: 12, y: 2, w: 1, h: 1, offset: 0.4, durations: { CYAN: 2.0, AMBER: 0.9, RED: 2.4 } },
      { x: 12, y: 5, w: 1, h: 2, offset: 2.6, durations: { CYAN: 2.0, AMBER: 0.9, RED: 2.4 } }
    ],
    plungers: [
      { x: 9, y: 6, mode: 'latch', targets: ['m3'] }
    ],
    gates: [],
    bridges: [],
    magnets: [
      { id: 'm1', x: 4.5, y: 3.5, polarity: 'repel', radius: 135, strength: 330 },
      { id: 'm2', x: 8.5, y: 8.5, polarity: 'attract', radius: 145, strength: 320 },
      { id: 'm3', x: 16.0, y: 6.0, polarity: 'attract', radius: 175, strength: 410 }
    ],
    sentinels: []
  },

  // ==================== PHASE 17 ====================
  {
    id: 17,
    tier: 4,
    name: 'Twin-Timer Relay',
    hint: 'Timer 1 opens the bridge & upper gate; sprint to Timer 2, cross the barrier, and breach the exit!',
    parTime: 32,
    parPulses: 2,
    grid: [
      '####################',
      '#......X.....#.....#',
      '#.S....X...........#',
      '#......X..F........#',
      '#......X.....#.....#',
      '#......X.....###.###',
      '#......X.....#.....#',
      '#......X..F..#.#...#',
      '#......X.....#.....#',
      '#..F...X.....#...D.#',
      '#......X.....#.#...#',
      '####################'
    ],
    barriers: [
      { x: 16, y: 5, w: 1, h: 1, offset: 1.5, durations: { CYAN: 2.2, AMBER: 0.9, RED: 2.2 } }
    ],
    plungers: [
      { x: 4, y: 2, mode: 'timed', duration: 8.0, targets: ['b1', 'g1'] },
      { x: 17, y: 2, mode: 'timed', duration: 6.5, targets: ['g2'] }
    ],
    gates: [
      { id: 'g1', x: 13, y: 2, w: 1, h: 2 },
      { id: 'g2', x: 15, y: 8, w: 1, h: 2 }
    ],
    bridges: [
      { id: 'b1', x: 7, y: 5, w: 1, h: 2 }
    ],
    magnets: [],
    sentinels: [
      { waypoints: [{ x: 10, y: 2 }, { x: 10, y: 9 }], speed: 145 }
    ]
  },

  // ==================== PHASE 18 ====================
  {
    id: 18,
    tier: 4,
    name: 'Tri-Barrier Citadel',
    hint: 'Dodge dual Sentinels on the slick perimeter, flip the East Toggle Plunger, and breach the West Gate.',
    parTime: 36,
    parPulses: 1,
    grid: [
      '####################',
      '#..~~~~.....~~~~...#',
      '#.S................#',
      '#...#####...####...#',
      '#..............#...#',
      '#........D.....#...#',
      '#..............#...#',
      '#...#####...####...#',
      '#.......F..F.......#',
      '#..~~~~......~~~~..#',
      '#..................#',
      '####################'
    ],
    barriers: [
      { x: 8, y: 1, w: 1, h: 2, offset: 0.0, durations: { CYAN: 2.0, AMBER: 0.9, RED: 2.3 } },
      { x: 7, y: 4, w: 1, h: 3, offset: 1.8, durations: { CYAN: 2.0, AMBER: 0.9, RED: 2.3 } },
      { x: 8, y: 9, w: 1, h: 2, offset: 3.4, durations: { CYAN: 2.0, AMBER: 0.9, RED: 2.3 } }
    ],
    plungers: [
      { x: 17, y: 5, mode: 'toggle', targets: ['g1'] }
    ],
    gates: [
      { id: 'g1', x: 4, y: 4, w: 1, h: 3 }
    ],
    bridges: [],
    magnets: [],
    sentinels: [
      { waypoints: [{ x: 2, y: 4 }, { x: 2, y: 9 }], speed: 140 },
      { waypoints: [{ x: 17, y: 2 }, { x: 17, y: 9 }], speed: 140 }
    ]
  },

  // ==================== PHASE 19 ====================
  {
    id: 19,
    tier: 4,
    name: 'Zero-Kelvin Labyrinth',
    hint: 'Bridge Abyss 1, cross the central barrier to unlock Bridge 2 & disable the exit attractor.',
    parTime: 38,
    parPulses: 2,
    grid: [
      '####################',
      '#.....X..#...X..#..#',
      '#.S...X..#F..X.....#',
      '#.....X..#...X.....#',
      '#.....X......X..#..#',
      '#.....X......X..#D.#',
      '#..F..X......X..#..#',
      '#.....X..#F..X..#..#',
      '#.....X..#...X..#..#',
      '#.....X..#...X..#..#',
      '#.....X..#...X..#..#',
      '####################'
    ],
    barriers: [
      { x: 9, y: 4, w: 1, h: 3, offset: 0.5, durations: { CYAN: 1.9, AMBER: 0.9, RED: 2.4 } },
      { x: 16, y: 2, w: 1, h: 2, offset: 2.4, durations: { CYAN: 1.9, AMBER: 0.9, RED: 2.4 } }
    ],
    plungers: [
      { x: 3, y: 9, mode: 'latch', targets: ['b1'] },
      { x: 11, y: 9, mode: 'latch', targets: ['b2', 'm2'] }
    ],
    gates: [],
    bridges: [
      { id: 'b1', x: 6, y: 4, w: 1, h: 2 },
      { id: 'b2', x: 13, y: 7, w: 1, h: 2 }
    ],
    magnets: [
      { id: 'm1', x: 4.0, y: 4.5, polarity: 'repel', radius: 120, strength: 300 },
      { id: 'm2', x: 16.5, y: 7.5, polarity: 'attract', radius: 165, strength: 390 }
    ],
    sentinels: [
      { waypoints: [{ x: 11, y: 2 }, { x: 11, y: 6 }], speed: 145 },
      { waypoints: [{ x: 15, y: 3 }, { x: 15, y: 9 }], speed: 145 }
    ]
  },

  // ==================== PHASE 20 ====================
  {
    id: 20,
    tier: 4,
    name: 'Core Solenoid Overdrive',
    hint: 'FINAL PHASE: Bridge the abyss, pulse the upper-right timer to stabilize the barrier & open the core!',
    parTime: 46,
    parPulses: 2,
    grid: [
      '####################',
      '#....#..X..#..#....#',
      '#.S..#..X..#F.#....#',
      '#.......X.....#....#',
      '#.......X.....#....#',
      '#....#..X..#.......#',
      '#....#..X..#.......#',
      '#..F.#..X..#~~~#####' ,
      '#....#..X..#~~.....#',
      '#....#..X..#.....D.#',
      '#....#..X..#..#....#',
      '####################'
    ],
    barriers: [
      { x: 5, y: 3, w: 1, h: 2, offset: 0.0, durations: { CYAN: 2.0, AMBER: 0.9, RED: 2.3 } },
      { x: 11, y: 3, w: 1, h: 2, offset: 1.5, durations: { CYAN: 1.9, AMBER: 0.9, RED: 2.3 } },
      { id: 'barFinal', x: 14, y: 5, w: 1, h: 2, offset: 2.2, durations: { CYAN: 1.4, AMBER: 0.8, RED: 3.4 } }
    ],
    plungers: [
      { x: 7, y: 9, mode: 'latch', targets: ['b1', 'm1'] },
      { x: 17, y: 2, mode: 'timed', duration: 8.5, targets: ['g1', 'barFinal'] }
    ],
    gates: [
      { id: 'g1', x: 14, y: 8, w: 1, h: 2 }
    ],
    bridges: [
      { id: 'b1', x: 8, y: 5, w: 1, h: 2 }
    ],
    magnets: [
      { id: 'm1', x: 10.5, y: 5.5, polarity: 'repel', radius: 130, strength: 330 }
    ],
    sentinels: [
      { waypoints: [{ x: 6, y: 3 }, { x: 6, y: 8 }], speed: 145 },
      { waypoints: [{ x: 16, y: 8 }, { x: 16, y: 10 }], speed: 120 }
    ]
  }
];
