'use client';

/**
 * /start/cafes, /start/food and /start/events: the Meta landing pages for people who already run a business (Vlad,
 * 11 Dec 2026: three pages, each for the USA and Canada together, the December write-off and the regular business
 * offer). One page shows both prices and both financing lines; the form asks the country. The ask is a written total
 * free custom mockup and the Starter Pack (his word, 11 Dec 2026: not a written total), with an optional call with Vlad,
 * our founder, on the thank-you screen. No income, profit or payback claim anywhere. Never indexed (the route files).
 */
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import LiteYouTube from '../../components/LiteYouTube';
import { ADDRESS, FOUNDER, INCLUDED, LOGO, OWNERS, WALKTHROUGH_ID, whatsappLink } from './content';
import { BIZ_COUNTRY, BIZ_DECIDES, BIZ_RUNS, BIZ_WHEN, BizFlow, QuoteProvider, RED, useQuote } from './quote';

const DISPLAY = { fontFamily: 'var(--font-display), Inter, system-ui, sans-serif' };
const BALANCE = { textWrap: 'balance' };
const V2 = (f) => `/buy-a-mobile-coffee-bike/start/vol2/${f}.jpg`;
const owner = (biz) => OWNERS.find((o) => o.biz === biz);

const track = (name, params) => {
  try {
    window.gtag?.('event', name, params);
  } catch {}
};

// The December offer, in Vlad's approved words (the business email of 7 Dec 2026): stated flat, no hedge (his rule).
const DECEMBER = [
  { t: 'Write off the full cost.', d: 'Buy your Coffee Bike in December and write off the entire purchase as a business expense.' },
  { t: 'Vol. 3 at the Vol. 2 price.', d: 'Our new model, for the first 20 customers. Ask us for the full list of new features.', tag: 'Top secret · not publicly announced yet' },
  { t: 'Delivery in March.', d: 'Orders placed in December arrive in time to start the season.' },
  { t: 'Financing in both countries.', d: 'From US$299 a month in the USA or CA$475 a month in Canada, up to 84 months, on approved credit.' },
];

const STEPS = [
  { t: 'Answer five quick questions', d: 'We get back to you right away.' },
  { t: 'Your Starter Pack arrives right away', d: 'The full price list, the walkthrough video, owner stories and more, by email.' },
  { t: 'Your custom mockup follows', d: 'Our in-house designer puts your logo and colours on a Coffee Bike. It is free, and it is just an idea to start from: you can provide your own final design.' },
  { t: 'An intro call with our team, then Vlad, our founder', d: 'Get in touch with our team for the intro call, and talk to Vlad, our founder, to finalize everything when you are ready. We guide you through the entire process and suggest the best options for your needs and vision, from our own 8 years of experience, 3,000+ events and 1 million+ cups served.' },
];

// what the form sends (the hook of the page and the ads)
const GET = [
  ['Your custom mockup', 'Your logo and colours on a Coffee Bike, made by our in-house designer.'],
  ['The full price list', 'Every model and option, in US and Canadian dollars.'],
  ['The walkthrough video', 'Every compartment, the espresso machine and how it rides.'],
  ['Owner stories', 'Current Coffee Bike owners and their feedback, in their own words.'],
];

const FAQ_SHARED = {
  power: 'Indoors it runs from a standard outlet. Outdoors it runs on propane and its own batteries. Hot and cold running water, a 3-compartment sink and a fridge are built in. Customizations are possible as well: tell us what you need.',
  staff: 'One person sets it up and serves from it. It makes about 60–100 drinks an hour. Every bike comes with setup videos and a barista manual, and barista training is available.',
  brand: 'Yes. The body and canopy are made in your colours with your logo, and the LED sign carries your name. Send us your logo and we will make a free mockup of your Coffee Bike.',
  time: 'About 4–6 weeks to build and 2–4 weeks to deliver. Orders placed in December are delivered by the beginning of March.',
  fin: 'Yes. From US$299 a month in the USA or CA$475 a month in Canada, up to 84 months, on approved credit.',
  warranty: 'Every Coffee Bike has a 1-year manufacturer warranty, with parts through our owners’ portal. We have run our own Coffee Bikes at paid events for more than 8 years.',
};

export const BIZ = {
  cafes: {
    intent: 'biz-cafes',
    title: 'A Coffee Bike for cafés and roasters',
    eyebrow: 'For cafés and roasters',
    h1: ['Take your café', 'beyond the counter.'],
    sub: 'Serve your own coffee at markets, offices and booked events. A complete mobile coffee shop in your branding, ready to work.',
    chips: ['Espresso machine, water and fridge included', 'One person sets it up', 'No franchise. No royalties.'],
    whyHead: 'Why a café or roaster adds one',
    why: [
      ['A second serving point, no second lease.', 'Your coffee and your name go where the people are.'],
      ['Your beans, served fresh.', 'Put your roast in a cup at markets, offices and booked events.'],
      ['Your brand on the street.', 'Your colours, your logo and your name on the LED sign at every stop.'],
      ['Ready the day it arrives.', 'A commercial espresso machine, running water and a fridge are already on board.'],
    ],
    proofHead: 'Cafés and roasters already running theirs',
    proof: ['Swan Valley Coffee Roasters', 'Monkeynuts Cafe', 'Ampelos Coffee', 'Aerobic Geisha'],
    formHead: 'See your café on a Coffee Bike',
    faq: [
      ['How do power and water work away from the shop?', FAQ_SHARED.power],
      ['How do we move and store it?', 'It is an electric cargo bike, so it rides to nearby stops. For longer trips and for storage, tell us about your setup and we go through the options with you.'],
      ['How many staff does it need?', FAQ_SHARED.staff],
      ['Can it match our café?', FAQ_SHARED.brand],
      ['When will it arrive?', FAQ_SHARED.time],
      ['Can we finance it?', FAQ_SHARED.fin],
      ['What about warranty and support?', FAQ_SHARED.warranty],
    ],
  },
  food: {
    intent: 'biz-food',
    title: 'A Coffee Bike for food businesses',
    eyebrow: 'For caterers, bakeries and food businesses',
    h1: ['Add a coffee bar', 'to your food business.'],
    sub: 'Bring espresso drinks to your catering jobs, markets and service stops. The machine, the water and the fridge come together in one mobile station.',
    chips: ['A complete coffee station', 'One person sets it up', 'No franchise. No royalties.'],
    whyHead: 'Why a food business adds one',
    why: [
      ['Coffee beside the food you already serve.', 'One more thing your customers already ask for.'],
      ['A separate station for catering jobs.', 'It arrives, opens up and serves, beside your food.'],
      ['Nothing else to buy.', 'Commercial espresso machine, hot and cold running water, sinks, fridge and storage are on board.'],
      ['Your brand, not ours.', 'Your colours, your logo and your name on the LED sign.'],
    ],
    proofHead: 'Food businesses already running theirs',
    proof: ['SIP Espresso Bar', 'Dibina Coffee', 'Banana Cafe Bike', 'Monkeynuts Cafe'],
    formHead: 'See your brand on a Coffee Bike',
    faq: [
      ['What does a service site need?', FAQ_SHARED.power],
      ['Will it fit our transport?', 'Tell us what you drive and we go through the dimensions and the transport options with you.'],
      ['Can one person run it?', FAQ_SHARED.staff],
      ['Can it carry our branding?', FAQ_SHARED.brand],
      ['Will it arrive for the spring season?', FAQ_SHARED.time],
      ['Can we finance it?', FAQ_SHARED.fin],
      ['What about warranty and support?', FAQ_SHARED.warranty],
    ],
  },
  events: {
    intent: 'biz-events',
    title: 'A Coffee Bike for hotels, venues and event companies',
    eyebrow: 'For hotels, venues, agencies and brand teams',
    h1: ['Own your branded', 'coffee bar.'],
    sub: 'Serve coffee in your branding in guest spaces, at client events and on brand campaigns. One complete unit, used across your whole calendar.',
    chips: ['Fully branded for you', 'Works indoors and outdoors', 'One person sets it up'],
    whyHead: 'Why a venue, agency or brand team adds one',
    why: [
      ['Yours, not rented.', 'The same unit for every event on your calendar, ready when you are.'],
      ['Branded end to end.', 'Body, canopy and LED sign in your colours with your logo, or your client’s.'],
      ['More than a coffee shop on wheels.', 'The concept can be customized for brand activations, product sampling and marketing campaigns.'],
      ['A real espresso bar.', 'Commercial espresso machine, running water and a fridge. About 60–100 drinks an hour.'],
    ],
    proofHead: 'Real branded builds, not concept pictures',
    proofNote: 'A hotel, a college and a corporate marketing team already run theirs.',
    proof: ['Ampelos Coffee', 'Banana Cafe Bike', 'Cafe Racer Coffee Bike', 'Dibina Coffee'],
    // Vlad, 12 Dec 2026: "not just a coffee shop on wheels but can be a great tool for marketing campaigns"
    tool: {
      eyebrow: 'For marketing teams',
      head: 'A marketing tool, not only a coffee bar',
      sub: 'People walk up to a Coffee Bike, stay for a drink and leave with your brand in their hand. We customize the concept to your campaign.',
      items: [
        ['Brand activations', 'Your campaign look on every panel, the canopy and the LED sign.'],
        ['Product sampling', 'Hand out your product with a coffee, or serve drinks made with it.'],
        ['Launches and pop-ups', 'A stand that arrives ready and draws a line.'],
        ['Trade shows and client events', 'A reason to stop at your booth, and time to talk while the coffee is made.'],
      ],
      foot: 'Have a different idea? Tell us the campaign, and we shape the Coffee Bike around it.',
    },
    formHead: 'See your brand on a Coffee Bike',
    faq: [
      ['Can it be customized for a campaign?', 'Yes. The layout, the branding and what it serves can be customized for brand activations, sampling and other marketing campaigns. Tell us what you have in mind.'],
      ['Can it serve indoors and outdoors?', FAQ_SHARED.power],
      ['Will it fit our doors and storage?', 'Tell us about your space and we go through the dimensions and the storage options with you.'],
      ['Who staffs it?', `Your own team. ${FAQ_SHARED.staff}`],
      ['Can we see our branding first?', FAQ_SHARED.brand],
      ['When can we plan our first event?', FAQ_SHARED.time],
      ['Can we finance it?', FAQ_SHARED.fin],
      ['What about warranty and support?', FAQ_SHARED.warranty],
    ],
  },
};

/** The bike in photos, the same swipe gallery as the plan page (Vlad, 11 Dec 2026: "same as our beginner entrepreneurs page
 *  with scrolling gallery"). Copied here so the plan page stays untouched while its pilot runs. */
const GALLERY = [
  ['open', 'Open and ready to serve'],
  ['open-barista-side', 'The barista side'],
  ['closed', 'Closed for the ride'],
  ['closed-side', 'Closed, from the side'],
  ['counter', 'The working counter'],
  ['espresso-machine', 'Fracino UK dual-fuel espresso machine'],
  ['sinks', 'Sinks with hot and cold water'],
  ['fridge-switches', 'Slide-out fridge and the control switches'],
  ['power-fridge', 'The battery and power system'],
  ['cup-holders', 'Built-in holders on the worktop'],
  ['display', 'Rider display and controls'],
  ['wheel-suspension', 'Heavy-duty rear wheels with suspension'],
  ['hydraulic-brake', 'Hydraulic brakes'],
  ['led-sign', 'Your sign, lit up'],
];
function Gallery({ intent }) {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const seen = useRef(false);
  const go = (n) => {
    const el = ref.current;
    if (!el) return;
    el.scrollTo({ left: Math.max(0, Math.min(GALLERY.length - 1, n)) * el.clientWidth, behavior: 'smooth' });
  };
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const k = Math.round(el.scrollLeft / el.clientWidth);
    setI(k);
    if (k > 0 && !seen.current) { seen.current = true; track('gallery_swipe', { intent }); }
  };
  const arrow = 'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-zinc-950 shadow-md disabled:opacity-0';
  return (
    <div className="mt-5">
      <div className="relative">
        <div ref={ref} onScroll={onScroll} className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl bg-zinc-100 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {GALLERY.map(([f, t]) => (
            <div key={f} className="relative aspect-[4/3] w-full flex-none snap-center">
              <Image src={V2(f)} alt={`Coffee Bike: ${t.toLowerCase()}`} fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" loading="lazy" />
            </div>
          ))}
        </div>
        <button type="button" aria-label="Previous photo" disabled={i === 0} onClick={() => go(i - 1)} className={`${arrow} left-2`}><ChevronDown className="h-6 w-6 rotate-90" aria-hidden /></button>
        <button type="button" aria-label="Next photo" disabled={i === GALLERY.length - 1} onClick={() => go(i + 1)} className={`${arrow} right-2`}><ChevronDown className="h-6 w-6 -rotate-90" aria-hidden /></button>
      </div>
      <p className="mt-2 flex items-baseline justify-between gap-3 text-[14px]"><span className="font-bold text-zinc-900">{GALLERY[i]?.[1]}</span><span className="flex-none tabular-nums text-zinc-500">{i + 1} / {GALLERY.length}</span></p>
      <div className="mt-2 grid grid-cols-7 gap-1.5">
        {GALLERY.map(([f, t], n) => (
          <button key={f} type="button" aria-label={t} onClick={() => go(n)} className={`relative aspect-square overflow-hidden rounded-md border-2 ${n === i ? 'border-zinc-950' : 'border-transparent opacity-70'}`}>
            <Image src={V2(f)} alt="" fill sizes="60px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

function Section({ id, tone = 'light', children }) {
  const bg = tone === 'dark' ? 'bg-zinc-950 text-white' : tone === 'soft' ? 'bg-[#F4F4F3]' : 'bg-white';
  return (
    <section id={id} className={`${bg} scroll-mt-16 py-11 md:py-16`}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6">{children}</div>
    </section>
  );
}
const H2 = ({ children, dark = false }) => <h2 className={`text-[1.6rem] font-extrabold leading-[1.1] tracking-tight md:text-4xl ${dark ? 'text-white' : 'text-zinc-950'}`} style={{ ...DISPLAY, ...BALANCE }}>{children}</h2>;

function Cta({ where, label = 'Get a free Starter Pack and custom mockup', className = '' }) {
  const q = useQuote();
  return (
    <a href="#quote" onClick={() => track('cta_click', { where, intent: q.intent, market: q.market })} className={`inline-flex w-full items-center justify-center rounded-xl px-5 py-4 text-center text-lg font-extrabold leading-tight text-white shadow-sm ${className}`} style={{ backgroundColor: RED }}>
      {label}
    </a>
  );
}

const Price = ({ dark = false }) => (
  <p className={`text-[15px] font-semibold leading-snug ${dark ? 'text-zinc-300' : 'text-zinc-700'}`}>
    Fully equipped from{' '}
    <span className={`whitespace-nowrap text-[19px] font-extrabold ${dark ? 'text-white' : 'text-zinc-950'}`} style={DISPLAY}>US$15,850</span>
    <span className="mx-1.5 text-zinc-400">·</span>
    <span className={`whitespace-nowrap text-[19px] font-extrabold ${dark ? 'text-white' : 'text-zinc-950'}`} style={DISPLAY}>CA$22,500</span>
  </p>
);

function Page({ cat, biz, setBiz }) {
  const C = BIZ[cat];
  const q = useQuote();
  const formRef = useRef(null);
  const [bar, setBar] = useState(true);
  useEffect(() => {
    track('biz_page_view', { intent: C.intent });
    const el = document.getElementById('quote');
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((xs) => setBar(!xs[0].isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [C.intent]);
  return (
    <main className="bg-white pb-[76px] text-zinc-950 md:pb-0">
      <header className="sticky top-0 z-30 bg-zinc-950">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} alt="Coffee Bike World" className="h-8 w-auto" />
          <a href={whatsappLink(q.market)} target="_blank" rel="noopener" onClick={() => track('whatsapp_click', { where: 'header', intent: C.intent, market: q.market })} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-bold text-white" style={{ backgroundColor: '#25D366' }}>WhatsApp us</a>
        </div>
      </header>

      <section className="bg-[#F4F4F3]">
        <div id="top" className="mx-auto grid max-w-3xl gap-4 px-4 pb-8 pt-5 sm:px-6 md:pt-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: RED }}>{C.eyebrow}</p>
            <h1 className="mt-2 text-[clamp(1.7rem,8.6vw,2.4rem)] font-extrabold leading-[1.05] tracking-tight md:text-[3.4rem]" style={DISPLAY}>{C.h1.map((l) => <span key={l} className="block">{l}</span>)}</h1>
            <p className="mt-3 text-[16px] leading-relaxed text-zinc-700">{C.sub}</p>
          </div>
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-zinc-200 sm:aspect-[5/4]">
              <Image src={FOUNDER} alt="Vlad Priadko, founder of Coffee Bike World, leaning on an open red Coffee Bike" fill priority sizes="(min-width: 768px) 720px, 100vw" className="object-cover" style={{ objectPosition: '50% 45%' }} />
            </div>
            <figcaption className="mt-1.5 text-[12.5px] text-zinc-500">Vlad, our founder, with the Coffee Bike</figcaption>
          </figure>
          <Price />
          <p className="flex items-center gap-2 rounded-xl bg-zinc-950 px-3.5 py-2.5 text-[14.5px] font-bold leading-snug text-white"><Globe className="h-5 w-5 flex-none" style={{ color: '#FF6B6F' }} aria-hidden />We deliver to Canada, the USA and anywhere in the world.</p>
          <ul className="grid gap-1.5">
            {C.chips.map((c) => (
              <li key={c} className="flex items-start gap-2 text-[15px] font-semibold leading-snug text-zinc-900"><Check className="mt-0.5 h-[18px] w-[18px] flex-none" strokeWidth={3.5} style={{ color: RED }} aria-hidden />{c}</li>
            ))}
          </ul>
          <Cta where="hero" />
          <p className="-mt-1 text-center text-[13px] text-zinc-600">Free: your branding on a Coffee Bike, plus the Starter Pack with the full price list.</p>
        </div>
      </section>

      <Section id="get">
        <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: RED }}>Free, by email</p>
        <div className="mt-2"><H2>Your custom mockup and Starter Pack</H2></div>
        <div className="mt-5 grid grid-cols-[1fr_auto_1.35fr] items-center gap-3">
          <figure><div className="relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-white"><Image src="/buy-a-mobile-coffee-bike/start/example-daybreak-daisy-logo.jpg" alt="A coffee brand logo: Daybreak & Daisy Espresso Bar" fill sizes="200px" className="object-cover" /></div><figcaption className="mt-1.5 text-center text-[12.5px] font-bold text-zinc-700">Your logo</figcaption></figure>
          <span className="pb-6 text-3xl font-bold" style={{ color: RED }} aria-hidden>→</span>
          <figure><div className="relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-white"><Image src="/buy-a-mobile-coffee-bike/start/example-daybreak-daisy.jpg" alt="A Coffee Bike in the Daybreak & Daisy branding" fill sizes="300px" className="object-cover" /></div><figcaption className="mt-1.5 text-center text-[12.5px] font-bold text-zinc-700">Your Coffee Bike</figcaption></figure>
        </div>
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {GET.map(([t, d], i) => (
            <li key={t} className={`rounded-xl border-2 p-3.5 ${i === 0 ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200'}`}>
              <p className="flex items-center gap-2 text-[16px] font-extrabold leading-snug" style={DISPLAY}><Check className="h-[18px] w-[18px] flex-none" strokeWidth={3.5} style={{ color: RED }} aria-hidden />{t}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-zinc-700">{d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-center text-[17px] font-extrabold uppercase tracking-wide" style={{ ...DISPLAY, color: RED }}>And more!</p>
        <div className="mt-3"><Cta where="get" /></div>
      </Section>

      <Section id="december" tone="dark">
        <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: '#FF6B6F' }}>Before the fiscal year ends</p>
        <div className="mt-2"><H2 dark>Why order in December</H2></div>
        <ul className="mt-5 grid gap-3">
          {DECEMBER.map((x) => (
            <li key={x.t} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
              {x.tag ? <p className="mb-1.5 inline-block -rotate-1 rounded border-2 border-dashed px-2 py-0.5 whitespace-nowrap text-[10px] font-extrabold uppercase tracking-[0.06em]" style={{ color: '#FF6B6F', borderColor: '#FF6B6F' }}>{x.tag}</p> : null}
              <p className="text-[16.5px] font-extrabold leading-snug text-white" style={DISPLAY}>{x.t}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-zinc-300">{x.d}</p>
            </li>
          ))}
        </ul>
        <div className="mt-5"><Cta where="december" /></div>
      </Section>

      <Section id="included" tone="soft">
        <H2>What is on board</H2>
        <Gallery intent={C.intent} />
        <ul className="mt-5 grid gap-2">
          {INCLUDED.map((x) => (
            <li key={x} className="flex items-start gap-2 text-[15px] leading-snug text-zinc-800"><Check className="mt-0.5 h-[18px] w-[18px] flex-none" strokeWidth={3.5} style={{ color: RED }} aria-hidden />{x}</li>
          ))}
        </ul>
        <div className="relative mt-6 aspect-video overflow-hidden rounded-2xl bg-zinc-900">
          <LiteYouTube videoId={WALKTHROUGH_ID} title="Coffee Bike full walkthrough" trackingName={`coffee_bike_walkthrough_${C.intent}`} caption="Full walkthrough · 6 minutes" />
        </div>
      </Section>

      <Section id="why">
        <H2>{C.whyHead}</H2>
        <ul className="mt-5 grid gap-4">
          {C.why.map(([t, d]) => (
            <li key={t} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full text-white" style={{ backgroundColor: RED }}><Check className="h-4 w-4" strokeWidth={3.5} aria-hidden /></span>
              <span><span className="block text-[16.5px] font-extrabold leading-snug" style={DISPLAY}>{t}</span><span className="mt-0.5 block text-[15px] leading-relaxed text-zinc-700">{d}</span></span>
            </li>
          ))}
        </ul>
      </Section>

      {C.tool ? (
        <Section id="tool" tone="dark">
          <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: '#FF6B6F' }}>{C.tool.eyebrow}</p>
          <div className="mt-2"><H2 dark>{C.tool.head}</H2></div>
          <p className="mt-2 text-[15px] leading-relaxed text-zinc-300">{C.tool.sub}</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {C.tool.items.map(([t, d]) => (
              <li key={t} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <p className="text-[16.5px] font-extrabold leading-snug text-white" style={DISPLAY}>{t}</p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-zinc-300">{d}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[15px] font-semibold leading-relaxed text-white">{C.tool.foot}</p>
          <div className="mt-5"><Cta where="tool" /></div>
        </Section>
      ) : null}

      <Section id="proof" tone="soft">
        <H2>{C.proofHead}</H2>
        {C.proofNote ? <p className="mt-2 text-[15px] leading-relaxed text-zinc-700">{C.proofNote}</p> : null}
        <div className="mt-5 grid grid-cols-2 gap-3">
          {C.proof.map(owner).filter(Boolean).map((o) => (
            <figure key={o.biz}>
              <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-200">
                <Image src={o.img} alt={`${o.biz}: a Coffee Bike in their own branding`} fill sizes="(min-width: 768px) 350px, 50vw" className="object-cover" />
              </div>
              <figcaption className="mt-1.5 text-[13px] font-bold leading-tight text-zinc-900">{o.biz}<span className="block font-normal text-zinc-500">{o.place}</span></figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-zinc-500">Running our own Coffee Bikes at paid events for 8+ years. As seen on CBC Dragons’ Den.</p>
      </Section>

      <Section id="how" tone="soft">
        <H2>How it works</H2>
        <ol className="mt-5 grid gap-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="flex items-start gap-3 rounded-xl bg-white p-4">
              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full text-[15px] font-extrabold text-white" style={{ backgroundColor: '#18181b', ...DISPLAY }}>{i + 1}</span>
              <span><span className="block text-[16px] font-extrabold leading-snug" style={DISPLAY}>{s.t}</span><span className="mt-0.5 block text-[14.5px] leading-relaxed text-zinc-700">{s.d}</span></span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="quote" tone="dark">
        <H2 dark>{C.formHead}</H2>
        <p className="mt-2 text-[15px] leading-relaxed text-zinc-300">Five quick questions. Our in-house designer puts your branding on a Coffee Bike, and the Starter Pack with the full price list arrives right away. Both are free.</p>
        <div className="mt-3"><Price dark /></div>
        <div className="mt-5"><BizFlow biz={biz} onBiz={setBiz} innerRef={formRef} /></div>
      </Section>

      <Section id="faq">
        <H2>Questions businesses ask</H2>
        <div className="mt-5 grid gap-2.5">
          {C.faq.map(([qq, a]) => (
            <details key={qq} className="group rounded-xl border-2 border-zinc-200 bg-white" onToggle={(e) => e.currentTarget.open && track('faq_open', { question: qq.slice(0, 60), intent: C.intent })}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3.5 text-[15.5px] font-extrabold">{qq}<ChevronDown className="h-5 w-5 flex-none text-zinc-500 transition group-open:rotate-180" aria-hidden /></summary>
              <p className="border-t border-zinc-200 p-3.5 text-[15px] leading-relaxed text-zinc-700">{a}</p>
            </details>
          ))}
        </div>
        <div className="mt-6"><Cta where="faq" /></div>
        <p className="mt-8 text-center text-[12.5px] leading-relaxed text-zinc-500">Coffee Bike World · {ADDRESS}</p>
      </Section>

      {bar && q.status !== 'done' ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/95 px-3 py-2.5 backdrop-blur md:hidden" style={{ paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom, 0px))' }}>
          <div className="mx-auto grid max-w-3xl grid-cols-[1fr_auto] items-center gap-3">
            <p className="text-[12.5px] font-semibold leading-tight text-zinc-800">From US$15,850 · CA$22,500<span className="block font-normal text-zinc-500">Delivered worldwide</span></p>
            <a href="#quote" onClick={() => track('cta_click', { where: 'bar', intent: C.intent, market: q.market })} className="inline-flex items-center justify-center rounded-lg px-4 py-3 text-[15px] font-extrabold text-white" style={{ backgroundColor: RED }}>Free pack + mockup</a>
          </div>
        </div>
      ) : null}
    </main>
  );
}

export default function BizPage({ cat }) {
  const C = BIZ[cat];
  const [biz, setBiz] = useState({ runs: '', site: '', idea: '', decides: '', country: '', when: '' });
  // the country tap is the market; before it, a Canadian clock means Canada (prices show both either way)
  const [guess, setGuess] = useState('us');
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (/^America\/(Vancouver|Edmonton|Calgary|Regina|Winnipeg|Toronto|Montreal|Halifax|St_Johns|Moncton|Whitehorse|Yellowknife|Iqaluit)/.test(tz) || /^Canada\//.test(tz)) setGuess('ca');
    } catch {}
  }, []);
  // Canada = the Canadian market (and Starter Pack); the USA and Other = the US one
  const market = biz.country ? (biz.country === 'ca' ? 'ca' : 'us') : guess;
  const extra = useMemo(() => {
    const when = BIZ_WHEN.find((w) => w.v === biz.when)?.t;
    const country = BIZ_COUNTRY.find((c) => c.v === biz.country)?.t;
    const decides = BIZ_DECIDES.find((d) => d.v === biz.decides)?.t;
    const runs = biz.runs === 'own' ? 'Yes, owner' : biz.runs === 'manage' ? 'Yes, manager' : biz.runs === 'no' ? 'No' : 'not answered';
    const clean = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
    // "Runs a business: No" is what the page and the OS read to keep that lead from Meta (quote.jsx finish, crm-feedback.ts)
    const head = [
      `Custom mockup + Starter Pack request (${C.eyebrow.toLowerCase()} page).`,
      `Runs a business: ${runs}.`,
      biz.runs !== 'no' && clean(biz.site, 120) ? `Instagram or website: ${clean(biz.site, 120)} ;` : '',
      biz.runs === 'no' && clean(biz.idea, 400) ? `Their idea: ${clean(biz.idea, 400)} ;` : '',
      decides ? `Who decides: ${decides}.` : '',
      country ? `Country: ${country}${biz.country === 'other' ? ' (outside the USA and Canada, US Starter Pack)' : ''}.` : '',
      when ? `Wants it ready: ${when}.` : '',
      'Page prices from US$15,850 / CA$22,500, December offer shown.',
    ].filter(Boolean).join(' ');
    return { build: head.slice(0, 2000) };
  }, [C, biz]);
  return (
    <QuoteProvider market={market} intent={C.intent} extra={extra}>
      <Page cat={cat} biz={biz} setBiz={setBiz} />
    </QuoteProvider>
  );
}
