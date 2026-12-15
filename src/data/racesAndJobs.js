export const RACES = {
  human: {
    id: 'human',
    name: 'Human',
    overview: 'Adaptable practitioners across the Celestial, Solarion, and Astraen empires. Humans lack innate magic, so they squeeze every ounce out of their Job and technique familiarity.',
    statBonus: { maxHp: 12, maxMana: 6, speed: 0, attack: 2, defense: 1, familiarityRate: 1.25 },
    perkLabel: '+25% Technique Familiarity gain, balanced HP and Mana.'
  },
  elf: {
    id: 'elf',
    name: 'Elf',
    overview: 'Attuned to mana streams from the crystalline canopies of Sylvara and Eryndor. Long exposure to ambient ley currents grants deeper Oceanus draw.',
    statBonus: { maxHp: -4, maxMana: 22, speed: 1, attack: 1, defense: 0, manaRegenBonus: 2 },
    perkLabel: '+22 Max Mana, +2 Mana regen per turn, +1 Speed.'
  },
  dwarf: {
    id: 'dwarf',
    name: 'Dwarf',
    overview: 'Mineral-veined artisans and siege fighters from Ironhold and Forgeheart. Stone bone and runic discipline hold conduits steady under strain.',
    statBonus: { maxHp: 24, maxMana: -4, speed: 0, attack: 2, defense: 4, conduitResist: 0.2 },
    perkLabel: '+24 Max HP, +4 Defense, 20% reduced Conduit Damage.'
  },
  orc: {
    id: 'orc',
    name: 'Orc',
    overview: 'Warband fighters of the Starscar Wastes and Crimson Crown. Their blood hums under sustained violence, pushing physical tonnage ahead of peers.',
    statBonus: { maxHp: 22, maxMana: -6, speed: 1, attack: 5, defense: 1, strikeBonus: 4 },
    perkLabel: '+22 Max HP, +5 Attack, +4 Physical Strike damage.'
  },
  tiefling: {
    id: 'tiefling',
    name: 'Tiefling',
    overview: 'Infernal-blooded clans of Emberhold and Shadowspire. Fire and shadow run natural in their channels, biting hard against hostile resistance.',
    statBonus: { maxHp: 6, maxMana: 14, speed: 1, attack: 3, defense: 0, abyssSourceBonus: 0.1 },
    perkLabel: '+14 Max Mana, +3 Attack, +10% Abyss/Chaos/OverVoid output.'
  },
  draconian: {
    id: 'draconian',
    name: 'Draconian',
    overview: 'Scaled knights of the Drakthar Dominion and Dracorian Imperium. Thick dermal armor shrugs off glancing blows while innate reserves run hot.',
    statBonus: { maxHp: 18, maxMana: 10, speed: 0, attack: 3, defense: 3, magicResist: 0.1 },
    perkLabel: '+18 Max HP, +3 Defense, 10% elemental & magical resistance.'
  },
  aasimar: {
    id: 'aasimar',
    name: 'Aasimar',
    overview: 'Blessed bloodlines of the Divine Concordance and Order of Eternal Light. Radiant conduits knit flesh and burn corruption cleanly.',
    statBonus: { maxHp: 10, maxMana: 16, speed: 0, attack: 2, defense: 2, healBonus: 0.15 },
    perkLabel: '+16 Max Mana, +2 Defense, +15% Healing & Silver Core effectiveness.'
  },
  high_human: {
    id: 'high_human',
    name: 'High Human',
    overview: 'A human bloodline shaped by multi-generational mana exposure. Extended 400–500 year lifespans compress aging while supporting denser tissue and higher innate mana ceilings.',
    statBonus: { maxHp: 18, maxMana: 24, speed: 1, attack: 3, defense: 2, familiarityRate: 1.2, manaRegenBonus: 2, willpowerResist: 0.4 },
    perkLabel: '+24 Max Mana, +18 HP, +2 Mana regen, +20% Familiarity, compulsion resistance.'
  }
};

export const ORIGINS = {
  diminished_scion: {
    id: 'diminished_scion',
    name: 'Diminished House Scion',
    desc: 'Tested at twelve and stripped of your noble House name when your latent channel stayed quiet. A later near-death threshold proved them wrong.',
    startingCopper: 4500, // 45 Silver
    startingPerception: 10,
    conduitIntegrity: 96,
    bonusTag: 'Starts with 45 Silver & +10m Perception'
  },
  guild_contractor: {
    id: 'guild_contractor',
    name: 'Aethelburg Guild Contractor',
    desc: 'Cut your teeth hauling pack-loads and clearing Ashrat cellars under F-rank municipal rotation until a cellar breach forced your Burn.',
    startingCopper: 2500,
    startingPerception: 15,
    conduitIntegrity: 100,
    startingConsumable: 'mana_elixir',
    bonusTag: 'Starts with extra Mana Elixir & +15m Perception'
  },
  academy_renegade: {
    id: 'academy_renegade',
    name: 'Lumora Expelled Initiate',
    desc: 'Walked out of an academy debt-ledger before graduation when the instructors tried to register your conduit depth for state service.',
    startingCopper: 1800,
    startingPerception: 5,
    conduitIntegrity: 100,
    startingBonusXp: 35,
    bonusTag: 'Starts with +35 Resonance XP & 1 Prepared Flame Rune'
  },
  unruly_veteran: {
    id: 'unruly_veteran',
    name: 'Unruly Guild Veteran',
    desc: 'Cut your teeth taking contracts other teams declined until your conduit stopped treating near-death as a warning.',
    startingCopper: 3500,
    startingPerception: 20,
    conduitIntegrity: 100,
    startingBonusXp: 20,
    bonusTag: 'Starts with 35 Silver, 20m Threat Weight & +20 XP'
  }
};

export const JOBS = {
  soldier: {
    id: 'soldier',
    name: 'Vanguard Soldier',
    desc: 'Frontline clearance discipline. Gains extra physical strike force, shield stability, and fortitude against charges.',
    passiveSummary: '+5 Physical Attack, +10 Max HP per Job Rank',
    bonusPerRank: { maxHp: 10, attack: 3, defense: 2 }
  },
  artificer: {
    id: 'artificer',
    name: 'Runic Artificer',
    desc: 'Crafts and tunes gear enchantments. Prepared runes carry heavier charge and equipment cost-reduction improves.',
    passiveSummary: '+25% Prepared Rune potency, +5% Mana cost efficiency per Rank',
    bonusPerRank: { maxMana: 6, defense: 1, runeMultiplier: 0.25, costReduction: 0.04 }
  },
  alchemist: {
    id: 'alchemist',
    name: 'Field Alchemist',
    desc: 'Extracts intact monster glands and brews battle draughts. Yields extra organs and potent healing/mana elixirs.',
    passiveSummary: '+25% Elixir & Draught effectiveness, better alchemy yields',
    bonusPerRank: { maxHp: 4, maxMana: 5, potionMultiplier: 0.25 }
  },
  mender: {
    id: 'mender',
    name: 'Conduit Mender',
    desc: 'Specialized anatomical and mana-channel healer. Restores more HP in Safe Rooms and reduces Mana Debt scarring.',
    passiveSummary: '+20% Healing done, -20% Mana Debt & Conduit wear per Rank',
    bonusPerRank: { maxMana: 8, healBonus: 0.15, debtMitigation: 0.12 }
  },
  cartographer: {
    id: 'cartographer',
    name: 'Division Cartographer',
    desc: 'Trained to read floor discrepancies, Void Spaces, and terrain hazards before walking into an ambush.',
    passiveSummary: 'Reveals hidden Void Spaces on Dungeon Maps & +15m Perception per Rank',
    bonusPerRank: { speed: 0, perceptionBonus: 15, revealsVoid: true, dodgeBonus: 0.05 }
  },
  assassin: {
    id: 'assassin',
    name: 'Veil Stalker',
    desc: 'Targets exposed flanks and unguarded backs before a Sovereign can re-anchor their guard.',
    passiveSummary: '+1 Movement range on Turn 1, +18% Crit/Flank Strike damage',
    bonusPerRank: { attack: 2, critChance: 0.08, flankBonus: 0.15 }
  },
  warmonger: {
    id: 'warmonger',
    name: 'Warmonger (Elite)',
    desc: 'Evolved from Soldier through Warlord into a combatant who consumes prolonged conflict. Stamina, pain tolerance, and threat-topology reading climb the longer a fight runs.',
    passiveSummary: '+14 Max HP, +4 Attack, +2 Defense per Rank · +5% Escalation/turn · Innate Threat Topology',
    bonusPerRank: { maxHp: 14, maxMana: 6, attack: 4, defense: 2, escalationPerTurn: 0.05, threatTopology: true }
  }
};
