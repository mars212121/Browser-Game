import { getDungeon, PUZZLE_ENCOUNTERS } from '../data/dungeons.js';
import { MONSTERS } from '../data/monsters.js';

const VOID_DETECT_AFFINITIES = new Set(['sandsight', 'fey_step', 'void_touch']);

const COL_X = [0.10, 0.30, 0.53, 0.74, 0.90];

const COMBAT_LABELS = ['Population Zone', 'Main Drift', 'Flank Gallery'];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function pickRandom(list, rng) {
  if (!Array.isArray(list) || list.length === 0) return null;
  const idx = Math.min(list.length - 1, Math.floor(rng() * list.length));
  return list[idx];
}

function rowPositions(count) {
  if (count <= 1) return [0.50];
  if (count === 2) return [0.30, 0.70];
  if (count === 3) return [0.20, 0.50, 0.80];
  if (count === 4) return [0.15, 0.38, 0.62, 0.85];
  const step = 0.74 / (count - 1);
  return Array.from({ length: count }, (_, i) => Number((0.13 + i * step).toFixed(3)));
}

function hasEvolvMonster(monsterIds) {
  if (!Array.isArray(monsterIds) || monsterIds.length === 0) return false;
  return monsterIds.some((id) => {
    const monster = MONSTERS[id];
    return Boolean(
      monster &&
      Array.isArray(monster.behaviors) &&
      monster.behaviors.includes('[EVOLV]')
    );
  });
}

export function canPlayerDetectVoid(player) {
  if (!player) return false;

  const jobId = player.jobId || player.job;
  if (jobId === 'cartographer') return true;
  if ((player.tierIndex ?? 0) >= 2) return true;
  if ((player.perceptionMeters ?? 0) >= 100) return true;

  if (player.affinityId && VOID_DETECT_AFFINITIES.has(player.affinityId)) {
    return true;
  }

  if (Array.isArray(player.affinities)) {
    return player.affinities.some((entry) => {
      const affId = typeof entry === 'string' ? entry : entry?.id;
      return VOID_DETECT_AFFINITIES.has(affId);
    });
  }

  return false;
}

function computeCanonFloorNumber(stepIndex, surveySteps, totalCanonFloors) {
  if (surveySteps <= 1 || stepIndex >= surveySteps - 1) {
    return totalCanonFloors;
  }
  if (stepIndex <= 0) {
    return 1;
  }
  const ratio = stepIndex / (surveySteps - 1);
  return Math.max(1, Math.min(totalCanonFloors, Math.round(1 + ratio * (totalCanonFloors - 1))));
}

function pickPuzzleId(isEchoFloor, usedIds, rng) {
  if (isEchoFloor && !usedIds.has('echo_mirror_door')) {
    const mirror = PUZZLE_ENCOUNTERS.find((p) => p.id === 'echo_mirror_door');
    if (mirror) {
      usedIds.add(mirror.id);
      return mirror.id;
    }
  }
  const candidates = PUZZLE_ENCOUNTERS.filter((p) => !usedIds.has(p.id));
  const pool = candidates.length > 0 ? candidates : PUZZLE_ENCOUNTERS;
  const picked = pickRandom(pool, rng);
  if (picked) usedIds.add(picked.id);
  return picked ? picked.id : null;
}

function createNode({
  id,
  col,
  row,
  x,
  y,
  type,
  label,
  visited = false,
  cleared = false,
  hidden = false,
  locked = true,
  monsterIds = [],
  puzzleId = null,
  mutated = false,
  echoVariant = false
}) {
  return {
    id,
    col,
    row,
    x: Number(clamp(x, 0.08, 0.92).toFixed(3)),
    y: Number(clamp(y, 0.08, 0.92).toFixed(3)),
    type,
    label,
    visited,
    cleared,
    hidden,
    locked,
    nextIds: [],
    prereqIds: [],
    monsterIds,
    puzzleId,
    mutated,
    echoVariant,
    lootFound: false
  };
}

export function generateDungeonFloor(
  dungeonId,
  stepIndex = 0,
  player = null,
  isConfluence = false,
  rng = Math.random
) {
  const dungeon = getDungeon(dungeonId);
  if (!dungeon) {
    throw new Error(`Unknown dungeonId: ${dungeonId}`);
  }

  const totalSteps = dungeon.surveySteps;
  const clampedStep = clamp(Math.floor(stepIndex || 0), 0, Math.max(0, totalSteps - 1));
  const isFinalStep = clampedStep === totalSteps - 1;
  const canonFloorNumber = computeCanonFloorNumber(clampedStep, totalSteps, dungeon.totalCanonFloors);

  const isHighVariance = Array.isArray(dungeon.flags) && dungeon.flags.includes('[HIGH VARIANCE]');
  const isEchoFloor =
    (dungeon.grade === 'Black' || dungeon.grade === 'Obsidian') &&
    clampedStep > 0 &&
    clampedStep < totalSteps - 1 &&
    rng() < 0.35;

  const confluenceActive = Boolean(isConfluence);
  const canDetectVoid = canPlayerDetectVoid(player);
  const prefix = `f${clampedStep}`;

  const nodes = [];
  const edges = [];
  const edgeKeys = new Set();
  const usedPuzzleIds = new Set();

  function addEdge(fromNode, toNode) {
    const key = `${fromNode.id}->${toNode.id}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    fromNode.nextIds.push(toNode.id);
    toNode.prereqIds.push(fromNode.id);
    edges.push({ from: fromNode.id, to: toNode.id });
  }

  function jitterX(baseX) {
    if (!isHighVariance) return baseX;
    return clamp(baseX + (rng() - 0.5) * 0.04, 0.08, 0.92);
  }

  function jitterY(baseY) {
    if (!isHighVariance) return baseY;
    return clamp(baseY + (rng() - 0.5) * 0.04, 0.09, 0.91);
  }

  // Column 0: Entry Corridor
  const entryNode = createNode({
    id: `${prefix}_entry`,
    col: 0,
    row: 0,
    x: COL_X[0],
    y: 0.50,
    type: 'entry',
    label: 'Entry Corridor',
    visited: true,
    cleared: true,
    hidden: false,
    locked: false
  });
  nodes.push(entryNode);

  // Column 1: Branching combat population zones (2 or 3 rooms, immediately enterable from Entry)
  const col1Count = isHighVariance ? (rng() < 0.65 ? 3 : 2) : (rng() < 0.45 ? 3 : 2);
  const col1Ys = rowPositions(col1Count);
  const col1Nodes = [];
  const echoedEncounter = isEchoFloor ? [...(pickRandom(dungeon.encounterPools, rng) || [])] : null;

  for (let row = 0; row < col1Count; row++) {
    const squad = echoedEncounter && row < 2
      ? [...echoedEncounter]
      : [...(pickRandom(dungeon.encounterPools, rng) || [])];
    const combatNode = createNode({
      id: `${prefix}_c1_${row}`,
      col: 1,
      row,
      x: jitterX(COL_X[1]),
      y: jitterY(col1Ys[row]),
      type: 'combat',
      label: isEchoFloor ? 'Echo Zone' : COMBAT_LABELS[row % COMBAT_LABELS.length],
      locked: false,
      monsterIds: squad,
      mutated: confluenceActive && hasEvolvMonster(squad),
      echoVariant: isEchoFloor
    });
    col1Nodes.push(combatNode);
    nodes.push(combatNode);
    addEdge(entryNode, combatNode);
  }

  // Column 2: Subchamber + optional Puzzle + optional Safe Room + Void Space (3 or 4 rooms)
  const col2Specs = [];

  // Mandatory Subchamber (tougher guard / resource cache)
  const subSquad = [...(pickRandom(dungeon.subchamberPools, rng) || [])];
  col2Specs.push({
    key: 'sub',
    type: 'subchamber',
    label: isEchoFloor ? 'Echo Subchamber' : 'Resource Subchamber',
    monsterIds: subSquad,
    puzzleId: null,
    mutated: confluenceActive && hasEvolvMonster(subSquad),
    echoVariant: isEchoFloor,
    hidden: false
  });

  // Optional Puzzle Chamber (high probability; fallback to secondary combat zone)
  const spawnPuzzle = isEchoFloor || rng() < 0.78;
  if (spawnPuzzle) {
    col2Specs.push({
      key: 'puz',
      type: 'puzzle',
      label: 'Puzzle Chamber',
      monsterIds: [],
      puzzleId: pickPuzzleId(isEchoFloor, usedPuzzleIds, rng),
      mutated: false,
      echoVariant: isEchoFloor,
      hidden: false
    });
  } else {
    const midSquad = [...(pickRandom(dungeon.encounterPools, rng) || [])];
    col2Specs.push({
      key: 'c2',
      type: 'combat',
      label: isEchoFloor ? 'Echo Gallery' : 'Deep Population Zone',
      monsterIds: midSquad,
      puzzleId: null,
      mutated: confluenceActive && hasEvolvMonster(midSquad),
      echoVariant: isEchoFloor,
      hidden: false
    });
  }

  // Optional Safe Room (guaranteed on deeper steps or High Variance; probabilistic on step 0)
  const spawnSafeRoom = clampedStep > 0 || isHighVariance || rng() < 0.65;
  if (spawnSafeRoom) {
    col2Specs.push({
      key: 'safe',
      type: 'safe_room',
      label: 'Safe Room',
      monsterIds: [],
      puzzleId: null,
      mutated: false,
      echoVariant: false,
      hidden: false
    });
  }

  // Hidden Void Space (revealed upfront by Cartographer / Aura Sense / Perception >= 100 / Void-sensing Affinities)
  col2Specs.push({
    key: 'void',
    type: 'void_space',
    label: 'Void Space',
    monsterIds: [],
    puzzleId: null,
    mutated: false,
    echoVariant: false,
    hidden: !canDetectVoid
  });

  // Shuffle visible Col 2 vertical order slightly on High Variance while keeping Void Space on an outer lane
  const voidSpec = col2Specs.pop();
  if (isHighVariance && col2Specs.length > 1 && rng() < 0.5) {
    col2Specs.reverse();
  }
  if (isHighVariance && rng() < 0.4) {
    col2Specs.unshift(voidSpec);
  } else {
    col2Specs.push(voidSpec);
  }

  const col2Ys = rowPositions(col2Specs.length);
  const col2Nodes = col2Specs.map((spec, row) => {
    const node = createNode({
      id: `${prefix}_c2_${spec.key}`,
      col: 2,
      row,
      x: jitterX(COL_X[2]),
      y: jitterY(col2Ys[row]),
      type: spec.type,
      label: spec.label,
      hidden: spec.hidden,
      locked: true,
      monsterIds: spec.monsterIds,
      puzzleId: spec.puzzleId,
      mutated: spec.mutated,
      echoVariant: spec.echoVariant
    });
    nodes.push(node);
    return node;
  });

  // Wire Col 1 -> Col 2 edges cleanly (minimize crossings; keep every node connected)
  const nonVoidCol2 = col2Nodes.filter((n) => n.type !== 'void_space');
  const voidNode = col2Nodes.find((n) => n.type === 'void_space');

  // Connect every visible Col 2 node to its vertically closest Col 1 node
  for (const target of nonVoidCol2) {
    let closest = col1Nodes[0];
    let bestDist = Math.abs(target.y - closest.y);
    for (let i = 1; i < col1Nodes.length; i++) {
      const dist = Math.abs(target.y - col1Nodes[i].y);
      if (dist < bestDist) {
        bestDist = dist;
        closest = col1Nodes[i];
      }
    }
    addEdge(closest, target);
  }

  // Ensure every Col 1 node has at least one visible Col 2 exit
  for (const src of col1Nodes) {
    if (src.nextIds.length === 0) {
      let closest = nonVoidCol2[0];
      let bestDist = Math.abs(src.y - closest.y);
      for (let i = 1; i < nonVoidCol2.length; i++) {
        const dist = Math.abs(src.y - nonVoidCol2[i].y);
        if (dist < bestDist) {
          bestDist = dist;
          closest = nonVoidCol2[i];
        }
      }
      addEdge(src, closest);
    }
  }

  // Add one clean cross-lane branch between Col 1 and Col 2 for tactical pathing choice
  if (col1Nodes.length >= 2 && nonVoidCol2.length >= 2) {
    const crossFrom = col1Nodes[0];
    const crossTo = nonVoidCol2[Math.min(1, nonVoidCol2.length - 1)];
    addEdge(crossFrom, crossTo);
    if (isHighVariance && col1Nodes.length >= 2) {
      addEdge(col1Nodes[col1Nodes.length - 1], nonVoidCol2[0]);
    }
  }

  // Connect Void Space from its nearest single Col 1 combat room (adjacent wall seam)
  if (voidNode) {
    let closest = col1Nodes[0];
    let bestDist = Math.abs(voidNode.y - closest.y);
    for (let i = 1; i < col1Nodes.length; i++) {
      const dist = Math.abs(voidNode.y - col1Nodes[i].y);
      if (dist < bestDist) {
        bestDist = dist;
        closest = col1Nodes[i];
      }
    }
    addEdge(closest, voidNode);
  }

  // Column 3: Floor Boss (locked until at least one prerequisite leading into it is cleared)
  const bossSquad = [...(pickRandom(dungeon.bossPool, rng) || [])];
  const bossNode = createNode({
    id: `${prefix}_boss`,
    col: 3,
    row: 0,
    x: COL_X[3],
    y: 0.50,
    type: 'boss',
    label: isEchoFloor ? 'Echo Floor Boss' : 'Floor Boss',
    locked: true,
    monsterIds: bossSquad,
    mutated: confluenceActive && hasEvolvMonster(bossSquad),
    echoVariant: isEchoFloor
  });
  nodes.push(bossNode);

  for (const col2Node of col2Nodes) {
    addEdge(col2Node, bossNode);
  }

  // Column 4: Descent Point (non-final steps) OR Core Chamber (final step)
  const finalSquad = isFinalStep
    ? [...(pickRandom(dungeon.coreGuardianPool, rng) || [])]
    : [];
  const finalNode = createNode({
    id: isFinalStep ? `${prefix}_core` : `${prefix}_descent`,
    col: 4,
    row: 0,
    x: COL_X[4],
    y: 0.50,
    type: isFinalStep ? 'core_chamber' : 'descent',
    label: isFinalStep ? 'Core Chamber' : 'Descent Point',
    locked: true,
    monsterIds: finalSquad,
    mutated: isFinalStep && confluenceActive && hasEvolvMonster(finalSquad),
    echoVariant: false
  });
  nodes.push(finalNode);
  addEdge(bossNode, finalNode);

  return {
    dungeonId: dungeon.id,
    stepIndex: clampedStep,
    totalSteps,
    canonFloorNumber,
    isHighVariance,
    isEchoFloor,
    isConfluence: confluenceActive,
    nodes,
    edges,
    currentNodeId: entryNode.id
  };
}

export function generateDungeonRun(
  dungeonId,
  player = null,
  isConfluence = false,
  rng = Math.random
) {
  const dungeon = getDungeon(dungeonId);
  if (!dungeon) {
    throw new Error(`Unknown dungeonId: ${dungeonId}`);
  }

  return {
    dungeonId: dungeon.id,
    currentStep: 0,
    totalSteps: dungeon.surveySteps,
    floorMap: generateDungeonFloor(dungeon.id, 0, player, isConfluence, rng),
    coreStatus: 'intact',
    collapsed: false,
    roomsCleared: 0,
    lootLog: []
  };
}

export function unlockConnectedNodes(floorMap, clearedNodeId, player = null) {
  if (!floorMap || !Array.isArray(floorMap.nodes)) {
    return floorMap;
  }

  const byId = new Map(floorMap.nodes.map((node) => [node.id, node]));
  const clearedNode = byId.get(clearedNodeId);
  if (!clearedNode) {
    return floorMap;
  }

  clearedNode.visited = true;
  clearedNode.cleared = true;
  clearedNode.locked = false;
  floorMap.currentNodeId = clearedNode.id;

  // If the player now has Void detection (Cartographer / Aura Sense / Perception), reveal Void Spaces
  if (canPlayerDetectVoid(player)) {
    for (const node of floorMap.nodes) {
      if (node.type === 'void_space') {
        node.hidden = false;
      }
    }
  }

  for (const nextId of clearedNode.nextIds) {
    const nextNode = byId.get(nextId);
    if (!nextNode) continue;

    if (nextNode.type === 'void_space') {
      nextNode.hidden = false;
      nextNode.locked = false;
    } else if (nextNode.type === 'boss') {
      const hasClearedPrereq = nextNode.prereqIds.some((pid) => byId.get(pid)?.cleared);
      if (hasClearedPrereq) {
        nextNode.locked = false;
      }
    } else if (nextNode.type === 'descent' || nextNode.type === 'core_chamber') {
      const bossCleared = nextNode.prereqIds.every((pid) => byId.get(pid)?.cleared);
      if (bossCleared) {
        nextNode.locked = false;
      }
    } else {
      nextNode.locked = false;
    }
  }

  return floorMap;
}

export function canEnterNode(floorMap, nodeId) {
  if (!floorMap || !Array.isArray(floorMap.nodes)) return false;

  const byId = new Map(floorMap.nodes.map((node) => [node.id, node]));
  const target = byId.get(nodeId);
  if (!target) return false;
  if (target.locked || target.hidden) return false;
  if (floorMap.currentNodeId === target.id) return true;

  return floorMap.nodes.some(
    (node) => node.cleared && Array.isArray(node.nextIds) && node.nextIds.includes(target.id)
  );
}
