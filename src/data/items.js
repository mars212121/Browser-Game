export const ITEM_GRADES = {
  crude: { id: 'crude', name: 'Crude', mult: 1.0, manaDiscount: 0, color: '#8c867a' },
  normal: { id: 'normal', name: 'Normal', mult: 1.2, manaDiscount: 0.02, color: '#d5cfc2' },
  superior: { id: 'superior', name: 'Superior', mult: 1.45, manaDiscount: 0.05, color: '#70a880' },
  exceptional: { id: 'exceptional', name: 'Exceptional', mult: 1.75, manaDiscount: 0.08, color: '#64b3c7' },
  masterwork: { id: 'masterwork', name: 'Masterwork', mult: 2.15, manaDiscount: 0.12, color: '#e2b666' },
  exquisite: { id: 'exquisite', name: 'Exquisite', mult: 2.65, manaDiscount: 0.16, color: '#e28658' },
  perfect: { id: 'perfect', name: 'Perfect', mult: 3.3, manaDiscount: 0.22, color: '#f6e1a8' }
};

export const CURRENCY_RATES = {
  copper: 1,
  silver: 100,
  gold: 10000,
  platinum: 10000000,
  star: 10000000000
};

export function formatCurrency(totalCopper) {
  const c = Math.max(0, Math.floor(totalCopper));
  if (c >= CURRENCY_RATES.star) {
    const stars = Math.floor(c / CURRENCY_RATES.star);
    const plat = Math.floor((c % CURRENCY_RATES.star) / CURRENCY_RATES.platinum);
    return plat > 0 ? `${stars} Star · ${plat} Plat` : `${stars} Star`;
  }
  if (c >= CURRENCY_RATES.platinum) {
    const plat = Math.floor(c / CURRENCY_RATES.platinum);
    const gold = Math.floor((c % CURRENCY_RATES.platinum) / CURRENCY_RATES.gold);
    return gold > 0 ? `${plat} Plat · ${gold} Gold` : `${plat} Plat`;
  }
  if (c >= CURRENCY_RATES.gold) {
    const gold = Math.floor(c / CURRENCY_RATES.gold);
    const silver = Math.floor((c % CURRENCY_RATES.gold) / CURRENCY_RATES.silver);
    return silver > 0 ? `${gold} Gold · ${silver} Silver` : `${gold} Gold`;
  }
  if (c >= CURRENCY_RATES.silver) {
    const silver = Math.floor(c / CURRENCY_RATES.silver);
    const cop = c % CURRENCY_RATES.silver;
    return cop > 0 ? `${silver} Silver · ${cop} Copper` : `${silver} Silver`;
  }
  return `${c} Copper`;
}

export const STORAGE_RINGS = {
  low_ring: {
    id: 'low_ring',
    name: 'Low-Grade Storage Ring',
    grade: 'normal',
    volumeM3: 10,
    slots: 12,
    stasis: false,
    priceCopper: 1500,
    desc: 'Iron and mundane jade band holding 10 m³. Requires physical touch and mana to open. No stasis.'
  },
  mid_ring: {
    id: 'mid_ring',
    name: 'Mid-Grade Storage Ring',
    grade: 'superior',
    volumeM3: 250,
    slots: 24,
    stasis: false,
    priceCopper: 85000, // 8.5 Gold
    desc: 'Spirit jade and spatial crystal band holding 250 m³ with minor time-dilation and protective wards.'
  },
  high_ring: {
    id: 'high_ring',
    name: 'High-Grade Storage Ring',
    grade: 'exceptional',
    volumeM3: 3000,
    slots: 48,
    stasis: true,
    priceCopper: 1200000, // 120 Gold
    desc: 'Voidstone and star jade ring holding 3,000 m³ with time stasis for volatile cores and organs.'
  },
  peak_ring: {
    id: 'peak_ring',
    name: 'Peak-Grade Storage Ring',
    grade: 'masterwork',
    volumeM3: 10000,
    slots: 80,
    stasis: true,
    priceCopper: 25000000, // 2.5 Plat
    desc: 'Forged from chaos crystal and collapsed-dimension shards. Holds 10,000 m³ with full self-repairing stasis.'
  },
  gideon_high_ring: {
    id: 'gideon_high_ring',
    name: 'Gideon’s High-Grade Storage Ring',
    grade: 'exquisite',
    volumeM3: 2500,
    slots: 60,
    stasis: true,
    signatureOnly: true,
    priceCopper: 18000000,
    desc: 'Plain dark metal band holding 2,500 m³ with time stasis, elemental resistance, and spiritual imprinting.'
  }
};

export const GEAR_CATALOG = [
  // Weapons
  { id: 'w_iron_blade', name: 'Guild Iron Shortblade', slot: 'weapon', grade: 'crude', volumeM3: 1, attack: 6, defense: 0, manaBonus: 0, manaDiscount: 0, priceCopper: 400, desc: 'Standard rotation steel for Ashrat and cellar clears.' },
  { id: 'w_tempered_sabre', name: 'Aether-Tempered Sabre', slot: 'weapon', grade: 'normal', volumeM3: 1, attack: 12, defense: 1, manaBonus: 4, manaDiscount: 0.02, priceCopper: 3500, desc: 'Lightly infused edge that holds form against chitin.' },
  { id: 'w_ironhold_cleaver', name: 'Ironhold Runed Cleaver', slot: 'weapon', grade: 'superior', volumeM3: 2, attack: 20, defense: 2, manaBonus: 8, manaDiscount: 0.05, priceCopper: 45000, desc: 'Dwarven mineral runes bite clean into Stoneback scales.' },
  { id: 'w_cinder_edge', name: 'Emberhold Igniting Longsword', slot: 'weapon', grade: 'exceptional', volumeM3: 2, attack: 32, defense: 3, manaBonus: 14, manaDiscount: 0.08, priceCopper: 320000, desc: 'Seals Hydra wounds on impact with controlled flash heat.' },
  { id: 'w_obsidian_talon', name: 'Masterwork Leviathan Glaive', slot: 'weapon', grade: 'masterwork', volumeM3: 2, attack: 48, defense: 5, manaBonus: 22, manaDiscount: 0.12, priceCopper: 1800000, desc: 'Carved from fractured Thornmaw obsidian; cuts through Sovereign armor.' },
  { id: 'w_voidfang_pike', name: 'Exquisite Dimensional Fang Pike', slot: 'weapon', grade: 'exquisite', volumeM3: 2, attack: 68, defense: 6, manaBonus: 34, manaDiscount: 0.16, priceCopper: 14000000, desc: 'Tipped with Maw Fang shards that phase past physical guards.' },
  { id: 'w_star_sovereign', name: 'Crown-Splitter Relic', slot: 'weapon', grade: 'perfect', volumeM3: 2, attack: 95, defense: 10, manaBonus: 50, manaDiscount: 0.22, priceCopper: 120000000, desc: 'Mythical blade etched to channel ley-line velocity without shattering.' },
  { id: 'w_bare_knuckle_zenith', name: 'Scarred Battle-Zenith Wraps', slot: 'weapon', grade: 'exquisite', volumeM3: 1, attack: 62, defense: 6, manaBonus: 30, manaDiscount: 0.12, signatureOnly: true, priceCopper: 15000000, desc: 'Reinforced fighting wraps over battle-hardened bone, channeling Battle Energy Aura cleanly into direct impacts.' },

  // Armor
  { id: 'a_padded_coat', name: 'Guild Linen Gambeson', slot: 'armor', grade: 'crude', volumeM3: 1, attack: 0, defense: 3, maxHp: 8, manaDiscount: 0, priceCopper: 350, desc: 'Stops Ashrat quills long enough to get clear.' },
  { id: 'a_warded_brigandine', name: 'Warded Leather Coat', slot: 'armor', grade: 'normal', volumeM3: 2, attack: 0, defense: 7, maxHp: 18, manaDiscount: 0.02, priceCopper: 4000, desc: 'Reinforced plates over hide for Iron-grade contracts.' },
  { id: 'a_thornback_mail', name: 'Thornback Acid-Tanned Mail', slot: 'armor', grade: 'superior', volumeM3: 2, attack: 0, defense: 13, maxHp: 34, manaDiscount: 0.04, priceCopper: 55000, desc: 'Resists corrosive sap and heavy claw rakes.' },
  { id: 'a_ember_pelt_plate', name: 'Emberclaw Hearthplate', slot: 'armor', grade: 'exceptional', volumeM3: 2, attack: 2, defense: 21, maxHp: 56, manaDiscount: 0.06, priceCopper: 380000, desc: 'Heat-immune pelt lined with dwarven rivets.' },
  { id: 'a_stonehide_cuirass', name: 'Masterwork Stonehide Cuirass', slot: 'armor', grade: 'masterwork', volumeM3: 3, attack: 4, defense: 32, maxHp: 88, manaDiscount: 0.1, priceCopper: 2200000, desc: 'Interlocking Colossus plating anchored to the wearer’s aura.' },
  { id: 'a_ebon_scale_harness', name: 'Exquisite Ebon-Scale Harness', slot: 'armor', grade: 'exquisite', volumeM3: 3, attack: 6, defense: 45, maxHp: 135, manaDiscount: 0.14, priceCopper: 16000000, desc: 'Draconic carapace tuned for Mach-speed collisions.' },
  { id: 'a_eternity_aegis', name: 'Perfect Bastion Mantle', slot: 'armor', grade: 'perfect', volumeM3: 3, attack: 10, defense: 62, maxHp: 195, manaDiscount: 0.18, priceCopper: 140000000, desc: 'God-forged plates that disperse siege impact across the ground.' },
  { id: 'a_scales_taken_wyrm', name: 'Scales of the Taken Wyrm', slot: 'armor', grade: 'exquisite', volumeM3: 3, attack: 8, defense: 46, maxHp: 145, manaBonus: 18, manaDiscount: 0.14, regenHpPerTurn: 12, magicResistBonus: 0.2, signatureOnly: true, priceCopper: 22000000, desc: 'Jade-green Emerald Wyrm plates etched with natural runes. Sits light without rattling, resists affinity damage (-20%), and knits +12 HP per turn.' },

  // Conduit Focuses
  { id: 'f_copper_bead', name: 'Crude Copper Conduit Lens', slot: 'focus', grade: 'crude', volumeM3: 1, attack: 2, defense: 0, manaBonus: 8, manaDiscount: 0.02, priceCopper: 500, desc: 'Steadies raw output for newly Awakened conduits.' },
  { id: 'f_silver_astrolabe', name: 'Aetherion Brass Focus', slot: 'focus', grade: 'normal', volumeM3: 1, attack: 5, defense: 1, manaBonus: 16, manaDiscount: 0.04, priceCopper: 5000, desc: 'Standard Academy calibration focus.' },
  { id: 'f_crystal_antler_rod', name: 'Crystal-Antler Channeler', slot: 'focus', grade: 'superior', volumeM3: 1, attack: 10, defense: 2, manaBonus: 28, manaDiscount: 0.07, priceCopper: 62000, desc: 'Shed Crystal Stag tine that dampens overcast bleed.' },
  { id: 'f_ley_prism', name: 'Oceanus Ley-Prism', slot: 'focus', grade: 'exceptional', volumeM3: 1, attack: 18, defense: 3, manaBonus: 46, manaDiscount: 0.1, priceCopper: 420000, desc: 'Channels primal Oceanus current straight into Projection skills.' },
  { id: 'f_skein_spindle', name: 'Masterwork Skein-Weave Spindle', slot: 'focus', grade: 'masterwork', volumeM3: 1, attack: 28, defense: 4, manaBonus: 72, manaDiscount: 0.14, priceCopper: 2600000, desc: 'Spun from high-altitude Skein Moth wing filaments.' },
  { id: 'f_sorrowing_core', name: 'Exquisite Psionic Tide Core', slot: 'focus', grade: 'exquisite', volumeM3: 1, attack: 42, defense: 5, manaBonus: 105, manaDiscount: 0.18, priceCopper: 18000000, desc: 'Hums with sealed Oceanus depth frequency.' },
  { id: 'f_crown_of_eternity', name: 'Crown of Eternity Fragment', slot: 'focus', grade: 'perfect', volumeM3: 1, attack: 62, defense: 8, manaBonus: 155, manaDiscount: 0.25, priceCopper: 180000000, desc: 'Mythical relic that cuts Domain drain and sharpens every law.' },
  { id: 'f_void_metal_bracers', name: 'Void-Metal Composite Bracers', slot: 'focus', grade: 'masterwork', volumeM3: 1, attack: 26, defense: 8, manaBonus: 68, manaDiscount: 0.14, conduitResistBonus: 0.35, signatureOnly: true, priceCopper: 3200000, desc: 'Hardened alloy outer shell over void-metal mesh. Absorbs the first wave of direct conduit disruption (-35% Conduit wear).' }
];

export const CONSUMABLES = [
  { id: 'mana_elixir', name: 'Oceanus Mana Elixir', kind: 'consumable', volumeM3: 0.5, grade: 'normal', priceCopper: 900, effect: 'restore_mana', value: 40, desc: 'Restores 40 Mana in combat without drawing on vitality.' },
  { id: 'vitality_draught', name: 'Vitalis Mend Draught', kind: 'consumable', volumeM3: 0.5, grade: 'normal', priceCopper: 1100, effect: 'restore_hp', value: 45, desc: 'Seals lacerations and restores 45 HP immediately.' },
  { id: 'conduit_salve', name: 'Conduit Stabilizer Salve', kind: 'consumable', volumeM3: 0.5, grade: 'superior', priceCopper: 12000, effect: 'repair_conduit', value: 25, desc: 'Repairs +25% Conduit Integrity and clears 12 Mana Debt.' },
  { id: 'suppressant_bomb', name: 'Illicit Suppressant Vial', kind: 'consumable', volumeM3: 0.5, grade: 'exceptional', priceCopper: 45000, effect: 'suppress_enemy', value: 2, desc: 'Illegal in most empires. Silences target enemy affinity skills for 2 turns.' },
  { id: 'rune_ward', name: 'Prepared Ward Rune (U034)', kind: 'rune', volumeM3: 0.5, grade: 'superior', priceCopper: 16000, effect: 'grant_shield', value: 42, desc: 'Triggers a Golden Plains Ward for +42 Shield without spending Mana.' },
  { id: 'rune_hellfire', name: 'Prepared Ignis Rune (U034)', kind: 'rune', volumeM3: 0.5, grade: 'superior', priceCopper: 18000, effect: 'rune_blast', value: 48, desc: 'Etched fire-array dealing 48 Fire damage at range 4 and cauterizing regen.' },
  { id: 'rune_unbinding', name: 'Prepared Dispel Rune (U036)', kind: 'rune', volumeM3: 0.5, grade: 'exceptional', priceCopper: 36000, effect: 'dispel_enemy', value: 65, desc: 'Counter-Weave seal stripping enemy wards, buffs, and adaptive shells.' },
  { id: 'core_extraction_seal', name: 'Nethric Core Extraction Rig', kind: 'tool', volumeM3: 2, grade: 'exceptional', priceCopper: 60000, effect: 'harvest_core', value: 1, desc: 'Required rig to harvest an intact Dungeon Core without triggering premature collapse.' },
  { id: 'full_restoration_elixir', name: 'Full Restoration Elixir', kind: 'consumable', volumeM3: 0.5, grade: 'exceptional', priceCopper: 65000, effect: 'full_restore', value: 100, signatureOnly: true, desc: 'Time-stasis Exceptional elixir restoring full HP and purging bleed, poison, burn, and root.' },
  { id: 'masterwork_mana_draught', name: 'Masterwork Mana Restoration Draught', kind: 'consumable', volumeM3: 0.5, grade: 'masterwork', priceCopper: 48000, effect: 'restore_mana_pct', value: 35, signatureOnly: true, desc: 'Restores 35% of Max Mana immediately without drawing vitality.' },
  { id: 'circle_breaker_talisman', name: 'Circle Breaker Talisman', kind: 'rune', volumeM3: 0.5, grade: 'exceptional', priceCopper: 52000, effect: 'dispel_enemy', value: 85, signatureOnly: true, desc: 'Single-use barrier breaker that shatters enemy wards, shields, and adaptive carapaces.' }
];

export const ALCHEMY_RECIPES = [
  {
    id: 'brew_mana_elixir',
    name: 'Brew Oceanus Mana Elixir',
    outputId: 'mana_elixir',
    outputQty: 2,
    requiredMaterials: ['sprite_dust', 'void_residue', 'storm_essence', 'condensed_mana_core'],
    anyOfMaterials: true,
    costCopper: 200,
    desc: 'Refines harvested mana-rich monster glands into 2 Oceanus Mana Elixirs.'
  },
  {
    id: 'brew_vitality_draught',
    name: 'Brew Vitalis Mend Draught',
    outputId: 'vitality_draught',
    outputQty: 2,
    requiredMaterials: ['regenerative_fang', 'starbloom_petal', 'molten_marrow', 'thornback_hide'],
    anyOfMaterials: true,
    costCopper: 250,
    desc: 'Distills regenerative monster fangs or petals into 2 Mend Draughts.'
  },
  {
    id: 'brew_conduit_salve',
    name: 'Distill Conduit Stabilizer Salve',
    outputId: 'conduit_salve',
    outputQty: 1,
    requiredMaterials: ['ectoplasmic_membrane', 'sorrowing_core', 'rebirth_ash', 'spectral_core', 'mana_spinal_cord'],
    anyOfMaterials: true,
    costCopper: 2500,
    desc: 'Stabilizes torn affinity channels using spectral or psychic cores.'
  },
  {
    id: 'etch_ward_rune',
    name: 'Etch Prepared Ward Rune (U034)',
    outputId: 'rune_ward',
    outputQty: 1,
    requiredMaterials: ['crystal_antler', 'stonehide_plate', 'dragon_talon', 'wyrmling_scale'],
    anyOfMaterials: true,
    costCopper: 3000,
    desc: 'Carves a single-trigger Ward array onto dense bone or crystal.'
  },
  {
    id: 'brew_suppressant',
    name: 'Compound Affinity Suppressant Vial',
    outputId: 'suppressant_bomb',
    outputQty: 1,
    requiredMaterials: ['hollow_core', 'void_crystal', 'nullmaw_core', 'void_phase_membrane'],
    anyOfMaterials: true,
    costCopper: 8000,
    desc: 'Suspends Null or Void matter into a black-market suppression charge.'
  }
];

export const MATERIAL_ITEMS = {
  ashrat_tail: { id: 'ashrat_tail', name: 'Ashrat Quill-Tail', kind: 'material', volumeM3: 0.2, grade: 'crude', valueCopper: 40 },
  death_bone: { id: 'death_bone', name: 'Death-Touched Bone', kind: 'material', volumeM3: 0.3, grade: 'crude', valueCopper: 60 },
  boar_tusk: { id: 'boar_tusk', name: 'Calcified Greyback Tusk', kind: 'material', volumeM3: 0.5, grade: 'normal', valueCopper: 450 },
  sprite_dust: { id: 'sprite_dust', name: 'Sprite-Wing Dust', kind: 'material', volumeM3: 0.2, grade: 'normal', valueCopper: 350 },
  razor_feather: { id: 'razor_feather', name: 'Razorwing Feather', kind: 'material', volumeM3: 0.2, grade: 'normal', valueCopper: 550 },
  void_residue: { id: 'void_residue', name: 'Voidling Residue Vial', kind: 'material', volumeM3: 0.3, grade: 'superior', valueCopper: 1500 },
  ectoplasmic_membrane: { id: 'ectoplasmic_membrane', name: 'Ectoplasmic Membrane', kind: 'material', volumeM3: 0.4, grade: 'superior', valueCopper: 2500 },
  thornback_hide: { id: 'thornback_hide', name: 'Thornback Acid-Hide', kind: 'material', volumeM3: 1.0, grade: 'superior', valueCopper: 4500 },
  regenerative_fang: { id: 'regenerative_fang', name: 'Regenerative Fang', kind: 'material', volumeM3: 0.3, grade: 'superior', valueCopper: 3200 },
  mana_spinal_cord: { id: 'mana_spinal_cord', name: 'Mana-Infused Spinal Cord', kind: 'material', volumeM3: 0.6, grade: 'superior', valueCopper: 7500 },
  crystal_antler: { id: 'crystal_antler', name: 'Shed Crystal Antler', kind: 'material', volumeM3: 0.8, grade: 'superior', valueCopper: 6500 },
  starbloom_petal: { id: 'starbloom_petal', name: 'Starbloom Petal', kind: 'material', volumeM3: 0.2, grade: 'superior', valueCopper: 6000 },
  wyrmling_scale: { id: 'wyrmling_scale', name: 'Iridescent Wyrmling Scale', kind: 'material', volumeM3: 0.5, grade: 'superior', valueCopper: 8000 },
  dragon_talon: { id: 'dragon_talon', name: 'Dragon Talon', kind: 'material', volumeM3: 0.4, grade: 'exceptional', valueCopper: 14000 },
  molten_marrow: { id: 'molten_marrow', name: 'Emberclaw Molten Marrow', kind: 'material', volumeM3: 0.5, grade: 'exceptional', valueCopper: 28000 },
  spectral_core: { id: 'spectral_core', name: 'Spectral Core', kind: 'material', volumeM3: 0.4, grade: 'exceptional', valueCopper: 38000 },
  storm_essence: { id: 'storm_essence', name: 'Storm Essence Vial', kind: 'material', volumeM3: 0.4, grade: 'exceptional', valueCopper: 42000 },
  condensed_mana_core: { id: 'condensed_mana_core', name: 'Condensed Mana Core', kind: 'material', volumeM3: 0.8, grade: 'masterwork', valueCopper: 95000 },
  hollow_core: { id: 'hollow_core', name: 'Hollow Core Crystal', kind: 'material', volumeM3: 0.6, grade: 'exceptional', valueCopper: 65000 },
  void_phase_membrane: { id: 'void_phase_membrane', name: 'Void-Phase Membrane', kind: 'material', volumeM3: 0.6, grade: 'exquisite', valueCopper: 180000 },
  stonehide_plate: { id: 'stonehide_plate', name: 'Stonehide Armor Plate', kind: 'material', volumeM3: 1.5, grade: 'masterwork', valueCopper: 220000 },
  void_crystal: { id: 'void_crystal', name: 'Abyssal Void Crystal', kind: 'material', volumeM3: 0.8, grade: 'masterwork', valueCopper: 350000 },
  sorrowing_core: { id: 'sorrowing_core', name: 'Sorrowing Tide Core', kind: 'material', volumeM3: 0.7, grade: 'masterwork', valueCopper: 420000 },
  rebirth_ash: { id: 'rebirth_ash', name: 'Phoenix Rebirth Ash', kind: 'material', volumeM3: 0.4, grade: 'masterwork', valueCopper: 550000 },
  nullmaw_core: { id: 'nullmaw_core', name: 'Nullmaw Sternum Sphere', kind: 'material', volumeM3: 1.0, grade: 'perfect', valueCopper: 1800000 },
  sovereign_heart: { id: 'sovereign_heart', name: 'Obsidian Sovereign Heart', kind: 'material', volumeM3: 2.0, grade: 'perfect', valueCopper: 5000000 }
};

export function findCatalogItem(itemId) {
  return (
    GEAR_CATALOG.find(i => i.id === itemId) ||
    CONSUMABLES.find(i => i.id === itemId) ||
    MATERIAL_ITEMS[itemId] ||
    STORAGE_RINGS[itemId] ||
    null
  );
}
