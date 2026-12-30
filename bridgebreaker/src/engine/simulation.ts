import {
  applyGateOperation,
  clamp,
  clampBridgeX,
  clampSquad,
  computeVolley,
  formatGateLabel,
  getBountyMultiplier,
  getSquadVisualRadius,
  isGatePositive,
  shootGate,
} from './math';
import { buildStageBlueprint } from './spawner';
import {
  BRIDGE_LEFT,
  BRIDGE_RIGHT,
  BRIDGE_WIDTH,
  PLAYER_Y,
  SCROLL_SPEED,
  WEAPONS,
  WORLD_WIDTH,
  type EnemyEntity,
  type GameState,
  type InputState,
  type SpawnEvent,
  type UpgradeLevels,
} from './types';

const PLAYER_STRAFE_SPEED = 360;
const GATE_HEIGHT = 48;
const MAX_ACTIVE_BULLETS = 180;
const MAX_ACTIVE_PARTICLES = 120;

export function createInitialState(stage: number, upgrades: UpgradeLevels): GameState {
  const safeStage = Math.max(1, Math.floor(stage));
  const blueprint = buildStageBlueprint(safeStage);

  return {
    phase: 'playing',
    stage: safeStage,
    distance: 0,
    stageLength: blueprint.stageLength,
    squadX: WORLD_WIDTH / 2,
    squadCount: clampSquad(1 + upgrades.startSquad),
    weapon: 'rifle',
    fireCooldown: 0,
    runScrap: 0,
    kills: 0,
    shakeTime: 0,
    shakeIntensity: 0,
    muzzleFlash: 0,
    tickCount: 0,
    nextEntityId: 1,
    nextPairId: 1,
    bossSpawned: false,
    upgrades: { ...upgrades },
    spawnEvents: blueprint.events,
    nextSpawnIndex: 0,
    gates: [],
    crates: [],
    enemies: [],
    bullets: [],
    particles: [],
    floatingTexts: [],
    soundQueue: [],
  };
}

function addFloatingText(state: GameState, x: number, y: number, text: string, color: string): void {
  state.floatingTexts.push({
    x,
    y,
    text,
    color,
    life: 0.75,
    maxLife: 0.75,
  });
}

function addBurstParticles(
  state: GameState,
  x: number,
  y: number,
  color: string,
  count: number,
): void {
  for (let i = 0; i < count; i += 1) {
    if (state.particles.length >= MAX_ACTIVE_PARTICLES) {
      state.particles.shift();
    }
    const angle = ((state.tickCount * 19 + i * 71) % 360) * (Math.PI / 180);
    const speed = 60 + ((state.tickCount * 13 + i * 37) % 130);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.35,
      maxLife: 0.35,
      color,
      size: 2.5 + (i % 3),
    });
  }
}

function triggerShake(state: GameState, duration: number, intensity: number): void {
  state.shakeTime = Math.max(state.shakeTime, duration);
  state.shakeIntensity = Math.max(state.shakeIntensity, intensity);
}

function materializeSpawn(state: GameState, event: SpawnEvent): void {
  switch (event.kind) {
    case 'gatePair': {
      const pairId = state.nextPairId++;
      const halfWidth = BRIDGE_WIDTH / 2;
      state.gates.push(
        {
          id: state.nextEntityId++,
          pairId,
          x: BRIDGE_LEFT + 4,
          y: -50,
          width: halfWidth - 8,
          height: GATE_HEIGHT,
          op: event.left.op,
          value: event.left.value,
          hitsPerIncrement: event.left.hitsPerIncrement,
          hitProgress: 0,
          consumed: false,
        },
        {
          id: state.nextEntityId++,
          pairId,
          x: BRIDGE_LEFT + halfWidth + 4,
          y: -50,
          width: halfWidth - 8,
          height: GATE_HEIGHT,
          op: event.right.op,
          value: event.right.value,
          hitsPerIncrement: event.right.hitsPerIncrement,
          hitProgress: 0,
          consumed: false,
        },
      );
      break;
    }

    case 'crate': {
      const x = BRIDGE_LEFT + event.laneRatio * BRIDGE_WIDTH;
      state.crates.push({
        id: state.nextEntityId++,
        x: clampBridgeX(x, 32),
        y: -45,
        radius: 24,
        hp: event.hp,
        maxHp: event.hp,
        rewardWeapon: event.rewardWeapon,
        scrapReward: event.scrapReward,
        hitFlash: 0,
      });
      break;
    }

    case 'wave': {
      const centerX = BRIDGE_LEFT + event.centerRatio * BRIDGE_WIDTH;
      for (let i = 0; i < event.count; i += 1) {
        const col = (i % 5) - 2;
        const row = Math.floor(i / 5);
        const runnerHp = Math.round(22 * event.hpScale);
        state.enemies.push({
          id: state.nextEntityId++,
          kind: 'runner',
          x: clampBridgeX(centerX + col * 24, 18),
          y: -35 - row * 28,
          radius: 11,
          hp: runnerHp,
          maxHp: runnerHp,
          speed: 145 + (state.stage - 1) * 6,
          squadDamage: 1,
          scrapValue: 3,
          hitFlash: 0,
          attackCooldown: 0,
        });
      }

      for (let b = 0; b < event.bruiserCount; b += 1) {
        const bruiserHp = Math.round(95 * event.hpScale);
        const offset = (b - (event.bruiserCount - 1) / 2) * 44;
        state.enemies.push({
          id: state.nextEntityId++,
          kind: 'bruiser',
          x: clampBridgeX(centerX + offset, 24),
          y: -60 - b * 14,
          radius: 17,
          hp: bruiserHp,
          maxHp: bruiserHp,
          speed: 115 + (state.stage - 1) * 4,
          squadDamage: 3,
          scrapValue: 10,
          hitFlash: 0,
          attackCooldown: 0,
        });
      }
      break;
    }

    case 'boss': {
      state.bossSpawned = true;
      state.enemies.push({
        id: state.nextEntityId++,
        kind: 'boss',
        x: WORLD_WIDTH / 2,
        y: -75,
        radius: 38,
        hp: event.bossHp,
        maxHp: event.bossHp,
        speed: 78 + Math.min(25, (state.stage - 1) * 4),
        squadDamage: Math.max(4, 2 + state.stage * 2),
        scrapValue: 90 + state.stage * 35,
        hitFlash: 0,
        attackCooldown: 0,
      });

      for (let i = 0; i < event.escortCount; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        const rank = Math.floor(i / 2);
        const escortHp = Math.round(28 * (1 + (state.stage - 1) * 0.3));
        state.enemies.push({
          id: state.nextEntityId++,
          kind: 'runner',
          x: clampBridgeX(WORLD_WIDTH / 2 + side * (58 + (rank % 3) * 22), 18),
          y: -45 - rank * 24,
          radius: 11,
          hp: escortHp,
          maxHp: escortHp,
          speed: 140,
          squadDamage: 1,
          scrapValue: 4,
          hitFlash: 0,
          attackCooldown: 0,
        });
      }
      break;
    }
  }
}

function fireWeaponVolley(state: GameState): void {
  const volley = computeVolley(state.squadCount, state.weapon, state.upgrades);
  const weapon = WEAPONS[state.weapon];
  const spreadWidth = Math.min(54, (volley.streams - 1) * 14);

  for (let s = 0; s < volley.streams; s += 1) {
    const streamOffset =
      volley.streams === 1 ? 0 : -spreadWidth / 2 + (s / (volley.streams - 1)) * spreadWidth;
    const originX = clampBridgeX(state.squadX + streamOffset, 12);

    for (let p = 0; p < volley.pelletsPerStream; p += 1) {
      if (state.bullets.length >= MAX_ACTIVE_BULLETS) {
        state.bullets.shift();
      }
      const pelletFrac =
        volley.pelletsPerStream === 1 ? 0 : p / (volley.pelletsPerStream - 1) - 0.5;
      const jitter =
        weapon.pellets === 1 && weapon.spreadRad > 0
          ? (((state.tickCount + s * 7) % 5) - 2) * (weapon.spreadRad / 4)
          : 0;
      const angle = -Math.PI / 2 + pelletFrac * weapon.spreadRad + jitter;

      state.bullets.push({
        id: state.nextEntityId++,
        x: originX,
        y: PLAYER_Y - 18,
        vx: Math.cos(angle) * weapon.bulletSpeed,
        vy: Math.sin(angle) * weapon.bulletSpeed,
        damage: volley.damagePerBullet,
        pierceLeft: weapon.pierce,
        color: weapon.color,
        hitIds: [],
      });
    }
  }

  state.fireCooldown = volley.fireInterval;
  state.muzzleFlash = 0.05;
  state.soundQueue.push('shoot');
}

function awardScrap(state: GameState, baseAmount: number): number {
  const gained = Math.max(1, Math.round(baseAmount * getBountyMultiplier(state.upgrades)));
  state.runScrap += gained;
  return gained;
}

function handleEnemyKilled(state: GameState, enemy: EnemyEntity): void {
  state.kills += 1;
  const scrap = awardScrap(state, enemy.scrapValue);
  addBurstParticles(
    state,
    enemy.x,
    enemy.y,
    enemy.kind === 'boss' ? '#facc15' : enemy.kind === 'bruiser' ? '#fb7185' : '#f43f5e',
    enemy.kind === 'boss' ? 28 : 8,
  );

  if (enemy.kind === 'boss') {
    const clearBonus = awardScrap(state, 80 + state.stage * 40);
    addFloatingText(state, enemy.x, enemy.y - 20, `BOSS DOWN +${scrap + clearBonus}`, '#facc15');
    triggerShake(state, 0.35, 10);
    state.soundQueue.push('bossKill', 'victory');

    // Clear remaining escorts on boss defeat so victory is clean and immediate.
    for (const remaining of state.enemies) {
      if (remaining.id !== enemy.id && remaining.hp > 0) {
        remaining.hp = 0;
        state.kills += 1;
        awardScrap(state, remaining.scrapValue);
        addBurstParticles(state, remaining.x, remaining.y, '#fb7185', 5);
      }
    }
    state.phase = 'victory';
  } else {
    state.soundQueue.push('enemyKill');
  }
}

export function stepSimulation(state: GameState, dt: number, input: InputState): void {
  state.soundQueue.length = 0;

  if (state.phase !== 'playing') {
    return;
  }

  state.tickCount += 1;
  state.shakeTime = Math.max(0, state.shakeTime - dt);
  state.muzzleFlash = Math.max(0, state.muzzleFlash - dt);

  // 1. Movement
  const visualRadius = getSquadVisualRadius(state.squadCount);
  const wallMargin = Math.min(46, Math.max(20, visualRadius * 0.7));

  if (input.pointerActive) {
    const desired = clampBridgeX(input.pointerWorldX, wallMargin);
    const maxStep = PLAYER_STRAFE_SPEED * 2.4 * dt;
    const delta = desired - state.squadX;
    state.squadX = clampBridgeX(state.squadX + clamp(delta, -maxStep, maxStep), wallMargin);
  } else if (input.moveAxis !== 0) {
    state.squadX = clampBridgeX(
      state.squadX + input.moveAxis * PLAYER_STRAFE_SPEED * dt,
      wallMargin,
    );
  }

  // 2. Stage Scroll & Spawns (pause bridge scrolling once boss is active)
  if (!state.bossSpawned) {
    state.distance = Math.min(state.stageLength, state.distance + SCROLL_SPEED * dt);
  }

  while (state.nextSpawnIndex < state.spawnEvents.length) {
    const nextEvent = state.spawnEvents[state.nextSpawnIndex];
    if (!nextEvent || nextEvent.triggerDistance > state.distance) {
      break;
    }
    materializeSpawn(state, nextEvent);
    state.nextSpawnIndex += 1;
  }

  // 3. Auto-Fire
  state.fireCooldown -= dt;
  if (state.fireCooldown <= 0 && state.squadCount > 0) {
    fireWeaponVolley(state);
  }

  // 4. Advance Bullets & Resolve Bullet Collisions
  for (const bullet of state.bullets) {
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;

    if (bullet.y < -40 || bullet.x < BRIDGE_LEFT - 10 || bullet.x > BRIDGE_RIGHT + 10) {
      bullet.pierceLeft = 0;
      continue;
    }

    // Bullets vs Shootable Math Gates
    for (const gate of state.gates) {
      if (gate.consumed || gate.y >= PLAYER_Y - 18) continue;
      if (gate.op !== 'add' && gate.op !== 'sub') continue;

      const withinX = bullet.x >= gate.x && bullet.x <= gate.x + gate.width;
      const withinY =
        bullet.y >= gate.y - gate.height / 2 && bullet.y <= gate.y + gate.height / 2;

      if (withinX && withinY) {
        const result = shootGate(gate, 1);
        bullet.pierceLeft = 0;
        addBurstParticles(state, bullet.x, gate.y + gate.height / 2, '#38bdf8', 2);
        if (result.flippedToPositive) {
          addFloatingText(state, gate.x + gate.width / 2, gate.y - 12, 'FLIPPED!', '#38bdf8');
          state.soundQueue.push('gateFlip');
        }
        break;
      }
    }

    if (bullet.pierceLeft <= 0) continue;

    // Bullets vs Weapon Crates
    for (const crate of state.crates) {
      if (crate.hp <= 0) continue;
      const dx = bullet.x - crate.x;
      const dy = bullet.y - crate.y;
      const hitDist = crate.radius + 5;
      if (dx * dx + dy * dy <= hitDist * hitDist) {
        crate.hp -= bullet.damage;
        crate.hitFlash = 0.08;
        bullet.pierceLeft -= 1;

        if (crate.hp <= 0) {
          state.weapon = crate.rewardWeapon;
          awardScrap(state, crate.scrapReward);
          addBurstParticles(state, crate.x, crate.y, WEAPONS[crate.rewardWeapon].color, 14);
          addFloatingText(
            state,
            crate.x,
            crate.y - 16,
            `${WEAPONS[crate.rewardWeapon].name}!`,
            WEAPONS[crate.rewardWeapon].color,
          );
          triggerShake(state, 0.14, 4);
          state.soundQueue.push('crateBreak');
        }
        if (bullet.pierceLeft <= 0) break;
      }
    }

    if (bullet.pierceLeft <= 0) continue;

    // Bullets vs Enemies
    for (const enemy of state.enemies) {
      if (enemy.hp <= 0 || bullet.hitIds.includes(enemy.id)) continue;
      const dx = bullet.x - enemy.x;
      const dy = bullet.y - enemy.y;
      const hitDist = enemy.radius + 5;
      if (dx * dx + dy * dy <= hitDist * hitDist) {
        enemy.hp -= bullet.damage;
        enemy.hitFlash = 0.07;
        bullet.hitIds.push(enemy.id);
        bullet.pierceLeft -= 1;

        if (enemy.hp <= 0) {
          handleEnemyKilled(state, enemy);
        }
        if (bullet.pierceLeft <= 0 || state.phase !== 'playing') break;
      }
    }
  }

  // 5. Advance Gates & Resolve Squad Gate Entry (Pair-Locked)
  const halfGap = 4;
  for (const gate of state.gates) {
    gate.y += SCROLL_SPEED * dt;
    if (gate.consumed) continue;

    const intersectsY =
      gate.y + gate.height / 2 >= PLAYER_Y - 14 && gate.y - gate.height / 2 <= PLAYER_Y + 14;
    const intersectsX =
      state.squadX >= gate.x - halfGap && state.squadX <= gate.x + gate.width + halfGap;

    if (intersectsY && intersectsX) {
      const before = state.squadCount;
      state.squadCount = applyGateOperation(before, gate.op, gate.value);
      const label = formatGateLabel(gate.op, gate.value);
      const positive = isGatePositive(gate.op);

      for (const sibling of state.gates) {
        if (sibling.pairId === gate.pairId) {
          sibling.consumed = true;
        }
      }

      addFloatingText(
        state,
        state.squadX,
        PLAYER_Y - 38,
        `${label} (${state.squadCount})`,
        positive ? '#38bdf8' : '#f43f5e',
      );
      addBurstParticles(state, state.squadX, PLAYER_Y, positive ? '#38bdf8' : '#f43f5e', 12);
      state.soundQueue.push(positive ? 'gatePositive' : 'gateNegative');

      if (!positive) {
        triggerShake(state, 0.16, 5);
      }
    }
  }

  // 6. Advance Crates (unbroken crates collide & deal minor knock damage if rammed)
  for (const crate of state.crates) {
    crate.y += SCROLL_SPEED * dt;
    crate.hitFlash = Math.max(0, crate.hitFlash - dt);
    if (crate.hp <= 0) continue;

    const dx = crate.x - state.squadX;
    const dy = crate.y - PLAYER_Y;
    const hitDist = crate.radius + 16;
    if (dx * dx + dy * dy <= hitDist * hitDist) {
      crate.hp = 0;
      state.squadCount = clampSquad(state.squadCount - 1);
      triggerShake(state, 0.12, 4);
      addFloatingText(state, state.squadX, PLAYER_Y - 26, '-1', '#fb7185');
      state.soundQueue.push('playerHit');
    }
  }

  // 7. Advance Enemies & Resolve Squad Collisions / Breaches
  if (state.phase === 'playing') {
    for (const enemy of state.enemies) {
      if (enemy.hp <= 0) continue;
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
      enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt);

      if (enemy.kind === 'boss') {
        // Boss advances to engagement line and tracks squadX so it cannot be bypassed.
        const engageY = PLAYER_Y - 95;
        if (enemy.y < engageY) {
          enemy.y = Math.min(engageY, enemy.y + enemy.speed * dt);
        }
        const trackDelta = state.squadX - enemy.x;
        enemy.x = clampBridgeX(enemy.x + clamp(trackDelta, -90 * dt, 90 * dt), 44);

        if (enemy.y >= engageY - 4 && enemy.attackCooldown <= 0) {
          state.squadCount = clampSquad(state.squadCount - enemy.squadDamage);
          enemy.attackCooldown = 0.65;
          triggerShake(state, 0.18, 7);
          addFloatingText(state, state.squadX, PLAYER_Y - 34, `-${enemy.squadDamage}`, '#f43f5e');
          addBurstParticles(state, state.squadX, PLAYER_Y - 12, '#f43f5e', 10);
          state.soundQueue.push('playerHit');
        }
      } else {
        enemy.y += enemy.speed * dt;

        // Homing funnel near the squad so waves converge realistically on the bridge.
        if (enemy.y > PLAYER_Y - 240) {
          const steer = clamp(state.squadX - enemy.x, -110 * dt, 110 * dt);
          enemy.x = clampBridgeX(enemy.x + steer, enemy.radius + 6);
        }

        const dx = enemy.x - state.squadX;
        const dy = enemy.y - PLAYER_Y;
        const collideDist = enemy.radius + Math.min(34, visualRadius);

        if (dx * dx + dy * dy <= collideDist * collideDist) {
          enemy.hp = 0;
          state.squadCount = clampSquad(state.squadCount - enemy.squadDamage);
          triggerShake(state, 0.12, 4);
          addFloatingText(state, state.squadX, PLAYER_Y - 28, `-${enemy.squadDamage}`, '#f43f5e');
          addBurstParticles(state, enemy.x, enemy.y, '#f43f5e', 6);
          state.soundQueue.push('playerHit');
        } else if (enemy.y > PLAYER_Y + 42) {
          // Breached past the squad defense line.
          enemy.hp = 0;
          state.squadCount = clampSquad(state.squadCount - 1);
          addFloatingText(state, enemy.x, PLAYER_Y, 'BREACH -1', '#f43f5e');
          state.soundQueue.push('playerHit');
        }
      }
    }
  }

  // 8. Check Defeat
  if (state.phase === 'playing' && state.squadCount <= 0) {
    state.phase = 'defeat';
    triggerShake(state, 0.35, 9);
    state.soundQueue.push('defeat');
  }

  // 9. Update VFX & Prune Dead Entities
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }

  for (const ft of state.floatingTexts) {
    ft.y -= 48 * dt;
    ft.life -= dt;
  }

  state.bullets = state.bullets.filter((b) => b.pierceLeft > 0);
  state.gates = state.gates.filter((g) => !g.consumed && g.y < PLAYER_Y + 110);
  state.crates = state.crates.filter((c) => c.hp > 0 && c.y < PLAYER_Y + 110);
  state.enemies = state.enemies.filter((e) => e.hp > 0);
  state.particles = state.particles.filter((p) => p.life > 0);
  state.floatingTexts = state.floatingTexts.filter((ft) => ft.life > 0);
}

// Optional opening. Use real collision entities so every visible reward can be collected.
export function createCanyonRush(stage: number, upgrades: UpgradeLevels): GameState {
  const state = createInitialState(stage, upgrades);
  state.squadCount = clampSquad(10 + upgrades.startSquad);
  // Allow the squad to steer off the center board before its first volley.
  state.fireCooldown = 0.2;
  const lane = BRIDGE_WIDTH / 3;
  function addGate(x: number, y: number, value: number): void {
    state.gates.push({
      id: state.nextEntityId++, pairId: state.nextPairId++, x: x + 6, y,
      width: lane - 12, height: 26, op: 'add', value,
      hitsPerIncrement: value === 1 ? 1 : 3, hitProgress: 0, consumed: false,
    });
  }
  for (let i = 0; i < 14; i++) addGate(BRIDGE_LEFT, PLAYER_Y - 84 - i * 52, 1);
  for (let i = 0; i < 2; i++) addGate(BRIDGE_RIGHT - lane, 108 - i * 110, 33);

  for (const [laneRatio, hp, rewardWeapon] of [[0.5, 30, 'shotgun'], [5 / 6, 555, 'minigun']] as const) {
    materializeSpawn(state, { kind: 'crate', triggerDistance: 0, laneRatio, hp, rewardWeapon, scrapReward: 5 });
    const board = state.crates.at(-1)!;
    board.y = PLAYER_Y - 310;
    board.radius = 46;
  }

  materializeSpawn(state, {
    kind: 'wave', triggerDistance: 0, centerRatio: 0.5, count: 65, bruiserCount: 0, hpScale: 0.5,
  });
  state.enemies.forEach((enemy, i) => {
    enemy.y = 227 - Math.floor(i / 5) * 29;
    enemy.speed = SCROLL_SPEED;
    enemy.scrapValue = 1;
  });

  // Leave room for the last gold gate before the first standard encounter.
  for (const event of state.spawnEvents) event.triggerDistance += 160;
  state.stageLength += 160;
  return state;
}
