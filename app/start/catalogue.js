/**
 * The Builder's price list for the /start/plan page (Vlad, 7 Dec 2026: "information must be identical to the Buy page in
 * terms of prices, options"). A copy of the lists inside components/BuyPage.jsx (basePackages, setups, addOnsList,
 * supportList, sumBuild) with the same arithmetic: US dollars as listed; Canadian dollars = the Canadian list price where
 * one is set (`cad`), otherwise the US price at the page's rate, rounded per line so the total equals the lines.
 * A price changed in BuyPage.jsx must be changed here in the same commit.
 */
export const CAD_RATE = 1.37;
export const BASE_PRICE = 9850;

export const BASES = [
  { v: 'classic', t: 'Classic', why: 'Three sink compartments, a pitcher rinser and a knock box. Pick this if you are not sure: it suits the stricter health rules.', badge: 'Most popular', d: '3-compartment sink with pitcher rinser and knock box.' },
  { v: 'cmfo', t: 'CMFO', why: 'One handwashing sink instead of three compartments. Pick this where your local health rules are less strict.', d: 'Compact Mobile Food Operation with one handwashing sink and a separate pitcher rinser and knock box.' },
  { v: 'iced', t: 'Iced Express', why: 'A big fridge in place of the coffee layout. Pick this for ice cream or bottled drinks.', d: 'Outfitted with a big-volume fridge, best for ice cream or bottled drinks operation.' },
  { v: 'custom', t: 'Custom', why: 'Pick this if none of these match your idea. Our team works out the layout with you.', d: 'None of these match your idea? Tell us after you send the form and our team works out the layout with you.' },
];

export const SETUPS = [
  { v: 'single-group', why: 'One espresso head, with the full set of barista tools. Pick this to start: it covers most coffee menus.', t: 'Single-group espresso machine', badge: 'Best starter setup', d: 'Fracino UK dual-fuel espresso machine, plus a full set of Coffee Bike barista appliances.', usd: 6000, cad: 9005, ul: 575, main: true },
  { v: 'double-group', why: 'Two espresso heads, so two drinks at once. Pick this if you expect queues at events and markets.', t: 'Double-group espresso machine', d: 'Fracino UK dual-fuel espresso machine, plus a full set of Coffee Bike barista appliances.', usd: 8000, cad: 11455, ul: 575, main: true },
  { v: 'single-counter', why: 'Adds a separate hot water tap. Pick this if you will sell a lot of tea or Americanos.', t: 'Single-group + countertop hot water dispenser', d: 'Fracino UK dual-fuel espresso machine and Fracino UK propane-powered Atlantis hot water dispenser, plus the barista appliances.', usd: 8000, ul: 575 },
  { v: 'single-multi', why: 'Espresso plus a propane grill. Pick this to sell hot dogs, waffles or other hot food beside the coffee.', t: 'Single-group + Multi Grill', d: 'Fracino UK dual-fuel espresso machine and Fracino UK propane-powered Multi Grill, ideal for hot dogs, waffles and more, plus the barista appliances.', usd: 8500, ul: 575 },
  { v: 'multi-grill', why: 'The grill without an espresso machine. Pick this for a hot food bike.', t: 'Multi Grill', d: 'Fracino UK propane-powered Multi Grill unit, ideal for hot dogs, waffles and more.', usd: 2500 },
  { v: 'open-concept', why: 'No machine fitted. Pick this with Iced Express or a custom idea.', t: 'Open concept', d: 'No machine fitted: for Iced Express or a custom layout.', usd: 0 },
];

export const PANTONE = { usd: 750 };

export const ADDONS = [
  { v: 'lithium', plain: 'Lithium batteries', why: 'Lighter than the standard lead-acid batteries. Pick this if you will ride often. Ships separately by air.', t: 'Lithium batteries package', d: 'The standard package comes with lead-acid batteries. Lithium carries an extra charge and separate air shipping.', usd: 975, suffix: '+ air shipping' },
  { v: 'extraLead', why: 'Pick this to ride further: about 10–15 km per pack, depending on the road.', t: 'Extra battery pack, lead-acid', d: 'One pack gives about 10–15 km of riding, two packs about 20–30 km, depending on the road.', usd: 285, group: 'extra' },
  { v: 'extraLithium', why: 'The lighter way to ride further: about 10–15 km per pack, depending on the road.', t: 'Extra battery pack, lithium', d: 'One pack gives about 10–15 km of riding, two packs about 20–30 km, depending on the road.', usd: 575, suffix: '+ air shipping', group: 'extra' },
  { v: 'led', plain: 'LED screen and soundbar', why: 'A 33-inch screen on the front for your menu, videos or a sponsor.', t: 'LED entertainment package', d: '33-inch LED screen and soundbar on the front panel.', usd: 850 },
  { v: 'latteArt', why: 'Prints a logo or picture on the drink. Pick this for branded events.', t: 'Latte art printer', d: 'Custom printed drinks for events, activations and branded experiences.', usd: 2150 },
  { v: 'nitro', plain: 'Cold brew tap', why: 'A tap tower with one keg. Pick this to pour cold brew or nitro coffee.', t: 'Nitro tap / cold brew module', d: 'Custom tap tower with one keg.', usd: 525 },
];

export const SUPPORT_INCLUDED = 'Owners’ community on Discord, plus the Coffee Bike setup video guide and manual';
export const SUPPORT = [
  { v: 'videoGuide', why: 'Pick this if you are new behind an espresso machine and learn well from video.', t: 'Barista video guide', badge: 'Recommended', d: 'How to become an efficient Coffee Bike barista, plus our advice on building a mobile business.', usd: 275 },
  { v: 'training', plain: 'Two days of barista training', why: 'One-on-one, in person in Vancouver, BC or live by video. Pick this if you have never made espresso.', t: 'Barista 1-on-1 training', d: 'Two days in person in Vancouver, BC, or live by video call, led by our trained supervisors.', usd: 850 },
  { v: 'consulting', why: 'Pick this if you do not know where to begin: our team studies your local requirements and guides you.', t: 'Mobile business consulting', d: 'Our team studies your local requirements and guides you through the overall process.', usd: 1950 },
  { v: 'digital', why: 'Pick this if you want your website, local search, social plan and ads set up for you.', t: 'Digital start-up package', d: 'Website, local SEO, a social media plan, help with Facebook and Instagram ads, marketing creatives and a CRM.', usd: 950, from: true },
];

/** One line's price in the market's money, as the Buy page shows it. */
export const priceIn = (market, usd, cad) => (market === 'ca' ? (cad ?? Math.round(usd * CAD_RATE)) : usd);
export const CUR = { us: 'US$', ca: 'CA$' };
export const money = (market, n) => `${CUR[market]}${Math.round(n).toLocaleString('en-US')}`;

/**
 * The three ready bikes on the /start/plan page: each is a layout and a machine from the lists above, with the Buy
 * page's own picture of that setup. No extras and no other choices on the page (Vlad, 7 Dec 2026).
 */
const PIC = (f) => `https://coffeebike.ca/wp-content/uploads/2026/05/${f}`;
export const SERVE = [
  { v: 'espresso', t: 'Espresso bike with a single-group machine', badge: 'Where most owners start', d: 'Lattes, cappuccinos, Americanos. One brewing head, and everything around it.', base: 'classic', setup: 'single-group', img: PIC('Single-Group.png') },
  { v: 'busy', t: 'Espresso bike with a double-group machine', d: 'The same bike with a bigger machine: two brewing heads, so two drinks at once.', base: 'classic', setup: 'double-group', img: PIC('Dual-group.jpg') },
  { v: 'food', t: 'Espresso and hot food', d: 'The espresso machine plus a grill for hot dogs, waffles and more.', base: 'classic', setup: 'single-multi', img: PIC('Espresso-and-Grill.png') },
  { v: 'custom', t: 'Custom inquiry', paren: '(ice cream, hot dogs, we can make it all - just ask)', d: 'Have a different idea? Tell us what you want to serve and our team works out the layout with you.', base: 'custom', setup: 'open-concept', ask: true, img: PIC('Iced-Express.png') },
];

export const START_PICK = { serve: 'espresso', base: 'classic', setup: 'single-group', ul: false, pantone: false, addons: [], support: [] };

/** The chosen build as lines and a total (the Buy page's sumBuild). `from` = a "starts at" service is in it. */
export function sumBuild(market, pick) {
  const lines = [];
  const base = BASES.find((b) => b.v === pick.base) || BASES[0];
  lines.push({ t: `Base package: ${base.t}`, n: priceIn(market, BASE_PRICE) });
  const setup = SETUPS.find((s) => s.v === pick.setup) || SETUPS[0];
  lines.push({ t: setup.t, n: priceIn(market, setup.usd, setup.cad) });
  if (pick.ul && setup.ul) lines.push({ t: 'UL certification', n: priceIn(market, setup.ul) });
  if (pick.pantone) lines.push({ t: 'Custom Pantone colour', n: priceIn(market, PANTONE.usd) });
  ADDONS.filter((a) => pick.addons.includes(a.v)).forEach((a) => lines.push({ t: a.t, n: priceIn(market, a.usd) }));
  const support = SUPPORT.filter((s) => pick.support.includes(s.v));
  support.forEach((s) => lines.push({ t: s.t, n: priceIn(market, s.usd), from: s.from }));
  return { lines, total: lines.reduce((sum, l) => sum + l.n, 0), from: support.some((s) => s.from), espresso: /group/.test(setup.v) || setup.v.startsWith('single') };
}
