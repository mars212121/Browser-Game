export const WORLD_WIDTH = 450;
export const WORLD_HEIGHT = 800;
export const BRIDGE_LEFT = 42;
export const BRIDGE_RIGHT = 408;
export const BRIDGE_WIDTH = BRIDGE_RIGHT - BRIDGE_LEFT;
export const PLAYER_Y = 675;
export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DT = 0.05;
export const MAX_SQUAD_COUNT = 999;
export const MAX_GATE_BONUS = 50;
export const SCROLL_SPEED = 150;

export type GateOp = 'add' | 'sub' | 'mul' | 'div';
export type WeaponId = 'rifle' | 'shotgun' | 'minigun' | 'railgun';
export type EnemyKind = 'runner' | 'bruiser' | 'boss';
export type RunPhase = 'title' | 'playing' | 'victory' | 'defeat';
export type UpgradeKey = 'startSquad' | 'damage' | 'fireRate' | 'bounty';

export type SoundEvent =
  | 'shoot'
  | 'gatePositive'
  | 'gateNegative'
  | 'gateFlip'
  | 'crateBreak'
  | 'enemyKill'
  | 'bossKill'
  | 'playerHit'
  | 'victory'
  | 'defeat';

export interface WeaponSpec {
  readonly id: WeaponId;
  readonly name: string;
  readonly fireRate: number;
  readonly damageMult: number;
  readonly pellets: number;
  readonly spreadRad: number;
  readonly pierce: number;
  readonly bulletSpeed: number;
  readonly color: string;
}

export const WEAPONS: Record<WeaponId, WeaponSpec> = {
  rifle: {
    id: 'rifle',
    name: 'RIFLE',
    fireRate: 5.5,
    damageMult: 1.0,
    pellets: 1,
    spreadRad: 0.03,
    pierce: 1,
    bulletSpeed: 760,
    color: '#38bdf8',
  },
  shotgun: {
    id: 'shotgun',
    name: 'SHOTGUN',
    fireRate: 3.0,
    damageMult: 1.65,
    pellets: 3,
    spreadRad: 0.24,
    pierce: 1,
    bulletSpeed: 700,
    color: '#fb923c',
  },
  minigun: {
    id: 'minigun',
    name: 'MINIGUN',
    fireRate: 10.5,
    damageMult: 0.78,
    pellets: 1,
    spreadRad: 0.09,
    pierce: 1,
    bulletSpeed: 820,
    color: '#facc15',
  },
  railgun: {
    id: 'railgun',
    name: 'RAILGUN',
    fireRate: 2.3,
    damageMult: 2.45,
    pellets: 1,
    spreadRad: 0.0,
    pierce: 4,
    bulletSpeed: 980,
    color: '#c084fc',
  },
};

export interface UpgradeSpec {
  readonly key: UpgradeKey;
  readonly label: string;
  readonly shortEffect: string;
  readonly maxLevel: number;
  readonly baseCost: number;
  readonly costGrowth: number;
}

export const UPGRADE_SPECS: readonly UpgradeSpec[] = [
  {
    key: 'startSquad',
    label: 'Reinforcements',
    shortEffect: '+1 starting unit / lv',
    maxLevel: 10,
    baseCost: 35,
    costGrowth: 1.55,
  },
  {
    key: 'damage',
    label: 'Hollow-Point',
    shortEffect: '+15% damage / lv',
    maxLevel: 15,
    baseCost: 45,
    costGrowth: 1.48,
  },
  {
    key: 'fireRate',
    label: 'Rapid Receiver',
    shortEffect: '+10% fire rate / lv',
    maxLevel: 10,
    baseCost: 55,
    costGrowth: 1.55,
  },
  {
    key: 'bounty',
    label: 'Salvage Rig',
    shortEffect: '+20% scrap gain / lv',
    maxLevel: 10,
    baseCost: 40,
    costGrowth: 1.5,
  },
];

export type UpgradeLevels = Record<UpgradeKey, number>;

export interface SaveData {
  version: 1;
  scrap: number;
  highestStage: number;
  muted: boolean;
  upgrades: UpgradeLevels;
}

export interface GateEntity {
  id: number;
  pairId: number;
  x: number;
  y: number;
  width: number;
  height: number;
  op: GateOp;
  value: number;
  hitsPerIncrement: number;
  hitProgress: number;
  consumed: boolean;
}

export interface CrateEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  rewardWeapon: WeaponId;
  scrapReward: number;
  hitFlash: number;
}

export interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  squadDamage: number;
  scrapValue: number;
  hitFlash: number;
  attackCooldown: number;
}

export interface BulletEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  pierceLeft: number;
  color: string;
  hitIds: number[];
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export type SpawnEvent =
  | {
      triggerDistance: number;
      kind: 'gatePair';
      left: { op: GateOp; value: number; hitsPerIncrement: number };
      right: { op: GateOp; value: number; hitsPerIncrement: number };
    }
  | {
      triggerDistance: number;
      kind: 'crate';
      laneRatio: number;
      hp: number;
      rewardWeapon: WeaponId;
      scrapReward: number;
    }
  | {
      triggerDistance: number;
      kind: 'wave';
      count: number;
      bruiserCount: number;
      hpScale: number;
      centerRatio: number;
    }
  | {
      triggerDistance: number;
      kind: 'boss';
      bossHp: number;
      escortCount: number;
    };

export interface InputState {
  pointerActive: boolean;
  pointerWorldX: number;
  moveAxis: -1 | 0 | 1;
}

export interface GameState {
  phase: RunPhase;
  stage: number;
  distance: number;
  stageLength: number;
  squadX: number;
  squadCount: number;
  weapon: WeaponId;
  fireCooldown: number;
  runScrap: number;
  kills: number;
  shakeTime: number;
  shakeIntensity: number;
  muzzleFlash: number;
  tickCount: number;
  nextEntityId: number;
  nextPairId: number;
  bossSpawned: boolean;
  upgrades: UpgradeLevels;
  spawnEvents: SpawnEvent[];
  nextSpawnIndex: number;
  gates: GateEntity[];
  crates: CrateEntity[];
  enemies: EnemyEntity[];
  bullets: BulletEntity[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  soundQueue: SoundEvent[];
}
