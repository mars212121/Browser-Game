import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DUNGEON_ORDER, DUNGEONS } from '../src/data/dungeons.js';
import {
  generateDungeonFloor,
  generateDungeonRun,
  unlockConnectedNodes,
  canEnterNode,
  canPlayerDetectVoid
} from '../src/engine/dungeonGen.js';

describe('Dungeon Graph Generation & Progression Unlocking', () => {
  it('generates valid 5-column dungeon graphs across all 6 grades', () => {
    for (const dungeonId of DUNGEON_ORDER) {
      const def = DUNGEONS[dungeonId];
      const run = generateDungeonRun(dungeonId, { jobId: 'soldier', tierIndex: 0 }, false, () => 0.4);
      assert.equal(run.totalSteps, def.surveySteps);

      const entry = run.floorMap.nodes.find((n) => n.type === 'entry');
      const boss = run.floorMap.nodes.find((n) => n.type === 'boss');
      const descent = run.floorMap.nodes.find((n) => n.type === 'descent');
      assert.ok(entry && entry.cleared && !entry.locked);
      assert.ok(boss && boss.locked);
      assert.ok(descent && descent.locked);

      // Final step spawns core_chamber instead of descent
      const finalFloor = generateDungeonFloor(dungeonId, def.surveySteps - 1, { jobId: 'soldier', tierIndex: 0 }, false);
      const coreNode = finalFloor.nodes.find((n) => n.type === 'core_chamber');
      assert.ok(coreNode && coreNode.monsterIds.length >= 1);
    }
  });

  it('reveals hidden Void Spaces for Cartographer / Tier 2+ / Perception >= 100 / sandsight', () => {
    assert.equal(canPlayerDetectVoid({ jobId: 'soldier', tierIndex: 0, perceptionMeters: 10 }), false);
    assert.equal(canPlayerDetectVoid({ jobId: 'cartographer', tierIndex: 0 }), true);
    assert.equal(canPlayerDetectVoid({ jobId: 'soldier', tierIndex: 2 }), true);
    assert.equal(canPlayerDetectVoid({ jobId: 'soldier', tierIndex: 0, perceptionMeters: 100 }), true);
    assert.equal(canPlayerDetectVoid({ jobId: 'soldier', tierIndex: 0, affinityId: 'sandsight' }), true);

    const blindFloor = generateDungeonFloor('sunken_cistern', 0, { jobId: 'soldier', tierIndex: 0 });
    const blindVoid = blindFloor.nodes.find((n) => n.type === 'void_space');
    assert.equal(blindVoid.hidden, true);
    assert.equal(canEnterNode(blindFloor, blindVoid.id), false);

    const cartoFloor = generateDungeonFloor('sunken_cistern', 0, { jobId: 'cartographer', tierIndex: 0 });
    const cartoVoid = cartoFloor.nodes.find((n) => n.type === 'void_space');
    assert.equal(cartoVoid.hidden, false);
  });

  it('unlocks connected columns step by step and triggers Boss after col 2 clear', () => {
    const floor = generateDungeonFloor('greywood_rootcrypt', 1, { jobId: 'soldier', tierIndex: 1 }, true);
    const col1Node = floor.nodes.find((n) => n.col === 1);
    const boss = floor.nodes.find((n) => n.type === 'boss');

    assert.equal(canEnterNode(floor, col1Node.id), true);
    assert.equal(canEnterNode(floor, boss.id), false);

    unlockConnectedNodes(floor, col1Node.id);
    const col2Id = col1Node.nextIds.find((id) => !floor.nodes.find((n) => n.id === id)?.hidden);
    assert.equal(canEnterNode(floor, col2Id), true);

    unlockConnectedNodes(floor, col2Id);
    assert.equal(canEnterNode(floor, boss.id), true);
  });
});
