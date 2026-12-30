export const REALMS = {
  white_hot_room: {
    id: 'white_hot_room',
    name: 'White Hot Room',
    aspect: 'Psionic',
    planes: ['Astral Plane', 'The Sands', 'Emotion', 'Fey Wildlands'],
    color: '#e4d9be',
    tint: 'rgba(228, 217, 190, 0.16)',
    shortDesc: 'Mind, temporal memory, raw emotion, and twilight fey illusions where thought strikes like white flame.',
    domainFlavor: 'Neural pathways ignite and perceptions bend inside a white-hot psychic expanse.'
  },
  chaotic_door: {
    id: 'chaotic_door',
    name: 'Chaotic Door',
    aspect: 'Chaos',
    planes: ['Corrupted Lands', 'Dungeon World', 'War World', 'Calamity Lands'],
    color: '#c76f43',
    tint: 'rgba(199, 111, 67, 0.16)',
    shortDesc: 'Entropy, eldritch mutation, war momentum, and localized disaster where order comes apart.',
    domainFlavor: 'Cause and effect fray; footing cracks under shifting ash, storm-static, and war pressure.'
  },
  golden_plains: {
    id: 'golden_plains',
    name: 'Golden Plains',
    aspect: 'Order',
    planes: ['Bastion', 'Equivalent Exchange Well', 'Arbiter', 'Primus'],
    color: '#dcb05a',
    tint: 'rgba(220, 176, 90, 0.16)',
    shortDesc: 'Hardened bastions, cosmic debt, metronome precision, and spoken law enforced as physics.',
    domainFlavor: 'Brass-gold symmetry locks every strike and movement to measured law.'
  },
  silver_core: {
    id: 'silver_core',
    name: 'Silver Core',
    aspect: 'Good',
    planes: ['Heaven', 'Vitalis', 'Heroes', 'Mount Silver Sea'],
    color: '#cfd8e0',
    tint: 'rgba(207, 216, 224, 0.16)',
    shortDesc: 'Honest radiant steel, biological restoration, legendary deeds, and purifying light surf.',
    domainFlavor: 'Cold silver radiance burns corruption from flesh and braces every defender on their feet.'
  },
  abyss: {
    id: 'abyss',
    name: 'Abyss',
    aspect: 'Evil',
    planes: ['Hell', 'Nightmare', 'Villains', 'Greed Market'],
    color: '#bf4337',
    tint: 'rgba(191, 67, 55, 0.17)',
    shortDesc: 'Unquenchable black-red hellfire, shadow passage, terror constructs, and merciless pacts.',
    domainFlavor: 'Hellfire scorches stone and fear pins prey in place while shadows turn lethal.'
  },
  source: {
    id: 'source',
    name: 'Source',
    aspect: 'Magic',
    planes: ['Avalon', 'Albion', 'Library of Knowledge', 'Oceanus'],
    color: '#56a9bf',
    tint: 'rgba(86, 169, 191, 0.17)',
    shortDesc: 'Oceanus mana currents, carved runes, mythic spells, and sealed Library craft.',
    domainFlavor: 'Raw Oceanus tide floods the air, sharpening shaped arcane lances and unraveling rival wards.'
  },
  overvoid: {
    id: 'overvoid',
    name: 'OverVoid',
    aspect: 'Nothingness',
    planes: ['Far Beyond', 'Necropolis', 'Oblivion', 'Prison'],
    color: '#78828c',
    tint: 'rgba(120, 130, 140, 0.18)',
    shortDesc: 'Erasure, silent dead air, phantasmal graves, and null zones that starve active magic.',
    domainFlavor: 'Sound and ambient mana thin into cold grey absence that erodes matter and spellwork.'
  }
};

export const REALM_ORDER = [
  'white_hot_room',
  'chaotic_door',
  'golden_plains',
  'silver_core',
  'abyss',
  'source',
  'overvoid'
];

export const REALM_OPPOSITIONS = [
  ['silver_core', 'abyss'],
  ['golden_plains', 'chaotic_door'],
  ['source', 'overvoid']
];

export const REALM_FRICTIONS = [
  ['white_hot_room', 'golden_plains'],
  ['source', 'chaotic_door']
];

export const REALM_SYNERGIES = [
  ['silver_core', 'source'],
  ['overvoid', 'abyss'],
  ['white_hot_room', 'chaotic_door']
];
