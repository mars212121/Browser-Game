import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MACRO_CITIES, BOROUGHS, DISTRICTS, TRANSIT_LINKS } from '../src/data/geography.js';
import { ORIGINS, FEATURED_PROTAGONISTS } from '../src/data/academies.js';
import { MAJOR_SYNDICATES, STREET_CREWS } from '../src/data/factions.js';
import { CHIEFS_COUNCIL, LAW_ENFORCEMENT_FIGURES, CITY_HALL_FIGURES, SITDOWN_TARGETS } from '../src/data/authorities.js';
import { CONTACTS } from '../src/data/contacts.js';
import { DISTRICT_OPS, FLASHPOINT_PRESETS } from '../src/data/operations.js';

describe('Canonical New Arcadia Lore Integrity', () => {
  it('contains all 8 cities, 5 boroughs, 16 districts, and valid transit links', () => {
    assert.equal(MACRO_CITIES.length, 8);
    assert.equal(BOROUGHS.length, 5);
    assert.equal(DISTRICTS.length, 16);
    const ids = new Set(DISTRICTS.map((d) => d.id));
    for (const link of TRANSIT_LINKS) {
      assert.ok(ids.has(link.from), `Missing from district: ${link.from}`);
      assert.ok(ids.has(link.to), `Missing to district: ${link.to}`);
    }
    for (const d of DISTRICTS) {
      assert.ok(DISTRICT_OPS[d.id], `Missing tactical op for ${d.id}`);
    }
  });

  it('contains all 3 origins, 3 featured protagonists, 12 syndicates, and 17 street crews', () => {
    assert.equal(ORIGINS.length, 3);
    assert.equal(FEATURED_PROTAGONISTS.length, 3);
    assert.equal(MAJOR_SYNDICATES.length, 12);
    assert.equal(STREET_CREWS.length, 17);
    assert.equal(FLASHPOINT_PRESETS.length, 4);
  });

  it('contains Chiefs Council, law enforcement, City Hall, Sit-Down targets, and 34+ contacts', () => {
    assert.equal(CHIEFS_COUNCIL.length, 3);
    assert.ok(LAW_ENFORCEMENT_FIGURES.length >= 18);
    assert.ok(CITY_HALL_FIGURES.length >= 12);
    assert.ok(SITDOWN_TARGETS.length >= 8);
    assert.ok(CONTACTS.length >= 34);
    const nadine = CONTACTS.find((c) => c.id === 'nadine_cole');
    assert.equal(nadine?.requiresUnlock, true);
    const teel = CONTACTS.find((c) => c.id === 'officer_marcus_teel');
    assert.equal(teel?.monthlyLimit, 3);
  });
});
