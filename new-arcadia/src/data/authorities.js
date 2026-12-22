export const CHIEFS_COUNCIL = [
  {
    id: 'roland_hayes',
    name: 'Commissioner Roland Hayes',
    age: 58,
    role: 'The Pragmatist — Top Cop',
    alignment: 'Compromised',
    quote: 'Strategic bribes keep an ungovernable city from tearing itself apart.',
    pressurePoint: 'Six-figure quarterly payoffs from Erebus, Gojo-Kai, and Salazar Cartel hidden behind reform optics.',
    kompromatId: 'kp_hayes'
  },
  {
    id: 'imani_okafor',
    name: 'Chief Imani Okafor',
    age: 52,
    role: 'The Reformer — Main Justice (IA)',
    alignment: 'Incorruptible',
    quote: 'She trusts Hayes like a mentor—while unknowingly building the file that will destroy him.',
    pressurePoint: 'Survived a car bomb; fiercely protective of her Greenhaven family (David, Chidi, Amara).',
    kompromatId: 'kp_okafor_file'
  },
  {
    id: 'marcus_brennan',
    name: 'Superintendent Marcus Brennan',
    age: 61,
    role: 'The Puppet — Operations',
    alignment: 'Sloppy Corrupt',
    quote: 'Promotes loyalists, clears streets before fundraisers, and leaves paper trails at steakhouses.',
    pressurePoint: 'Developer bribes funding Marina condo, unsecured records, drunken bragging.',
    kompromatId: 'kp_brennan'
  }
];

export const LAW_ENFORCEMENT_FIGURES = [
  { id: 'cmdr_lena_torres', name: 'Commander Lena Torres', agency: 'NHPD Narcotics', boroughOrAgency: 'West / South', alignment: 'Hardliner', pressurePoint: 'Closing in on Ironworks containers without seeing the brass above her.', kompromatId: 'kp_torres' },
  { id: 'col_victor_lang', name: 'Colonel Victor Lang', agency: 'NHPD Hub Precinct', boroughOrAgency: 'Hub District', alignment: 'Corrupt', pressurePoint: 'Marina penthouse funded by Salazar bribes; leaks active probes.', kompromatId: 'kp_lang' },
  { id: 'major_carla_esposito', name: 'Major Carla Esposito', agency: 'NHPD Loft Homicide', boroughOrAgency: 'Loft District', alignment: 'Idealist', pressurePoint: 'Understaffed unit being quietly set up to fail against gang wars.', kompromatId: 'kp_esposito' },
  { id: 'capt_darius_wu', name: 'Captain Darius Wu', agency: 'NHPD Ironworks Precinct', boroughOrAgency: 'Ironworks', alignment: 'Pragmatic Corrupt', pressurePoint: 'Runs dock inspections like a toll booth; IA has flagged his accounts.', kompromatId: 'kp_wu' },
  { id: 'capt_dominick_rossi', name: 'Captain Dominick Rossi', agency: 'NHPD Precinct Brass', boroughOrAgency: 'Central', alignment: 'Compromised', pressurePoint: 'Steers squads toward petty street arrests to shield high-level syndicates.', kompromatId: 'kp_rossi' },
  { id: 'det_mara_kline', name: 'Detective Mara Kline', agency: 'NHPD Major Crimes', boroughOrAgency: 'West Borough', alignment: 'Wildcard Clean', pressurePoint: 'Obsessively digging into WestWave shipments and informant Rashid Walker.', kompromatId: 'kp_kline' },
  { id: 'det_elias_reed', name: 'Detective Elias Reed', agency: 'NHPD Major Crimes', boroughOrAgency: 'West / Central', alignment: 'Relentless', pressurePoint: 'Sleeps at the precinct tracing shell companies and recurring manifests.', kompromatId: 'kp_reed' },
  { id: 'det_mace_reilly', name: 'Detective Marcus “Mace” Reilly', agency: 'NHPD Loft Major Crimes', boroughOrAgency: 'Loft / West', alignment: 'Cynical Dogged', pressurePoint: 'Drinks Jameson overlooking the estuary; evidence vanishes every time he gets close.', kompromatId: 'kp_reilly' },
  { id: 'det_helena_pryce', name: 'Detective Helena Pryce', agency: 'Major Crimes / OCTF', boroughOrAgency: 'Citywide', alignment: 'Patient Clean', pressurePoint: 'Reads micro-tells across long-running organized crime probes.', kompromatId: 'kp_pryce' },
  { id: 'det_claire_mendoza', name: 'Detective Claire Mendoza', agency: 'NHPD South Major Crimes', boroughOrAgency: 'South Borough', alignment: 'Principled', pressurePoint: 'Haunted by her brother’s death in a Cartel crossfire.', kompromatId: 'kp_mendoza' },
  { id: 'sgt_frank_novak', name: 'Sergeant Frank Novak', agency: 'NHPD Loft Precinct', boroughOrAgency: 'Loft District', alignment: 'Corrupt Veteran', pressurePoint: 'Caught by rookie JJ Rivers collecting “taxes” from D-Block.', kompromatId: 'kp_novak' },
  { id: 'sgt_brick_holloway', name: 'Sergeant Malcolm “Brick” Holloway', agency: 'NHPD Loft Patrol', boroughOrAgency: 'Loft District', alignment: 'Mercenary', pressurePoint: 'Owes heavy gambling debts to organized crews.', kompromatId: 'kp_holloway' },
  { id: 'sgt_louis_harper', name: 'Sergeant Louis Harper', agency: 'Beat Sergeant', boroughOrAgency: 'West Borough', alignment: 'Juggling Bribes', pressurePoint: 'Gambling debts put him at risk of flipping on Irish, Salazar, or Black Mafia.', kompromatId: 'kp_harper' },
  { id: 'fbi_nathan_park', name: 'SSA Nathan Park', agency: 'FBI Organized Crime Squad', boroughOrAgency: 'Federal RICO', alignment: 'Surgical Ambitious', pressurePoint: 'Waiting to arrest Hayes only once the entire syndicate web is trapped.', kompromatId: 'kp_park' },
  { id: 'fbi_mara_vance', name: 'SA Mara Vance', agency: 'FBI Organized Crime Task Force', boroughOrAgency: 'Federal', alignment: 'Headline-Driven', pressurePoint: 'Pressure from D.C. to land fast indictments or face reassignment.', kompromatId: 'kp_vance' },
  { id: 'dea_val_delgado', name: 'SA Valeria “Val” Delgado', agency: 'DEA Field Office', boroughOrAgency: 'Hub Federal Bldg', alignment: 'Hardline', pressurePoint: 'Burn scars from cartel firebombing; trusts no local cop.', kompromatId: 'kp_delgado' },
  { id: 'atf_lucas_moreno', name: 'SA Lucas Moreno', agency: 'ATF Firearms Tracing', boroughOrAgency: 'Southpoint', alignment: 'Quiet Relentless', pressurePoint: 'Lost a partner in a Southpoint gun deal gone bad.', kompromatId: 'kp_moreno' },
  { id: 'atf_kieran_orourke', name: 'SA Kieran O’Rourke', agency: 'ATF Deep Cover', boroughOrAgency: '33 Maniacs MC', alignment: 'Half-Outlaw', pressurePoint: 'Embedded tracing full-auto switches—one wrong word burns years of work.', kompromatId: 'kp_orourke' },
  { id: 'dhs_nadia_petrov', name: 'Officer Nadia Petrov', agency: 'DHS Intelligence', boroughOrAgency: 'Ports / Data', alignment: 'Morally Flexible', pressurePoint: 'Overseas intelligence work was classified and far from clean.', kompromatId: 'kp_petrov' },
  { id: 'ausa_daniel_cross', name: 'AUSA Daniel Cross', agency: 'Federal Prosecutor', boroughOrAgency: 'City Hall / Court', alignment: 'Image-First', pressurePoint: 'Secret donor ties linking campaign cash to port manifests.', kompromatId: 'kp_cross' }
];

export const CITY_HALL_FIGURES = [
  { id: 'mayor_victor_chen', name: 'Mayor Victor Chen', age: 54, role: 'Mayor of New Haven', alignment: 'Compromised Reformer', quote: 'I didn’t sell out. I negotiated survival.', pressurePoint: 'Campaign debts to Erebus & Salazar Cartel; secret affair with aide Jessica Kim.', kompromatId: 'kp_mayor_chen' },
  { id: 'karen_westbrook', name: 'Deputy Mayor Karen Westbrook', age: 49, role: 'Chief Operating Officer', alignment: 'Scheming', quote: 'Victor is the face. I’m the foundation. Guess which lasts longer?', pressurePoint: 'Rigged city contracts cataloged to propel her 2028 mayoral run.', kompromatId: 'kp_westbrook' },
  { id: 'marcus_bell', name: 'Marcus Bell', age: 38, role: 'Chief of Staff & Fixer', alignment: 'Reckless', quote: 'Problems don’t disappear. They just need better narratives.', pressurePoint: 'Cocaine habit and incriminating text messages linking Chen to bribes.', kompromatId: 'kp_marcus_bell' },
  { id: 'diana_ruiz', name: 'Councilwoman Diana Ruiz', age: 45, role: 'West Borough Council', alignment: 'Conflicted', quote: 'I can’t help my people with clean hands and empty pockets.', pressurePoint: 'Takes Gojo-Kai funds funneled via Sakura Imports.', kompromatId: 'kp_ruiz' },
  { id: 'gregory_thorne', name: 'Councilman Gregory Thorne', age: 61, role: 'North Borough Council', alignment: 'Old-Guard Corrupt', quote: 'This city runs on deals. Always has, always will.', pressurePoint: 'Decades of mob/cartel ties protecting developer portfolios.', kompromatId: 'kp_thorne' },
  { id: 'thomas_nguyen', name: 'Thomas Nguyen', age: 44, role: 'Port Authority Director', alignment: 'Bought', quote: 'Ports move the economy. Some friction is… administrative.', pressurePoint: 'Manifest discrepancies approving WestWave runs to pay daughter’s med school.', kompromatId: 'kp_thomas_nguyen' },
  { id: 'sandra_okoye', name: 'Sandra Okoye', age: 39, role: 'Finance Commissioner', alignment: 'Clean Reformer', quote: 'Every dollar tells a story. Some are fiction.', pressurePoint: 'Pressured by Westbrook to rubber-stamp hollow municipal bonds.', kompromatId: 'kp_sandra_okoye' },
  { id: 'paul_dumont', name: 'Paul Dumont', age: 52, role: 'Planning & Zoning Commissioner', alignment: 'Thoroughly Bought', quote: 'Regulations are flexible. For the right consideration.', pressurePoint: 'Scarpino Family payoffs funding his upstate lakefront retirement.', kompromatId: 'kp_dumont' },
  { id: 'jessica_kim', name: 'Jessica Kim', age: 29, role: 'Mayor’s Scheduling Aide', alignment: 'Ambitious', quote: 'I’m not just his secret. I’m his strategy.', pressurePoint: 'Affair with Mayor Chen makes her a primary target of Marcus Bell.', kompromatId: 'kp_jessica_kim' },
  { id: 'derek_lawson', name: 'Derek Lawson', age: 33, role: 'Westbrook Research Director', alignment: 'Dirt Digger', quote: 'Information is power. I’m the powerhouse.', pressurePoint: 'Compiles blackmail dossiers using Hayes’s informants.', kompromatId: 'kp_lawson' },
  { id: 'angela_torres', name: 'Angela Torres', age: 26, role: 'Ruiz Legislative Assistant', alignment: 'Idealist', quote: 'We can change this city. I have to believe that.', pressurePoint: 'Potential whistleblower if she uncovers Sakura Imports funding.', kompromatId: 'kp_angela_torres' },
  { id: 'patricia_dole', name: 'Councilwoman Patricia Dole', age: 55, role: 'West-Central Council', alignment: 'Pragmatic Political Cover', quote: 'Distance and results. Never operational details.', pressurePoint: 'Seven years of PAC money and development fronts shielding zoning intel.', kompromatId: 'kp_dole' }
];

export const SITDOWN_TARGETS = [
  {
    id: 'roland_hayes',
    name: 'Commissioner Roland Hayes',
    title: 'NHPD Chiefs’ Council',
    districtId: 'city_hall',
    kompromatId: 'kp_hayes',
    stakesLabel: 'Precinct Shield / Case Pressure',
    quote: 'Every man wears a badge or a price tag. Most wear both.',
    composure: 95,
    patience: 80,
    reward: { localHeatDelta: -25, cleanCash: 0, dirtyCash: 0, caseProgress: 22, controlBoost: 15 }
  },
  {
    id: 'capt_darius_wu',
    name: 'Captain Darius Wu',
    title: 'Ironworks Precinct Commander',
    districtId: 'ironworks',
    kompromatId: 'kp_wu',
    stakesLabel: 'WestWave Port Inspection Clearance',
    quote: 'Nothing moves across my piers without a nod and an envelope.',
    composure: 75,
    patience: 75,
    reward: { openPortWindow: 3, localHeatDelta: -15, controlBoost: 20, caseProgress: 18 }
  },
  {
    id: 'isabella_salazar',
    name: 'Isabella Salazar',
    title: 'Head of Los Dragones (Salazar Cartel)',
    districtId: 'greenhaven',
    kompromatId: 'kp_salazar',
    stakesLabel: 'Container Margin & Truce Accord',
    quote: 'The product is irrelevant; the margins are what matter.',
    composure: 100,
    patience: 70,
    reward: { dirtyCash: 18000, controlBoost: 25, caseProgress: 25, openPortWindow: 2 }
  },
  {
    id: 'darius_monroe',
    name: 'Darius “King D” Monroe',
    title: 'The Black Mafia — Loft District',
    districtId: 'loft',
    kompromatId: 'kp_black_mafia',
    stakesLabel: 'Loft Strip Tribute & Territory',
    quote: 'These streets remember when cops wouldn’t patrol here.',
    composure: 85,
    patience: 70,
    reward: { dirtyCash: 11000, controlBoost: 25, caseProgress: 16 }
  },
  {
    id: 'uncle_wei',
    name: 'Wei “Uncle Wei” Chen',
    title: 'Jade Dragon Triad Patriarch',
    districtId: 'chinatown_seoul',
    kompromatId: 'kp_jade_dragon',
    stakesLabel: 'Chinatown Conduit & Quiet Passage',
    quote: 'Our ancestors survived emperors. We will survive the police.',
    composure: 95,
    patience: 65,
    reward: { cleanCash: 9000, launderBoost: 6000, controlBoost: 22, caseProgress: 20 }
  },
  {
    id: 'arben_kodra',
    name: 'Arben “The Butcher” Kodra',
    title: 'Albanian Syndicate Boss',
    districtId: 'eastgate',
    kompromatId: 'kp_albanians',
    stakesLabel: 'Eastgate Club Protection & Peace',
    quote: 'You can’t negotiate with ghosts. You burn them.',
    composure: 85,
    patience: 60,
    reward: { dirtyCash: 12000, controlBoost: 25, caseProgress: 18 }
  },
  {
    id: 'mayor_victor_chen',
    name: 'Mayor Victor Chen',
    title: 'City Hall Executive',
    districtId: 'city_hall',
    kompromatId: 'kp_mayor_chen',
    stakesLabel: 'Zoning Exemption / Federal Subpoena Check',
    quote: 'I didn’t sell out. I negotiated survival.',
    composure: 90,
    patience: 80,
    reward: { federalHeatDelta: -25, cleanCash: 12000, caseProgress: 28, controlBoost: 15 }
  },
  {
    id: 'nadine_blackmailer',
    name: 'Derek Lawson (Nadine’s Handler)',
    title: 'Westbrook Research Director',
    districtId: 'city_hall',
    kompromatId: 'kp_lawson',
    stakesLabel: 'Destroy Blackmail & Free Nadine Cole',
    quote: 'Information is power. You sure you can afford the invoice?',
    composure: 80,
    patience: 65,
    reward: { unlockContactId: 'nadine_cole', federalHeatDelta: -18, caseProgress: 22, cleanCash: 6000 }
  },
  {
    id: 'takeshi_yamamoto',
    name: 'Takeshi Yamamoto',
    title: 'Gojo-Kai Oyabun',
    districtId: 'marina',
    kompromatId: 'kp_gojo_kai',
    stakesLabel: 'Marina Gallery Laundering Pact',
    quote: 'Precision outlasts loudness every season.',
    composure: 90,
    patience: 75,
    reward: { cleanCash: 10000, launderBoost: 7500, controlBoost: 20, caseProgress: 18 }
  }
];
