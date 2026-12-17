/* ==========================================================================
   Universal parts + Parking A/C — cards that sit outside the brand/model grid
   Used by build/build-catalogue.js (cards) and build/build-parking-pages.js
   ========================================================================== */
'use strict';

const PHOTO = (slug) => `assets/img/parts/${slug}.jpg`;

/* --------------------------------------------------------------- universal
   8 compressors + 8 condensers. Pages already exist under /products/{cat}/{slug}/
   (generated from #productData), so we only link to them.                    */
const UNIVERSAL = [
  /* --------------------------------------------------------- compressors */
  {
    cat: 'compressor', sub: 'universal', pid: 'comp-sd508', code: 'SD-508',
    slug: 'sd-508', url: '/products/compressors/sd-508/',
    title: 'SD-508 Belt Drive',
    chips: ['138 cc', 'Belt drive', 'R134a'],
    desc: 'Seven-piston swash-plate body with a 12V or 24V clutch — the workhorse core for engine-driven systems on light and medium trucks.',
    img: PHOTO('sd-508'),
    specs: [['Type', 'Seven-piston swash plate'], ['Drive', 'Belt, A/B section'], ['Clutch', '12V or 24V, 1A / 2A'], ['Refrigerant', 'R134a'], ['Application', 'Light and medium trucks'], ['Packing', 'One unit per foam-lined carton']]
  },
  {
    cat: 'compressor', sub: 'universal', pid: 'comp-sd7h15', code: 'SD-7H15',
    slug: 'sd-7h15', url: '/products/compressors/sd-7h15/',
    title: 'SD-7H15 Belt Drive',
    chips: ['155 cc', 'Belt drive', '24V'],
    desc: 'Higher displacement version of the SD platform for long-haul trucks and buses that run the blower on full speed in high ambient heat.',
    img: PHOTO('sd-7h15'),
    specs: [['Type', 'Seven-piston swash plate'], ['Drive', 'Belt, 8-rib'], ['Clutch', '24V, 2A'], ['Refrigerant', 'R134a'], ['Application', 'Heavy trucks, buses'], ['Packing', 'One unit per foam-lined carton']]
  },
  {
    cat: 'compressor', sub: 'universal', pid: 'comp-5h09', code: '5H09',
    slug: '5h09', url: '/products/compressors/5h09/',
    title: '5H09 Belt Drive',
    chips: ['90 cc', 'Belt drive', '12V'],
    desc: 'Five-cylinder unit sized for smaller engine bays where the SD body will not fit, with the same mounting footprint as the 5H14.',
    img: PHOTO('5h09'),
    specs: [['Type', 'Five-cylinder axial'], ['Drive', 'Belt, A section'], ['Clutch', '12V, 1A'], ['Refrigerant', 'R134a'], ['Application', 'Light trucks, vans'], ['Packing', 'One unit per carton']]
  },
  {
    cat: 'compressor', sub: 'universal', pid: 'comp-5h14', code: '5H14',
    slug: '5h14', url: '/products/compressors/5h14/',
    title: '5H14 Belt Drive',
    chips: ['138 cc', 'Belt drive', '24V'],
    desc: 'Larger five-cylinder body for buses and tractors — pulls down a long duct run without the clutch cycling every few minutes.',
    img: PHOTO('5h14'),
    specs: [['Type', 'Five-cylinder axial'], ['Drive', 'Belt, 8-rib'], ['Clutch', '24V, 2A'], ['Refrigerant', 'R134a'], ['Application', 'Buses, tractors'], ['Packing', 'One unit per carton']]
  },
  {
    cat: 'compressor', sub: 'universal', pid: 'comp-tm16', code: 'TM-16',
    slug: 'tm-16-electric', url: '/products/compressors/tm-16-electric/',
    title: 'TM-16 Electric Drive',
    chips: ['12V', 'Electric', 'Engine-off'],
    desc: 'Electric compressor for engine-off cooling and battery-electric conversions — no belt, no engine running, wired straight to the auxiliary battery.',
    img: PHOTO('tm-16-electric'),
    specs: [['Type', 'Electric scroll'], ['Supply', '12V DC'], ['Cooling', 'Engine-off / parking duty'], ['Refrigerant', 'R134a'], ['Application', 'Van and light-truck conversions'], ['Packing', 'One unit per carton']]
  },
  {
    cat: 'compressor', sub: 'universal', pid: 'comp-tm21', code: 'TM-21',
    slug: 'tm-21-electric', url: '/products/compressors/tm-21-electric/',
    title: 'TM-21 High Output',
    chips: ['24V', 'Electric', 'High output'],
    desc: 'Higher-output electric compressor for sleeper units and dual-zone builds where one TM-16 cannot hold the set point overnight.',
    img: PHOTO('tm-21-electric'),
    specs: [['Type', 'Electric scroll'], ['Supply', '24V DC'], ['Cooling', 'Sleeper and dual-zone duty'], ['Refrigerant', 'R134a'], ['Application', 'Trucks, RVs'], ['Packing', 'One unit per carton']]
  },
  {
    cat: 'compressor', sub: 'universal', pid: 'comp-tm31', code: 'TM-31',
    slug: 'tm-31-electric', url: '/products/compressors/tm-31-electric/',
    title: 'TM-31 High Voltage',
    chips: ['HV', 'Electric', 'EV'],
    desc: 'High-voltage electric compressor for new-energy trucks and electric buses, supplied with the connector and mounting bushes for the original position.',
    img: PHOTO('tm-31-electric'),
    specs: [['Type', 'Electric scroll, high voltage'], ['Supply', 'High-voltage DC'], ['Cooling', 'Battery-electric HVAC'], ['Refrigerant', 'R134a / R1234yf'], ['Application', 'Electric trucks, buses'], ['Packing', 'One unit per carton']]
  },
  {
    cat: 'compressor', sub: 'universal', pid: 'comp-clutch', code: 'CL-24V',
    slug: 'cl-24v', url: '/products/compressors/cl-24v/',
    title: 'Clutch Coil Kit',
    chips: ['24V', 'Service part', 'Coil + pulley'],
    desc: 'Replacement magnetic clutch coils, pulleys and hubs for the compressors in this range — the usual fix when a system cools only above idle.',
    img: PHOTO('cl-24v'),
    specs: [['Type', 'Magnetic clutch assembly'], ['Supply', '24V DC coil'], ['Includes', 'Coil, pulley, hub, shims'], ['Fitment', 'Matches our SD and 5H bodies'], ['Application', 'Workshop repair'], ['Packing', 'One kit per box']]
  },

  /* ----------------------------------------------------------- condensers */
  {
    cat: 'condenser', sub: 'universal', pid: 'cd-2400', code: 'CD-2400',
    slug: 'cd-2400-twin-fan', url: '/products/condensers/cd-2400-twin-fan/',
    title: '2400 Parallel-Flow Set',
    chips: ['Twin fan', '12V / 24V', 'Parallel-flow'],
    desc: 'Heavy-duty parallel-flow core with two electric fans and a galvanised frame — built for continuous duty in hot, dusty markets.',
    img: PHOTO('cd-2400'),
    specs: [['Type', 'Parallel-flow condenser with twin fans'], ['Fan supply', '12V or 24V'], ['Mounting', 'Front or side, bracket set supplied'], ['Refrigerant', 'R134a'], ['Application', 'Medium and heavy trucks'], ['Packing', 'One set per carton']]
  },
  {
    cat: 'condenser', sub: 'universal', pid: 'cd-1800', code: 'CD-1800',
    slug: 'cd-1800', url: '/products/condensers/cd-1800/',
    title: '1800 Single Fan',
    chips: ['Single fan', '12V', 'Light truck'],
    desc: 'Single-fan condenser sized for light trucks and van conversions, where a twin-fan set will not fit behind the grille.',
    img: PHOTO('cd-1800'),
    specs: [['Type', 'Parallel-flow condenser with single fan'], ['Fan supply', '12V'], ['Mounting', 'Front mount, bracket set supplied'], ['Refrigerant', 'R134a'], ['Application', 'Light trucks, vans'], ['Packing', 'One set per carton']]
  },
  {
    cat: 'condenser', sub: 'universal', pid: 'cd-3000', code: 'CD-3000',
    slug: 'cd-3000', url: '/products/condensers/cd-3000/',
    title: '3000 Heavy Duty',
    chips: ['Oversized', 'High ambient', 'Bare core'],
    desc: 'Oversized core for hot-climate markets and continuous duty — the extra face area keeps head pressure down when the truck idles for hours.',
    img: PHOTO('cd-3000'),
    specs: [['Type', 'Parallel-flow core'], ['Fan supply', 'Fan module ordered separately'], ['Mounting', 'Bracket set supplied'], ['Refrigerant', 'R134a'], ['Application', 'Heavy trucks, hot climates'], ['Packing', 'One core per carton']]
  },
  {
    cat: 'condenser', sub: 'universal', pid: 'cd-fan24', code: 'CD-FAN-24',
    slug: 'cd-fan-24', url: '/products/condensers/cd-fan-24/',
    title: 'Fan Module · 24V',
    chips: ['24V', 'Service part', 'Shroud + motor'],
    desc: 'Replacement fan shrouds and 24V motors matched to our condenser frames — the cheapest fix when a fan seizes or runs backwards.',
    img: PHOTO('cd-fan-24'),
    specs: [['Type', 'Condenser fan module'], ['Supply', '24V DC'], ['Includes', 'Shroud, motor, blade'], ['Fitment', 'Our CD frames'], ['Application', 'Workshop repair'], ['Packing', 'One module per box']]
  },
  {
    cat: 'condenser', sub: 'universal', pid: 'cd-roof', code: 'CD-ROOF-1',
    slug: 'cd-roof-1', url: '/products/condensers/cd-roof-1/',
    title: 'Roof-top Condenser',
    chips: ['Roof mount', '12V / 24V', 'Van conversion'],
    desc: 'Roof-mounted condenser for van and light-truck conversions where the front grille is already occupied by the radiator.',
    img: PHOTO('cd-roof-1'),
    specs: [['Type', 'Roof-mounted condenser unit'], ['Fan supply', '12V or 24V'], ['Mounting', 'Roof deck, sealing kit supplied'], ['Refrigerant', 'R134a'], ['Application', 'Vans, RVs, conversions'], ['Packing', 'One unit per carton']]
  },
  {
    cat: 'condenser', sub: 'universal', pid: 'cd-pf300', code: 'CD-PF-300',
    slug: 'cd-pf-300', url: '/products/condensers/cd-pf-300/',
    title: 'Parallel-Flow Core',
    chips: ['Compact', 'Bare core', 'Retrofit'],
    desc: 'Compact parallel-flow core for tight engine bays — supplied bare so a workshop can reuse the existing fan and brackets.',
    img: PHOTO('cd-pf-300'),
    specs: [['Type', 'Parallel-flow core'], ['Fan supply', 'Reuses existing fan'], ['Mounting', 'Universal brackets'], ['Refrigerant', 'R134a'], ['Application', 'Retrofit and repair'], ['Packing', 'One core per carton']]
  },
  {
    cat: 'condenser', sub: 'universal', pid: 'cd-van12', code: 'CD-VAN-12',
    slug: 'cd-van-12', url: '/products/condensers/cd-van-12/',
    title: 'Van Compact Unit',
    chips: ['Compact', '12V', 'Cargo van'],
    desc: 'Front-mounted condenser sized for cargo van grilles and bumpers, with the inlet and outlet on the same side to shorten the line set.',
    img: PHOTO('cd-van-12'),
    specs: [['Type', 'Parallel-flow condenser'], ['Fan supply', '12V'], ['Mounting', 'Front mount, bracket set supplied'], ['Refrigerant', 'R134a'], ['Application', 'Cargo vans'], ['Packing', 'One unit per carton']]
  },
  {
    cat: 'condenser', sub: 'universal', pid: 'cd-serp', code: 'CD-SERP',
    slug: 'cd-serp', url: '/products/condensers/cd-serp/',
    title: 'Serpentine Tube',
    chips: ['Serpentine', 'Bare core', 'Legacy fleet'],
    desc: 'Replacement serpentine condenser for older fleet platforms — drop-in core that keeps the original pipe run and fan position.',
    img: PHOTO('cd-serp'),
    specs: [['Type', 'Serpentine tube and fin'], ['Fan supply', 'Reuses existing fan'], ['Mounting', 'Original position'], ['Refrigerant', 'R134a'], ['Application', 'Legacy trucks and vans'], ['Packing', 'One core per carton']]
  }
];

/* ------------------------------------------------------------- parking A/C
   Engine-off 12V / 24V units. No vehicle brand: one SKU covers most trucks,
   vans, RVs and pickups that have room for the unit.                        */
const PARKING = [

  /* ------------------------------------------------------- complete kits
     Photographed as full crates: outdoor unit, indoor unit, condenser and
     fans, compressor, line set and every fitting in one box.               */
  {
    cat: 'parking', sub: '', pid: 'pac-404-kit', code: 'PAC-404-100',
    slug: '404-100-ac-kit', url: '/products/parking-ac/404-100-ac-kit/',
    title: '404-100 Complete A/C Kit',
    chips: ['Full kit', 'Twin-fan condenser', '12V / 24V'],
    desc: 'One crate with the parallel-flow condenser and its twin fans, the compressor, the two-outlet indoor unit, the filter drier, the hose run and every fitting — a workshop can quote a whole installation from a single box.',
    img: PHOTO('pac-404-kit'), w: 1000, h: 1000,
    specs: [['Type', 'Complete system kit'], ['Includes', 'Condenser with twin fans, compressor, indoor unit, filter drier, hose, fittings'], ['Supply', '12V or 24V DC — confirm before ordering'], ['Refrigerant', 'R134a'], ['Indoor unit', 'Two adjustable outlets'], ['Application', 'Trucks, vans, RVs, pickups']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-480-kit', code: 'PAC-480-4',
    slug: '480-parking-ac-kit', url: '/products/parking-ac/480-parking-ac-kit/',
    title: '480 Parking A/C Kit · 4 Outlets',
    chips: ['4 outlets', 'Backpack + indoor', 'Full kit'],
    desc: 'Compact outdoor unit measuring 600 × 490 × 210 mm, paired with a 455 × 230 mm four-outlet indoor unit, remote, insulated hoses, mounting rail and fixings — the size that suits sleepers and van bodies with limited wall space.',
    img: PHOTO('pac-480-kit'), w: 1000, h: 1000,
    specs: [['Type', 'Backpack kit (outdoor + indoor unit)'], ['Outdoor unit', '600 × 490 × 210 mm'], ['Indoor unit', '455 × 230 mm, four outlets'], ['Supply', '12V or 24V DC — confirm before ordering'], ['Includes', 'Remote, line set, insulation, mounting rail, fixings'], ['Application', 'Trucks, vans, RVs, pickups']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-848-kit', code: 'PAC-848-6',
    slug: '848-parking-ac-kit', url: '/products/parking-ac/848-parking-ac-kit/',
    title: '848 Parking A/C Kit · 6 Outlets',
    chips: ['6 outlets', 'Digital panel', 'Electric compressor'],
    desc: 'Six rectangular outlets and a digital control panel in the indoor unit, with an electric compressor, a fan-cooled condenser, insulated line set and the full bracket and fitting pack — a complete engine-off system in one crate.',
    img: PHOTO('pac-848-kit'), w: 1000, h: 1000,
    specs: [['Type', 'Split kit (electric compressor)'], ['Indoor unit', 'Six rectangular outlets, digital panel'], ['Supply', '12V or 24V DC — confirm before ordering'], ['Refrigerant', 'R134a'], ['Includes', 'Compressor, condenser with fan, line set, brackets, fittings'], ['Application', 'Trucks, vans, RVs']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-868-kit', code: 'PAC-868-8',
    slug: '868-parking-ac-kit', url: '/products/parking-ac/868-parking-ac-kit/',
    title: '868 Parking A/C Kit · 8 Round Vents',
    chips: ['8 vents', 'Round louvres', 'Electric compressor'],
    desc: 'Slim indoor unit with eight round adjustable vents for long bodies and multi-bunk sleepers, supplied with the electric compressor, fan-cooled condenser, line set, brackets and fittings as one kit.',
    img: PHOTO('pac-868-kit'), w: 1000, h: 1000,
    specs: [['Type', 'Split kit (electric compressor)'], ['Indoor unit', 'Eight round vents, digital panel'], ['Supply', '12V or 24V DC — confirm before ordering'], ['Refrigerant', 'R134a'], ['Includes', 'Compressor, condenser with fan, line set, brackets, fittings'], ['Application', 'Long-haul trucks, RVs']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-backpack-4-kit', code: 'PAC-BP-4',
    slug: 'backpack-parking-ac-kit-4-outlet', url: '/products/parking-ac/backpack-parking-ac-kit-4-outlet/',
    title: 'Backpack Kit · 4-Outlet Indoor Unit',
    chips: ['Backpack', '4 outlets', 'Full kit'],
    desc: 'Red backpack outdoor unit with a white four-outlet indoor unit, remote, insulated hose pair, sealing blanket and the small parts bag — the layout that keeps the roof clear on trucks and vans.',
    img: PHOTO('pac-backpack-4-kit'), w: 1000, h: 1000,
    specs: [['Type', 'Backpack kit (outdoor + indoor unit)'], ['Indoor unit', 'Four outlets with gold bezels'], ['Supply', '12V or 24V DC — confirm before ordering'], ['Refrigerant', 'R134a'], ['Includes', 'Remote, line set, insulation, blanket, fixings'], ['Application', 'Trucks, vans, RVs, pickups']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-12-backpack', code: 'PAC-12-BP',
    slug: 'pac-12-backpack', url: '/products/parking-ac/pac-12-backpack/',
    title: '12V Backpack Parking A/C',
    chips: ['12V', '8,000 BTU', 'Backpack'],
    desc: 'Vertical outdoor unit that hangs on the rear wall of the sleeper or body — brushless fan, powder-coated steel shell, wired straight to the auxiliary battery.',
    img: PHOTO('pac-12-backpack-red'),
    specs: [['Type', 'Backpack (vertical outdoor unit)'], ['Supply', '12V DC'], ['Cooling capacity', '8,000 BTU / 2.3 kW'], ['Refrigerant', 'R134a'], ['Current draw', 'Approx. 35 A at full speed'], ['Application', 'Trucks, vans, RVs, pickups']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-24-backpack', code: 'PAC-24-BP',
    slug: 'pac-24-backpack', url: '/products/parking-ac/pac-24-backpack/',
    title: '24V Backpack Parking A/C Kit',
    chips: ['24V', '9,000 BTU', 'Full kit'],
    desc: 'Outdoor unit, indoor unit and insulated line set in one crate — the fastest way to add engine-off cooling to a long-haul truck.',
    img: PHOTO('pac-24-backpack-red'),
    specs: [['Type', 'Backpack kit (outdoor + indoor unit)'], ['Supply', '24V DC'], ['Cooling capacity', '9,000 BTU / 2.6 kW'], ['Refrigerant', 'R134a'], ['Includes', 'Line set, drain, brackets, fixings'], ['Application', 'Trucks, vans, RVs, pickups']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-12-split', code: 'PAC-12-SP',
    slug: 'pac-12-split', url: '/products/parking-ac/pac-12-split/',
    title: '12V Split Parking A/C',
    chips: ['12V', 'Split', '4 outlets'],
    desc: 'Separate outdoor and indoor units so the condenser can sit outside the body while the evaporator stays inside — the usual layout for sleepers and box bodies.',
    img: PHOTO('pac-12-split'),
    specs: [['Type', 'Split system'], ['Supply', '12V DC'], ['Indoor unit', '4 outlets, 3-speed'], ['Refrigerant', 'R134a'], ['Includes', 'Line set and drain'], ['Application', 'Trucks, vans, RVs']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-24-split', code: 'PAC-24-SP',
    slug: 'pac-24-split', url: '/products/parking-ac/pac-24-split/',
    title: '24V Split Parking A/C',
    chips: ['24V', 'Split', '4 outlets'],
    desc: 'Same split layout on 24V for heavy trucks — the outdoor unit takes the heat load outside the sleeper and the indoor unit keeps the duct run short.',
    img: PHOTO('pac-24-split'),
    specs: [['Type', 'Split system'], ['Supply', '24V DC'], ['Indoor unit', '4 outlets, 3-speed'], ['Refrigerant', 'R134a'], ['Includes', 'Line set and drain'], ['Application', 'Heavy trucks, RVs']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-12-roof', code: 'PAC-12-RF',
    slug: 'pac-12-roof', url: '/products/parking-ac/pac-12-roof/',
    title: '12V Rooftop Parking A/C',
    chips: ['12V', 'Roof mount', 'Low profile'],
    desc: 'Low-profile roof unit for vans and RVs — keeps the body walls clear and puts the condenser where it gets unobstructed air.',
    img: PHOTO('pac-12-roof'),
    specs: [['Type', 'Roof-mounted unit'], ['Supply', '12V DC'], ['Cooling capacity', '8,000 BTU / 2.3 kW'], ['Refrigerant', 'R134a'], ['Mounting', 'Roof opening, sealing kit supplied'], ['Application', 'Vans, RVs, pickups']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-24-roof', code: 'PAC-24-RF',
    slug: 'pac-24-roof', url: '/products/parking-ac/pac-24-roof/',
    title: '24V Rooftop Parking A/C',
    chips: ['24V', 'Roof mount', 'Slim deck'],
    desc: 'Slim roof deck unit for trucks and buses on 24V, with the fan and coil in one sealed housing so road dust does not settle on the core.',
    img: PHOTO('pac-24-roof'),
    specs: [['Type', 'Roof-mounted unit'], ['Supply', '24V DC'], ['Cooling capacity', '9,000 BTU / 2.6 kW'], ['Refrigerant', 'R134a'], ['Mounting', 'Roof opening, sealing kit supplied'], ['Application', 'Trucks, buses, RVs']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-12-underbunk', code: 'PAC-12-UB',
    slug: 'pac-12-underbunk', url: '/products/parking-ac/pac-12-underbunk/',
    title: '12V Under-Bunk Indoor Unit',
    chips: ['12V', 'Indoor unit', 'Under-bunk'],
    desc: 'Indoor evaporator unit that fits under the bunk or against a side wall — pairs with any of our 12V outdoor units when the roof has to stay clear.',
    img: PHOTO('pac-12-underbunk'),
    specs: [['Type', 'Indoor evaporator unit'], ['Supply', '12V DC'], ['Outlets', 'Four, adjustable louvres'], ['Refrigerant', 'R134a'], ['Mounting', 'Under-bunk or side wall'], ['Application', 'Trucks, vans, RVs']]
  },
  {
    cat: 'parking', sub: '', pid: 'pac-24-8outlet', code: 'PAC-24-8K',
    slug: 'pac-24-8-outlet', url: '/products/parking-ac/pac-24-8-outlet/',
    title: '24V Parking A/C Kit · 8 Outlets',
    chips: ['24V', '8 outlets', 'Full kit'],
    desc: 'Wide indoor unit with eight outlets for long bodies and multi-bunk sleepers, supplied with the outdoor unit, line set and fittings as one kit.',
    img: PHOTO('pac-24-8-outlet'),
    specs: [['Type', 'Split kit, wide indoor unit'], ['Supply', '24V DC'], ['Outlets', 'Eight, adjustable louvres'], ['Refrigerant', 'R134a'], ['Includes', 'Outdoor unit, line set, fittings'], ['Application', 'Long-haul trucks, RVs']]
  },
];

module.exports = { UNIVERSAL, PARKING };
