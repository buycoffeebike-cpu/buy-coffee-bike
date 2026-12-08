// Content for the Google Ads landing page (/start and /start/<intent>). Every claim here is either on the main
// sales page already (prices, warranty, testimonials, process, the earnings calculator) or sourced beside
// MONEY_ROWS. No income claims in the copy; the calculator shows the visitor's own estimate.

export const IMG = (p) => `https://coffeebike.ca/wp-content/uploads/${p}`;

export const LOGO = IMG('2025/04/cofee_bike_logo_rwhite_transparent.png');
export const HERO = IMG('2026/05/open-ready.jpg.jpg');
// Coffee Bike Vol. 2 only (founder, 29 Sept 2026): the founder with the red bike, the bike in the city and indoors,
// and the three studio sides. Every photo appears once (the founder photo was the indoor shot reframed).
export const PHOTOS = {
  // the hero shows the whole bike (Vlad, 10 Nov 2026: "where Coffee Bike is shown better"): the studio customer-side photo
  hero: { src: IMG("2025/05/Coffee-Bike-Customer-Side-scaled.jpg"), w: 2560, h: 2499, alt: "Coffee Bike Vol. 2: a red espresso bar on an electric cargo bike, canopy open, Espresso Bar sign up" },
  founder: { src: IMG("2025/05/IMG_3409-scaled.jpeg"), w: 2560, h: 1707, alt: "Vlad Priadko, founder of Coffee Bike World, beside an open red Coffee Bike in downtown Vancouver" },
  boardwalk: { src: IMG("2025/05/Coffee-Bike-Vol.-2-1-scaled.jpg"), w: 1920, h: 2560, alt: "A red Coffee Bike open for service on a waterfront boardwalk" },
  indoors: { src: IMG("2025/05/IMG_3403-scaled.jpeg"), w: 1707, h: 2560, alt: "A red Coffee Bike riding indoors, closed for the move" },
  customerSide: { src: IMG("2025/05/Coffee-Bike-Customer-Side-scaled.jpg"), w: 2560, h: 2499, alt: "Coffee Bike Vol. 2, customer side, canopy open" },
  baristaSide: { src: IMG("2025/05/Coffee-Bike-Barista-Side-scaled.jpg"), w: 2560, h: 2415, alt: "Coffee Bike Vol. 2, barista side with the espresso machine and sinks" },
  closed: { src: IMG("2025/05/Coffee-Bike-Closed-2-scaled.jpg"), w: 2560, h: 1905, alt: "Coffee Bike Vol. 2 closed for riding" },
};
export const FOUNDER = IMG('2025/05/Mobile-Espresso-Bar-scaled.jpeg');
export const DRAGONS = IMG('2026/05/Dragons-Den-2.png');
export const SPEC_SHEET = IMG('2026/05/Coffee_Bike_Vol_2_Specifications.pdf');

export const QUOTE_FORM_ID = 'xnay3GGsJKCfqhvw55Yx';
export const QUOTE_FORM_URL = `https://link.coffeebike.ca/widget/form/${QUOTE_FORM_ID}`;
export const CALL_URL = 'https://link.coffeebike.ca/widget/bookings/coffeebike';
export const DEPOSIT_URL = 'https://buy.stripe.com/cNibJ31nd3QeczHfjnaVa07';
export const FINANCING_URL = 'https://apply.ifinancecanada.com/23545';
/** US financing (founder, 29 Oct 2026): Equinox Funding, on approved credit; the buyer enters Coffee Bike World as the vendor and the build total in USD. */
export const EQUINOX_URL = 'https://equinox-funding.com/efapplication/';
export const WALKTHROUGH_ID = 'uVGy63fO6uk';
/** Black Friday 2026 (founder, 20 Nov 2026): off a fully equipped Coffee Bike, first 5 bikes, orders placed by Dec 2.
 *  US pages carry the US and international amount, Canadian pages the Canadian one. Ends by itself: BF_UNTIL is the
 *  first moment of 3 Dec in Vancouver (UTC-7); the layout hides every .bf-offer element from then on. */
export const BF_UNTIL = 1796000000000; // ended early on 1 Dec 2026 on Vlad's word ("reverse all Black Friday promotions ... now"); was 1796281200000 = 3 Dec 00:00 Vancouver
export const BF_SPRING = 'Order now and be ready to serve by spring 2027.';
// Vlad, 21 Nov 2026: the $250 deposit is fully refundable, and one placed by Dec 2 locks in the Black Friday discount
export const BF_DEPOSIT = 'A fully refundable $250 deposit placed by Dec 2 locks in your discount.';
export const BF = {
  us: { off: 'US$1,500', short: 'Black Friday: US$1,500 off · order by Dec 2', line: 'Black Friday: US$1,500 off a fully equipped Coffee Bike.', terms: 'First 5 bikes. Orders placed by Dec 2.' },
  ca: { off: 'CA$2,250', short: 'Black Friday: CA$2,250 off · order by Dec 2', line: 'Black Friday: CA$2,250 off a fully equipped Coffee Bike.', terms: 'First 5 bikes. Orders placed by Dec 2.' },
};

// Google Ads: account tag and the conversion this page fires when the quote form is sent
export const ADS_TAG = 'AW-369959194';
export const ADS_CONVERSION = 'AW-369959194/fgpSCMzoj4kdEJrCtLAB';

/** The Coffee Bike OS stores each request, then creates the GoHighLevel contact and Bike Sales opportunity. */
export const LEAD_API = process.env.NEXT_PUBLIC_LEAD_API || 'https://coffee-bike-os.vercel.app/api/v1/web/bike-inquiry';
/** The same OS: free call times (GET /call-slots) and the booking (POST /call-booking) for the pages' own time picker. */
export const CALL_API = LEAD_API.replace(/\/bike-inquiry$/, '');
/** The same OS: the code step for visitors it checks by text (POST /phone-check: confirm the code, or text a new one). */
export const PHONE_API = `${CALL_API}/phone-check`;
/** The same OS, to be built: name and city added to a lead after the texted code (the Google page's variant A asks them on the thank-you). */
export const DETAILS_API = `${CALL_API}/lead-details`;
/** WhatsApp Business number connected to GoHighLevel (messages land in the CRM). Offered as WhatsApp only, never as a number to call. */
export const WHATSAPP = 'https://wa.me/17786558631';
/** `source` 'google' adds a reference line the OS reads to tag the CRM contact "whatsapp - google ad" (Vlad, 10 Nov 2026). */
export const whatsappLink = (market, source) => `${WHATSAPP}?text=${encodeURIComponent(`Hi Coffee Bike World! I have a question about a Coffee Bike (${market === 'ca' ? 'Canada' : 'US'}).${source === 'google' ? ' Ref: Google ad' : ''}`)}`;
export const EMAIL = 'coffeebike@vladvik.com';
export const ADDRESS = '1356 Frances St, Vancouver, BC V5L 1Y9';

/**
 * Prices by market (founder, 13 Oct 2026, replacing the 28 Sept "typical build, never a from price" wording): "Starts
 * at 15850 USD and 22500 CAD for a fully equipped unit (as it goes higher with each upgrade)". CA$22,500 is before tax.
 */
export const MARKETS = {
  us: {
    key: "us",
    base: "/start",
    typical: "US$15,850",
    fitQuestion: "Fully equipped Coffee Bikes start at US$15,850. Does that fit your plan?",
    ownersIn: "Owners in Florida, Arizona, Oregon and California",
    heroPrice: "From US$15,850",
    heroPriceNote: "fully equipped, before tax. Shipping quoted to your address",
    sticky: { k: "Fully equipped from", v: "US$15,850" },
    // the Google page's price card (variant A, local build 1 Nov 2026): what configured builds came to in the bike registry
    // (median CA$27,300 since 2025; the US rows read as CAD ≈ US$19,800), in line with the financing banner's US$20,000
    // basis. A range of what owners spend, never a second from-price.
    spend: { k: "What most owners spend, with upgrades", v: "US$18,000–22,000" },
    stickyMonthly: "from US$299/mo",
    financingNote: "Financing from US$299/month (up to 84 months) through Equinox Funding, on approved credit.",
    lender: { name: "Equinox Funding", href: EQUINOX_URL },
    fitLine: "A fully equipped Coffee Bike starts at US$15,850 before tax and shipping, and the price goes up with each upgrade you choose.",
    // financing is offered as "explore", never "apply" (Astra review, 31 Oct 2026): a buyer admits needing funding without facing a
    // credit decision on question 4. US: Equinox Funding since 29 Oct 2026; Canada: iFinance. No lower-cost answer either,
    // there is little to offer below a typical build (founder, 1 Oct 2026), so a stretched budget goes to the call
    // `short`: the one-screen form's boxes (21 Oct 2026); the step-by-step form shows the full line
    fit: [
      { v: "fits", t: "Yes, I can plan around that", short: "Yes" },
      { v: "talk", t: "Close, I'd like to talk it through", short: "Need to discuss" },
      { v: "finance", t: "Explore financing", d: "Through Equinox Funding, on approved credit", short: "Explore financing" },
      { v: "unsure", t: "Not sure yet", short: "Not yet" },
    ],
    thanksPrice: "A fully equipped Coffee Bike starts at US$15,850.",
    thanksNote: "Options and shipping to your address come on top.",
    phonePlaceholder: "+1 555 555 0123",
    cityPlaceholder: "e.g. Austin, TX",
    ownersFirst: ["Portland, OR", "Lithia, FL", "Lawndale, CA"],
  },
  ca: {
    key: "ca",
    base: "/start/ca",
    typical: "CA$22,500",
    fitQuestion: "Fully equipped Coffee Bikes start at CA$22,500. Does that fit your plan?",
    ownersIn: "Owners in BC, Alberta, Manitoba and Ontario",
    heroPrice: "From CA$22,500",
    heroPriceNote: "fully equipped, before tax. Shipping quoted to your address",
    sticky: { k: "Fully equipped from", v: "CA$22,500" },
    spend: { k: "What most owners spend, with upgrades", v: "CA$25,000–32,000" },
    stickyMonthly: "from CA$475/mo",
    financingNote: "Financing from CA$475/month (up to 84 months) through iFinance, on approved credit.",
    lender: { name: "iFinance", href: FINANCING_URL },
    fitLine: "A fully equipped Coffee Bike starts at CA$22,500 before tax, and the price goes up with each upgrade you choose. Shipping is quoted for your address.",
    fit: [
      { v: "fits", t: "Yes, I can plan around that", short: "Yes" },
      { v: "finance", t: "Explore financing", d: "Through iFinance, on approved credit", short: "Explore financing" },
      { v: "unsure", t: "Not sure yet", short: "Not yet" },
    ],
    thanksPrice: "A fully equipped Coffee Bike starts at CA$22,500 before tax.",
    thanksNote: "Options, taxes and shipping to your address come on top.",
    phonePlaceholder: "+1 604 555 0123",
    cityPlaceholder: "e.g. Calgary, AB",
    ownersFirst: ["Barrie, ON", "Edmonton, AB", "Swan River, MB", "Vancouver, BC"],
  },
};

/**
 * One headline per search intent, so the page answers what the visitor typed (message match). The ad group's final
 * URL picks the intent: /start (coffee bike), /start/cart, /start/truck, /start/van, /start/trailer, /start/start,
 * /start/franchise, /start/compare. /start/own is the Meta ads version: it opens with the reel's own line.
 */
export const INTENTS = {
  bike: {
    eyebrow: 'Buy a Coffee Bike',
    h1: 'Your own espresso bar, on three wheels',
    sub: 'A commercial espresso bar built onto an electric cargo bike, branded with your name and delivered to your door in Canada and the US. No lease, no franchise fees. You own it outright.',
    compare: 'truck',
    title: 'Buy a Coffee Bike: your own mobile espresso bar',
  },
  cart: {
    eyebrow: 'Looking for a mobile coffee cart?',
    h1: 'The coffee cart you can ride to the crowd',
    sub: 'A commercial espresso bar on an electric bike. Set up in minutes, move when the crowd moves, and roll indoors when the weather turns. Branded as yours and delivered to your door.',
    compare: 'cart',
    title: 'A coffee cart you can ride: the Coffee Bike',
  },
  truck: {
    eyebrow: 'Shopping for a coffee truck?',
    h1: 'Start where a coffee truck would, for a fraction of the cost',
    sub: 'The same espresso drinks from an electric coffee bike: no gas to drive it, no tow vehicle, no truck parking. It goes where trucks can’t, including plazas, markets and office lobbies. Branded as yours and delivered to your door.',
    compare: 'truck',
    title: 'The coffee truck alternative: the Coffee Bike',
  },
  van: {
    eyebrow: 'Shopping for a coffee van?',
    h1: 'A mobile coffee business without the van',
    sub: 'A commercial espresso bar on an electric bike: no gas to drive it, no van insurance, no parking hunt. It goes where vans can’t, including plazas, markets and office lobbies. Branded as yours and delivered to your door.',
    compare: 'truck',
    title: 'The coffee van alternative: the Coffee Bike',
  },
  trailer: {
    eyebrow: 'Looking for a mobile coffee trailer?',
    h1: 'No trailer to tow. Just ride in and open.',
    sub: 'A commercial espresso bar on an electric bike that needs no tow vehicle and fits where trailers don’t: sidewalks, plazas, markets and lobbies. Branded as yours and delivered to your door.',
    compare: 'trailer',
    title: 'The coffee trailer alternative: the Coffee Bike',
  },
  start: {
    eyebrow: 'Starting a mobile coffee business?',
    h1: 'Start your coffee business without a lease, a truck or a franchise',
    sub: 'Everything you need to serve specialty coffee on day one, on an electric bike you can take to markets, events and office lobbies. Manual, setup videos and an owners’ community included.',
    compare: 'cafe',
    title: 'Start a mobile coffee business with a Coffee Bike',
  },
  franchise: {
    eyebrow: 'Looking at coffee franchises?',
    h1: 'Own your coffee business. No franchise fees. No royalties.',
    sub: 'Buy the bike, build your own brand and keep your revenue. A commercial espresso bar on an electric bike, delivered to your door in Canada and the US.',
    compare: 'cafe',
    title: 'A coffee business with no franchise fees: the Coffee Bike',
  },
  compare: {
    eyebrow: 'Comparing coffee bikes?',
    h1: 'See exactly what’s inside a Coffee Bike',
    sub: 'Fracino UK dual-fuel espresso machine, commercial sinks and fridge, hydraulic brakes, a motor that climbs hills fully loaded, and a UL-certified option for the US and Canada. Refined over 8+ years of running our own.',
    compare: 'truck',
    title: 'Coffee Bike: what’s inside, what it costs',
  },
  // ChatGPT ads (20 Nov 2026): /start/ai (US) and /start/ca/ai (Canada). The ad answers someone asking ChatGPT how to
  // start a mobile coffee business, so the page opens on the whole shop, not on a cart or truck comparison. The country
  // comes from the route; a Canadian on the US route is sent to /start/ca/ai by the middleware (CA$ prices).
  ai: {
    eyebrow: 'Thinking about a mobile coffee business?',
    h1: 'A complete coffee shop on an electric bike, delivered to your door',
    sub: 'A commercial espresso bar built onto an electric cargo bike: dual-fuel espresso machine, sinks and a fridge on board. Branded with your name, delivered to your door in the US and Canada, and 100% yours: no lease, no franchise fees, no royalties.',
    compare: 'cafe',
    title: 'The Coffee Bike: a complete mobile coffee shop on an electric bike',
  },
  // Meta ads, cold scrollers (7 Dec 2026, after Astra's second review): its own page (PlanPage.jsx). It asks for the
  // Coffee Bike Starter Pack, an introduction and not a total, with the Buy page's whole price list on the page.
  plan: {
    eyebrow: 'Make 2027 the year',
    h1: 'Open your own coffee shop. On three wheels.',
    sub: 'A complete mobile coffee shop on a custom-branded electric bike, delivered to your door. See the equipment, the full price list and the owners who run one.',
    compare: 'cafe',
    title: 'Open your own coffee shop on three wheels',
  },
  // Meta ads (the "build something of your own" reel, caption "Make 2027 the year you open your own coffee business")
  own: {
    eyebrow: 'Make 2027 the year',
    h1: 'Open your own coffee business in 2027',
    sub: 'A complete mobile coffee shop on an electric bike: custom-branded, delivered to your door and 100% yours. No franchise, no royalties, no lease. Owners opening for spring 2027 are ordering now.',
    compare: 'cafe',
    title: 'Open your own coffee business in 2027 with a Coffee Bike',
  },
};
export const INTENT_KEYS = Object.keys(INTENTS);
export const BASE_PATH = '/buy-a-mobile-coffee-bike';

/** Title, description and canonical for one market × intent page; every one stays out of organic search. */
export function pageMeta(market, intent) {
  const I = INTENTS[intent];
  const path = `${MARKETS[market].base}${intent === 'bike' ? '' : `/${intent}`}`;
  return {
    title: `${I.title} | Coffee Bike World`,
    description: I.sub,
    robots: { index: false, follow: true },
    alternates: { canonical: `https://coffeebike.ca/buy-a-mobile-coffee-bike${path}` },
  };
}

export const TRUST = [
  { k: 'Bikes sold', v: '49', d: 'to 36 owners' },
  { k: 'As seen on', v: 'Dragons’ Den', d: 'CBC' },
  { k: 'Running our own', v: '8+ years', d: '1.5M+ cups served' },
  { k: 'Warranty', v: '1 year', d: 'parts via owners’ portal' },
];

/** From the Coffee Bike Vol. 2 specification and health inquiry package (the PDF linked on the page). */
export const SPECS = [
  { k: 'Size', v: '261 cm long and 202 cm tall (103 × 80 in); the service body is 120 × 90 cm (47 × 35 in)' },
  { k: 'Payload', v: 'About 200–300 kg (440–660 lb)' },
  { k: 'Motor', v: 'Electric motor matched to your local rules; pedal assist and throttle' },
  { k: 'Water', v: 'Fresh 50 L, waste 60 L, hot and cold on demand; tanks can be resized' },
  { k: 'Power', v: '2,000 W inverter, smart chargers, 200 W solar roof; switches to shore power' },
  { k: 'Output', v: 'About 60–100 drinks an hour, depending on menu and barista' },
];

/**
 * Coffee Bike against what visitors searched for. Ranges are typical North American prices, September 2026 (kept here
 * for the record; the page no longer prints them, founder's call 29 Sept 2026): new trucks from Zion Food Trucks and
 * Square (2025); used trucks and trailers are median asking prices on UsedVending; new trailers from Cedar Trailer and
 * Hudson Trailer Co.; carts from Klassy Kart and Coffee Machine Depot; kiosks from StartCosts; running costs from Square
 * and Insureon. Bike charging is our estimate at typical electricity rates.
 */
export const COMPARE_COLS = [
  { key: 'bike', label: 'Coffee Bike' },
  { key: 'truck', label: 'Coffee truck or van' },
  { key: 'trailer', label: 'Coffee trailer' },
  { key: 'cart', label: 'Coffee cart' },
  { key: 'cafe', label: 'Café storefront' },
];
// Money rows by market: the Canadian page shows Canadian dollars (converted from the US sources at about 1.37)
const MONEY_ROWS = {
  us: [
    {
      label: 'Typical cost to start',
      bike: 'From US$15,850, fully equipped',
      truck: 'New builds often US$55,000–150,000; used coffee trucks around US$64,000',
      trailer: 'New US$21,000–80,000 equipped; used around US$33,000. Plus a vehicle to tow it',
      cart: 'About US$8,000–25,000 once an espresso machine and grinder are added',
      cafe: 'Kiosks often US$50,000–150,000; full cafés much more',
    },
    {
      label: 'Running costs',
      bike: 'No gas to drive it. Charging costs about a dollar a day',
      truck: 'Fuel and maintenance US$500–1,000 a month; commercial auto insurance about US$2,500 a year',
      trailer: 'A tow vehicle, generator fuel and a place to store it',
      cart: 'A vehicle or trailer to haul it between spots',
      cafe: 'Rent, utilities and staff every month',
    },
  ],
  ca: [
    {
      label: 'Typical cost to start',
      bike: 'From CA$22,500 before tax, fully equipped',
      truck: 'New builds often CA$75,000–205,000; used coffee trucks around CA$88,000',
      trailer: 'New CA$29,000–110,000 equipped; used around CA$45,000. Plus a vehicle to tow it',
      cart: 'About CA$11,000–34,000 once an espresso machine and grinder are added',
      cafe: 'Kiosks often CA$70,000–205,000; full cafés much more',
    },
    {
      label: 'Running costs',
      bike: 'No gas to drive it. Charging costs about a dollar a day',
      truck: 'Fuel and maintenance CA$700–1,400 a month; commercial auto insurance about CA$3,400 a year',
      trailer: 'A tow vehicle, generator fuel and a place to store it',
      cart: 'A vehicle or trailer to haul it between spots',
      cafe: 'Rent, utilities and staff every month',
    },
  ],
};
export const compareRows = (market) => [...MONEY_ROWS[market], ...COMPARE_ROWS];
export const COMPARE_ROWS = [
  {
    label: 'To move it',
    bike: 'Ride it: electric motor and pedals',
    truck: 'Fuel, commercial insurance and truck parking',
    trailer: 'A tow vehicle and somewhere to store it',
    cart: 'A vehicle or trailer to haul it',
    cafe: 'It doesn’t move',
  },
  {
    label: 'Where it can serve',
    bike: 'Markets, events, plazas, campuses and indoor lobbies',
    truck: 'Streets and lots with room to park',
    trailer: 'Lots and events with room to park',
    cart: 'Events and indoor spaces',
    cafe: 'One address',
  },
  {
    label: 'When it’s cold',
    bike: 'Rolls indoors and runs off a standard outlet',
    truck: 'Stays outside',
    trailer: 'Stays outside',
    cart: 'Indoors if it fits and can be moved in',
    cafe: 'Indoors',
  },
  {
    label: 'Time to open for the day',
    bike: 'Minutes: ride in, open the canopy, serve',
    truck: 'Find parking, set up, serve',
    trailer: 'Tow, park, level, hook up, serve',
    cart: 'Haul, unload, set up, serve',
    cafe: 'Always open, always paying rent',
  },
];

export const FEATURES = [
  { title: 'Commercial espresso, dual fuel', text: 'Fracino UK espresso machine that runs on propane outside and on a standard outlet indoors. Single or double group.', img: IMG('2026/05/dual-fuel-commercial-espresso.jpg.jpg') },
  { title: 'A motor that climbs hills loaded', text: 'Electric-assist cargo bike with twin hydraulic brakes and front and rear suspension.', img: IMG('2026/05/powerful-e-bike-motor.jpg.jpg') },
  { title: 'Sinks, plumbing and a fridge', text: '3-compartment sink with pitcher rinser and knock box (or a handwashing layout), complete plumbing and slide-out refrigeration.', img: IMG('2026/05/slide-out-refrigeration.jpg.jpg') },
  { title: 'Your brand, lit up', text: 'Fully brandable body and canopy with custom LED signage. Your name, your colours.', img: IMG('2026/05/custom-led-signage.jpg.jpg') },
  { title: 'Batteries and storage built in', text: 'Integrated battery system with storage. One pack covers about 10–15 km; two about 20–30 km.', img: IMG('2026/05/integrated-battery-system-storage.jpg.jpg') },
  { title: 'Ready to work on arrival', text: 'Delivered fully assembled, crated and insured, with a 20+ page barista manual and setup videos.', img: IMG('2026/05/fully-brandable-compact-build.jpg.jpg') },
];

/**
 * The owner reviews exactly as the main sales page shows them (same people, photos and words), except one sales figure
 * left out of Andrew's quote (an earnings claim on an ads page needs a disclosure the page cannot carry).
 */
/** `ig`: the owner's own Instagram account; `reel`: their story on @coffeebike.world. Both optional, shown on the Starter Pack page. */
export const OWNERS = [
  { name: "Colby", place: "Vancouver, BC", biz: "Cafe Racer Coffee Bike", ig: "caferacercoffeebike", months: 14, img: "https://coffeebike.ca/wp-content/uploads/2026/05/Racer.png", quote: "I have a corporate 9-to-5 and two boys in soccer, so a brick-and-mortar was never going to work for my life. The Coffee Bike fits perfectly — I run it at my sons' Saturday games and farmers markets on Sundays, then back to the office Monday. The kids think it's the coolest thing in the world." },
  { name: "Benjamin", place: "Lima, Peru", biz: "Edman Bonhus", ig: "edmansbonhus", reel: "https://www.instagram.com/reel/DaTkk87hUtq/", months: 28, img: "https://coffeebike.ca/wp-content/uploads/2026/05/Edman.png", quote: "My family moved from Sweden to Peru and I started by roasting my own beans here. The Coffee Bike was how I got those beans to actual customers — direct, mobile, with no lease. It worked so well that I've now opened a permanent retail shop on top of it, and I'm planning more Coffee Bike locations across Lima. It's the most flexible way to grow I've ever seen." },
  { name: "Andrew", place: "Langford, BC", biz: "Aerobic Geisha", ig: "aerobicgeisha.coffee", months: 20, img: "https://coffeebike.ca/wp-content/uploads/2026/05/Aerobic-Geisha.png", quote: "I'm a coffee nerd first, business owner second — and the Coffee Bike let me lead with the coffee. Things grew faster than I expected. I just picked up my second bike… The dual-fuel setup keeps up with the volume and the build is genuinely commercial-grade. Worth every penny." },
  { name: "Jeremy", place: "Swan River, MB", biz: "Swan Valley Coffee Roasters", ig: "swanvalleycoffeeroasters", months: 10, img: "https://coffeebike.ca/wp-content/uploads/2026/05/Swan-river.png", quote: "Swan River is a small town and I wasn't sure how a specialty coffee setup would land here. Turns out my community has been showing up for it in a big way. Farmers markets, community events, the local hockey rink — people are excited about real coffee. The bike gives me a way to bring that to them without needing a downtown storefront we just don't have." },
  { name: "Shaun", place: "Barrie, ON", biz: "Banana Cafe Bike", ig: "bananacafebike", months: 24, img: "https://coffeebike.ca/wp-content/uploads/2026/05/Banana.png", quote: "Two bikes in and counting. We got nominated for a local entrepreneurial award this year, and we're catering for clients like Tesla — stuff I genuinely couldn't have imagined when I started. My goal now is to put Banana Cafe Bikes across the entire county. The model is repeatable… and the team behind the bike is responsive every time I need them." },
  { name: "Tom", place: "Lithia, FL", biz: "Monkeynuts Cafe", ig: "monkeynuts.cafe", reel: "https://www.instagram.com/reel/DY8fMtQONZn/", months: 16, img: "https://coffeebike.ca/wp-content/uploads/2026/05/Monkeynuts.png", quote: "I'm retired and I wanted something that kept me moving and kept me social… The Coffee Bike checks every box. I take great care of mine and it takes great care of me. Got a steady event circuit going now and the locals know me. Already talking with Vlad about a second one — apparently retirement is busier than I planned." },
  { name: "Ludmila", place: "Edmonton, AB", biz: "SIP Espresso Bar", ig: "sip_espressobar_yeg", months: 12, img: "https://coffeebike.ca/wp-content/uploads/2026/05/SIP.png", quote: "I was already baking cupcakes and pastries on the side of my corporate job, and the Coffee Bike was the missing piece. Now I show up to events with fresh bakes AND mobile espresso, and the combination is unbeatable. I still keep my day job and run this on the side — it's genuinely possible to do both if you're organized. The bike makes it work." },
  { name: "Davina", place: "Portland, OR", biz: "Dibina Coffee", ig: "dibinacoffee", months: 15, img: "https://coffeebike.ca/wp-content/uploads/2026/05/Dibina.png", quote: "I already had a coffee cart, and the Coffee Bike became the next chapter — a way to bring my Guam heritage to more people through coffee and snacks you can't find anywhere else in Portland. The mobility is what makes it. I can take my flavors to the events and neighborhoods where they resonate. It's coffee, but it's also home." },
  // back on Vlad's word, 8 Dec 2026 ("Add back Jorge"); removed 13 Oct 2026 (a9186e2). His review reel link goes in `reel` when Vlad sends it.
  { name: "Jorge", place: "Vancouver, BC", biz: "Amor Cafe", ig: "amorcafe.coffeebike", reel: "https://www.instagram.com/reel/DZL1AErPp6Y/", months: 13, img: "https://coffeebike.ca/wp-content/uploads/2026/05/Amor.png", quote: "Vlad and I talked for years before I finally pulled the trigger. I'm a husband, a dad, and now I'm living the coffee entrepreneur dream I'd been circling for so long. The Coffee Bike World community on Discord has been huge for me — owners actually help each other. I post almost daily because I want others to see it's possible. If you're on the fence, just go." },
  { name: "Chris", place: "Lawndale, CA", biz: "Ampelos Coffee", ig: "ampelos_coffee", months: 9, img: "https://coffeebike.ca/wp-content/uploads/2026/05/Ampelos.png", quote: "I went all in — three bikes from day one. We're building Ampelos Coffee as a brand, not a single cart, and the bikes let us scale that vision with consistency. The aesthetic and the detail matter to us, and the build quality holds up to what we're going for. None of this happens without my wife and kids putting in the work alongside me. Family business, family-built." },
];

/** The Starter Pack page's owner list: the stories above plus owners shown without a quote (Vlad, 8 Dec 2026: "add Abe
 *  with Slow Coast coffee"). `note` is our own line, never shown in quote marks; a photo and his own words can replace it. */
export const PACK_OWNERS = [
  ...OWNERS,
  { name: "Abe", place: "Victoria, BC", biz: "Slow Coast Coffee Co.", img: "/buy-a-mobile-coffee-bike/start/owners/abe.jpg", ig: "slowcoast.coffee", reel: "https://www.instagram.com/reel/DZ0Ubq1PSGh/", reelLabel: "Watch our visit with Abe", note: "Abe runs Slow Coast Coffee Co. in Victoria. We stopped by on our ride across Canada." },
];

/** What a typical build includes (the base package plus the single-group espresso setup most owners choose). */
export const INCLUDED = [
  'Electric cargo bike: motor, hydraulic brakes, front and rear suspension',
  'Branded body and canopy in your name and colours',
  'Fracino UK dual-fuel espresso machine and a full set of barista appliances',
  '3-compartment sink, plumbing and a fridge',
  'Batteries, inverter and smart chargers',
  'Barista manual, setup videos and the owners’ community',
  '1-year manufacturer warranty',
];

/** The price section by market. The US lists option prices from the price list; Canada quotes every build in CAD. */
export const PRICING = {
  us: {
    big: 'US$15,850',
    lead: 'From US$15,850',
    leadNote: 'fully equipped, before tax. The price goes up with the options below and shipping.',
    changes: [
      { item: 'Double-group espresso setup instead of single', price: '+US$2,000', note: 'For high-volume events and long lines' },
      { item: 'UL certification for the espresso setup', price: '+US$575', note: 'Recommended in the US and Canada' },
      { item: 'Popular add-ons', price: 'US$525–2,150', note: 'Nitro cold brew tap, 33" LED screen, latte art printer, lithium batteries' },
      { item: '2-day barista training', price: 'US$850', note: 'In Vancouver or by video call' },
      { item: 'Shipping', price: 'Quoted', note: 'Crated, palletized and insured to your door' },
    ],
    payment: { t: 'Paying for it', d: 'Bank transfer or card once you approve your invoice, or financing from US$299/month (up to 84 months) through Equinox Funding, on approved credit. We send the application link once your request is in. Nothing is charged before you approve.' },
  },
  ca: {
    big: 'CA$22,500',
    lead: 'From CA$22,500',
    leadNote: 'fully equipped, before tax. The price goes up with each upgrade, and we quote every build in Canadian dollars.',
    changes: [
      { item: 'Espresso setup', note: 'Single group for most owners; double group for high-volume events' },
      { item: 'Certification', note: 'UL certification for the espresso setup, recommended in Canada' },
      { item: 'Branding and add-ons', note: 'Nitro cold brew tap, LED screen, latte art printer, lithium batteries' },
      { item: 'Training', note: 'A 2-day barista training in Vancouver or by video call' },
      { item: 'Shipping', note: 'Crated, palletized and insured to your door anywhere in Canada' },
    ],
    payment: { t: 'Paying for it', d: 'Bank transfer (CAD or USD) or card once you approve your invoice, or financing from CA$475/month (up to 84 months) through iFinance, on approved credit. We send the application link once your request is in.' },
  },
};

/** How buying works; the payment step names the market's lender (iFinance in Canada, Equinox Funding in the US). */
const STEPS_BASE = [
  { t: 'Tell us what you’re planning', d: 'About a minute: what you’re planning, when you want to open and where.' },
  { t: 'A short call to plan your build', d: 'Our team member is in touch within 1 business day or sooner, then an optional 15-minute call for setup, branding, shipping and add-ons. No pressure.' },
  { t: 'Approve your invoice', d: { us: 'Pay by bank transfer or card, or apply for financing through Equinox Funding, on approved credit. Built to order in about 4–6 weeks.', ca: 'Pay by bank transfer or card, or apply for financing through iFinance, on approved credit. Built to order in about 4–6 weeks.' } },
  { t: 'Delivered to your door', d: 'Crated, palletized and insured, typically 2–4 weeks in transit. Then launch with the manual, videos and owners’ community.' },
];
export const steps = (market) => STEPS_BASE.map((x) => ({ t: x.t, d: typeof x.d === 'string' ? x.d : x.d[market] }));

/** Questions buyers ask, answered for the visitor’s market (money and financing differ between Canada and the US). */
const FAQ_BASE = [
  { q: "Do I need permits?", a: { us: "Yes, and the rules differ by city. Most health departments review your setup (sinks, water, food-safe surfaces) and inspect it, and many ask for a commissary or approved base. Permits often take 60–90 days, so owners apply while their bike is being built. Owners usually trade on private property (a deal with a landlord, market or venue) or in public space with a mobile vending permit where the city offers one.", ca: "Yes, and the rules differ by city and province. Most health authorities review your setup (sinks, water, food-safe surfaces) and inspect it, and many ask for a commissary or approved base. Permits often take 60–90 days, so owners apply while their bike is being built. Owners usually trade on private property (a deal with a landlord, market or venue) or in public space with a mobile vending permit where the city offers one." } },
  { q: "What does a complete Coffee Bike cost?", a: { us: "A fully equipped Coffee Bike starts at US$15,850: the bike, branded body and canopy, sinks, fridge, batteries and a Fracino single-group espresso setup. A double-group setup, UL certification and add-ons raise the price, and shipping is quoted for your address.", ca: "A fully equipped Coffee Bike starts at CA$22,500 before tax: the bike, branded body and canopy, sinks, fridge, batteries and a Fracino single-group espresso setup. Certification, branding, add-ons and training raise the price. We quote every build in Canadian dollars, shipping is quoted for your address, and Canadian residents can apply for financing through iFinance, on approved credit." } },
  { q: "Can I finance a Coffee Bike?", a: { us: "Yes, from US$299/month (up to 84 months). US buyers apply through Equinox Funding, on approved credit: you enter Coffee Bike World as the vendor and your build total in US dollars. Approval is not guaranteed. Send your request first; we send you the application link and our specialist goes through it with you on the call.", ca: "Yes, from CA$475/month (up to 84 months). Canadian residents apply through iFinance, on approved credit. Approval is not guaranteed. Send your request first; we send you the application link and our specialist goes through it with you on the call." } },
  { q: "How soon can I open?", a: "Production takes 4–6 weeks and delivery 2–4 weeks, depending on where you are. Allow an extra 1–2 months to establish your business once you receive your Coffee Bike, so if you want to open for spring, order sooner rather than later." },
  { q: "What about winter and rain?", a: "Many owners move indoors in the cold months: office lobbies, hospitals, campuses, residential towers, grocery stores and gyms. The bike needs no build-out on the landlord’s side: it rolls in, plugs into a standard outlet and serves." },
  { q: "How far can it go, and can it handle hills?", a: "The electric motor climbs steep hills fully loaded, with twin hydraulic brakes and front and rear suspension. One battery pack covers about 10–15 km and two about 20–30 km, depending on the roads." },
  { q: "Is this a franchise?", a: "No. You buy the bike and own it outright. There are no royalties, no marketing fees and no monthly contracts, and you choose your own name, menu and prices." },
  { q: "What training and support do I get?", a: { us: "Every bike comes with a 20+ page barista manual, setup videos and access to our private owners’ community. Optional: a 2-day training in Vancouver or by video call (US$850) and an online barista course (US$275). Parts are available through the owners’ portal, and the bike has a 1-year manufacturer warranty.", ca: "Every bike comes with a 20+ page barista manual, setup videos and access to our private owners’ community. Optional: a 2-day training in Vancouver or by video call and an online barista course. Parts are available through the owners’ portal, and the bike has a 1-year manufacturer warranty." } },
  { q: "Do you deliver to my door?", a: { us: "Yes, anywhere in the US. Every Coffee Bike is crated, palletized, insured and delivered to your door. We quote shipping before you confirm your order.", ca: "Yes, anywhere in Canada. Every Coffee Bike is crated, palletized, insured and delivered to your door. We quote shipping before you confirm your order." } },
  { q: { us: "How do I pay?", ca: "How do I pay, and is there financing?" }, a: { us: "You receive an invoice within one business day of confirming your build and pay by bank transfer or card. You can reserve a production spot with a fully refundable $250 deposit, applied in full to your order.", ca: "You receive an invoice within one business day of confirming your build and pay by bank transfer (CAD or USD) or card. Canadian residents can apply for financing through iFinance. You can reserve a production spot with a fully refundable $250 deposit, applied in full to your order." } },
  { q: "Can I sell more than coffee?", a: "Yes. It’s your business and your menu: specialty coffee, tea, matcha, hot chocolate and more. The Iced Express package suits ice cream and bottled drinks, and a multi-grill option adds hot food." },
  { q: "What is the difference between builds?", a: { us: "The espresso setup (none, single group or double group), certification, branding and add-ons. Fully equipped espresso builds start at US$15,850.", ca: "The espresso setup (none, single group or double group), certification, branding and add-ons. Fully equipped builds start at CA$22,500 before tax. Canadian residents can also apply for financing through iFinance." } },
  { q: "Can I brand it and choose the colours?", a: "Yes. Your name, logo and colours on the body and canopy, a wrap if you want one, and a custom LED sign. Owners also add a nitro cold brew tap, an LED screen or a latte art printer." },
  { q: "How big is it, and will it fit in a van or through a door?", a: "The body is 120 × 90 cm (47 × 35 in) and 151 cm tall closed, on a cargo bike frame. Tell us your doorway, elevator or van measurements and we’ll check before you order." },
  { q: "How much can I make?", a: "It depends on your prices, costs, location and hours, so we don’t promise income. Get in touch and our team will go through your plan and your own numbers with you." },
  { q: "Where is Coffee Bike World based?", a: "Vancouver, British Columbia, at 1356 Frances St. We have run our own Coffee Bikes here for more than eight years and ship to owners across Canada and the US." },
  { q: "Can I see one before I buy?", a: "Start with the 6-minute walkthrough on this page, then get in touch and ask us anything, down to the portafilter size. If you are near Vancouver, ask about seeing one in person." },
  { q: "Where do I store and charge it overnight?", a: "Most owners keep it in a garage, storage unit or partner venue with a standard outlet. Smart chargers are included, and the 200 W solar roof tops the batteries up outdoors." },
];
const byMarket = (x, market) => (typeof x === "string" ? x : x[market]);
export const faqs = (market) => FAQ_BASE.map((f) => ({ q: byMarket(f.q, market), a: byMarket(f.a, market) })).filter((f) => f.a);
