'use client';

/**
 * /start/plan and /start/ca/plan: the Meta landing page for someone who was scrolling and met the Coffee Bike in an ad
 * (Vlad, 7 Dec 2026; Astra's second review). It explains the product first, proves it is real, shows the Buy page's
 * whole price list (catalogue.js), and asks for the Coffee Bike Starter Pack: an introduction, NOT a total and NOT a
 * founder call (his rules of 5 and 7 Dec). The pack opens on the thank-you screen; the blank worksheet lives only
 * there. No income, profit or payback claim anywhere; the only urgency is the real build and delivery time.
 * Never indexed (pageMeta).
 */
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, FileText, MessageCircle, PlayCircle } from 'lucide-react';
import LiteYouTube from '../../components/LiteYouTube';
import SetupSeries from '../../components/SetupSeries';
import { FINANCING } from '../../components/FinancingBanner';
import { ADDRESS, CALL_API, CALL_URL, EQUINOX_URL, FINANCING_URL, FEATURES, INCLUDED, INTENTS, LOGO, MARKETS, OWNERS, PACK_OWNERS, PHOTOS, SPECS, SPEC_SHEET, TRUST, WALKTHROUGH_ID, whatsappLink } from './content';
import { ADDONS, BASES, BASE_PRICE, PANTONE, SERVE, SETUPS, START_PICK, SUPPORT, SUPPORT_INCLUDED, money, priceIn, sumBuild } from './catalogue';
import { PLAN_BUDGET, PLAN_FIT, PLAN_NEXT, PLAN_WHY, PlanFlow, QuoteProvider, RED, useQuote } from './quote';

const WhatsApp = ({ className }) => <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>;
const TimePicker = dynamic(() => import('./TimePicker'), { ssr: false, loading: () => <p className="py-3 text-sm text-zinc-500">Loading the free times…</p> });
const DISPLAY = { fontFamily: 'var(--font-display), Inter, system-ui, sans-serif' };
const BALANCE = { textWrap: 'balance' };
const BUY_PAGE = '/buy-a-mobile-coffee-bike';
// What one visitor does on the Starter Pack page, sent to the OS as a running summary (Vlad, 9 Dec 2026: "are we able
// to track what they did at the starter pack"): seconds on screen, how far they read, what they opened and pressed,
// how much of the walkthrough they watched. `k` (GoHighLevel contact) or `l` (OS lead) in the link says who it is;
// without either the visit is kept without a name. Off everywhere but the pack page.
const visit = { on: false, id: '', k: '', l: '', market: 'us', seconds: 0, scroll: 0, video: 0, opened: [], clicks: [], pick: '', sent: '' };
const visitWord = (v) => String(v || '').replace(/[^\w .,:@&'()+/-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 48);
const visitAdd = (list, v, max) => {
  const w = visitWord(v);
  if (visit.on && w && !list.includes(w) && list.length < max) list.push(w);
};
function sendVisit() {
  if (!visit.on || visit.seconds < 3) return;
  const body = JSON.stringify({ visitId: visit.id, ...(visit.k ? { k: visit.k } : {}), ...(visit.l ? { l: visit.l } : {}), market: visit.market, seconds: Math.min(visit.seconds, 14400), scroll: visit.scroll, ...(visit.video ? { video: visit.video } : {}), opened: visit.opened, clicks: visit.clicks, ...(visit.pick ? { pick: visit.pick } : {}) });
  if (body === visit.sent) return;
  visit.sent = body;
  try {
    fetch(`${CALL_API}/pack-visit`, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {});
  } catch {}
}

const track = (name, params) => {
  try {
    if (name === 'plan_pack_open') visitAdd(visit.opened, params?.item, 16);
    window.gtag?.('event', name, params);
  } catch {}
};

function Section({ id, tone = 'light', children }) {
  const bg = tone === 'dark' ? 'bg-zinc-950 text-white' : tone === 'soft' ? 'bg-[#F4F4F3]' : 'bg-white';
  return (
    <section id={id} className={`${bg} scroll-mt-16 py-12 md:py-16`}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6">{children}</div>
    </section>
  );
}
const H2 = ({ children, dark = false }) => <h2 className={`text-[1.7rem] font-extrabold leading-[1.1] tracking-tight md:text-4xl ${dark ? 'text-white' : 'text-zinc-950'}`} style={{ ...DISPLAY, ...BALANCE }}>{children}</h2>;

function PackButton({ where, label = 'Get my Coffee Bike Starter Pack', className = '' }) {
  const q = useQuote();
  return (
    <a href="#pack" onClick={() => track('cta_click', { where, intent: q.intent, market: q.market })} className={`inline-flex w-full items-center justify-center rounded-xl px-5 py-4 text-center text-lg font-extrabold leading-tight text-white shadow-sm ${className}`} style={{ backgroundColor: RED }}>
      {label}
    </a>
  );
}

const Fold = ({ title, note, onOpen, children, open = false }) => (
  <details open={open} className="group rounded-xl border-2 border-zinc-200 bg-white" onToggle={(e) => e.currentTarget.open && onOpen?.()}>
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3.5 text-[15.5px] font-extrabold">
      <span>{title}{note ? <span className="ml-2 text-[13px] font-semibold text-zinc-500">{note}</span> : null}</span>
      <ChevronDown className="h-5 w-5 flex-none text-zinc-500 transition group-open:rotate-180" aria-hidden />
    </summary>
    <div className="border-t border-zinc-200 p-3.5">{children}</div>
  </details>
);

/** One row of the price list: a tick box, the name, what it is, and the Buy page's price. */
function Row({ on, onClick, title, desc, price, badge, radio = false }) {
  return (
    <button type="button" role={radio ? 'radio' : 'checkbox'} aria-checked={on} onClick={onClick} className={`flex w-full items-start gap-3 rounded-[10px] border-2 p-3 text-left ${on ? 'border-zinc-950 bg-zinc-50' : 'border-zinc-200 bg-white'}`}>
      <span className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center border-2 ${radio ? 'rounded-full' : 'rounded-[5px]'} ${on ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-300 bg-white text-transparent'}`}><Check className="h-3.5 w-3.5" strokeWidth={4} aria-hidden /></span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="text-[14.5px] font-bold leading-snug text-zinc-950">{title}{badge ? <span className="ml-2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wide text-white" style={{ backgroundColor: RED }}>{badge}</span> : null}</span>
          <span className="whitespace-nowrap text-[14px] font-extrabold tabular-nums text-zinc-950">{price}</span>
        </span>
        {desc ? <span className="mt-0.5 block text-[13px] leading-snug text-zinc-600">{desc}</span> : null}
      </span>
    </button>
  );
}

/**
 * No builder on this page (Vlad, 7 Dec 2026: a visitor who met the bike seconds ago must not be asked for a business
 * vision). Three ready bikes as photos with one price each, the Buy page's own prices and pictures; tapping one is
 * optional and only tells our caller which is closest. Every other option lives in the Starter Pack and on the call.
 */
function Builds({ market, pick, setPick, note }) {
  // a tap is a pick: remember it for the caller and take them straight to the form (Vlad, 8 Dec 2026)
  const choose = (s) => {
    note('build', `picked "${s.t}"`);
    track('plan_build_pick', { option: s.v, market });
    setPick((x) => ({ ...x, tapped: true, serve: s.v, base: s.base, setup: s.setup }));
    document.getElementById('pack')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <div className="mt-5 grid gap-3">
      {SERVE.map((s) => (
        <button key={s.v} type="button" onClick={() => choose(s)} aria-label={`Pick ${s.t}`} className={`block w-full overflow-hidden rounded-2xl border-2 bg-white text-left ${pick.tapped && pick.serve === s.v ? 'border-zinc-950' : 'border-zinc-200'}`}>
          <span className="relative block aspect-[16/10] bg-zinc-100">
            <Image src={s.img} alt={`Coffee Bike: ${s.t.toLowerCase()}`} fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
            {s.badge ? <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white" style={{ backgroundColor: RED }}>{s.badge}</span> : null}
          </span>
          <span className="flex items-start justify-between gap-3 p-4">
            <span className="block min-w-0">
              <span className="block text-[18px] font-extrabold leading-tight text-zinc-950" style={DISPLAY}>{s.t}</span>
              {s.paren ? <span className="mt-0.5 block text-[14px] font-bold leading-snug text-zinc-700">{s.paren}</span> : null}
              <span className="mt-1 block text-[14px] leading-snug text-zinc-600">{s.d}</span>
            </span>
            <span className="block flex-none whitespace-nowrap text-right text-[19px] font-extrabold tabular-nums text-zinc-950" style={DISPLAY}>{s.ask ? 'Just ask' : money(market, sumBuild(market, { ...START_PICK, base: s.base, setup: s.setup }).total)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/** The bike in photos from the Vol. 2 studio set (Vlad, 8 Dec 2026): whole bike open and closed first, then the details. Swipe or use the arrows. */
const V2 = (f) => `${BUY_PAGE}/start/vol2/${f}.jpg`;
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
function Gallery({ note }) {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const go = (n) => {
    const el = ref.current;
    if (!el) return;
    const k = Math.max(0, Math.min(GALLERY.length - 1, n));
    el.scrollTo({ left: k * el.clientWidth, behavior: 'smooth' });
    note('photos');
  };
  const onScroll = () => {
    const el = ref.current;
    if (el) setI(Math.round(el.scrollLeft / el.clientWidth));
  };
  const arrow = 'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-zinc-950 shadow-md disabled:opacity-0';
  return (
    <div className="mt-6">
      <div className="relative">
        <div ref={ref} onScroll={onScroll} className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl bg-zinc-100 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {GALLERY.map(([f, t], n) => (
            <div key={f} className="relative aspect-[4/3] w-full flex-none snap-center">
              <Image src={V2(f)} alt={`Coffee Bike: ${t.toLowerCase()}`} fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" priority={n === 0} loading={n === 0 ? undefined : 'lazy'} />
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

/**
 * The Buy page's "Coffee Cart Business Calculator" (Vlad, 8 Dec 2026: put it where "Start with the pack" was), with the
 * same starting values, the same arithmetic and the same disclaimer. Only the layout is rebuilt for a phone.
 */
function Slide({ label, value, set, min, max, step = 1, prefix = '', suffix = '', hint }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2"><span className="text-[14.5px] font-bold text-zinc-800">{label}</span><span className="text-lg font-extrabold tabular-nums" style={{ color: RED }}>{prefix}{value}{suffix ? ` ${suffix}` : ''}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-2 w-full cursor-pointer" style={{ accentColor: RED }} />
      {hint ? <span className="mt-1 block text-[12px] text-zinc-500">{hint}</span> : null}
    </label>
  );
}
function Calculator({ market, note }) {
  const [mode, setMode] = useState('retail');
  const [cups, setCups] = useState(50);
  const [price, setPrice] = useState(5.5);
  const [days, setDays] = useState(18);
  const [events, setEvents] = useState(4);
  const [fee, setFee] = useState(900);
  const touched = useRef(false);
  const touch = (fn) => (v) => { if (!touched.current) { touched.current = true; note('calc'); track('plan_calculator_use', { market }); } fn(v); };
  const build = sumBuild(market, START_PICK).total;
  const revenue = mode === 'retail' ? cups * price * days : events * fee;
  const cogs = revenue * (mode === 'retail' ? 0.25 : 0.15);
  const left = revenue - cogs;
  const year = left * (mode === 'retail' ? 11 : 12);
  const months = build / left;
  const $ = (n) => money(market, n);
  const Line = ({ k, v, big = false, dim = false }) => <div className="flex items-center justify-between gap-3 py-1.5"><span className={`text-[14px] ${dim ? 'text-zinc-500' : 'text-zinc-300'}`}>{k}</span><span className={`font-extrabold tabular-nums ${big ? 'text-[26px]' : 'text-[16px]'} ${dim ? 'text-zinc-500' : 'text-white'}`} style={DISPLAY}>{v}</span></div>;
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border-2 border-zinc-200 bg-white">
      <div className="grid grid-cols-2">
        {[['retail', 'Daily cup sales'], ['catering', 'Catering & events']].map(([v, t]) => (
          <button key={v} type="button" onClick={() => setMode(v)} className={`py-3.5 text-[13px] font-extrabold uppercase tracking-wide ${mode === v ? 'text-white' : 'bg-white text-zinc-600'}`} style={{ backgroundColor: mode === v ? RED : undefined }}>{t}</button>
        ))}
      </div>
      <div className="grid gap-5 p-4">
        {mode === 'retail' ? (
          <>
            <Slide label="Cups sold per day" value={cups} set={touch(setCups)} min={20} max={250} suffix="cups" hint="Example: 60–120 cups a day at a busy spot" />
            <Slide label="Average price per cup" value={price} set={touch(setPrice)} min={3} max={10} step={0.5} prefix="$" hint="Example: $5–$7 for specialty coffee" />
            <Slide label="Working days per month" value={days} set={touch(setDays)} min={8} max={28} suffix="days" hint="Example: 18–22 days a month for a full-time schedule" />
          </>
        ) : (
          <>
            <Slide label="Catering events per month" value={events} set={touch(setEvents)} min={1} max={20} suffix="events" hint="Example: 4–10 events a month" />
            <Slide label="Average fee per event (pre-paid)" value={fee} set={touch(setFee)} min={300} max={3500} step={50} prefix="$" hint="Example: $800–$1,800 for a 2–3-hour event" />
          </>
        )}
      </div>
      <div className="bg-zinc-950 p-4 text-white">
        <p className="text-[11px] font-extrabold uppercase tracking-widest" style={{ color: RED }}>Your estimate</p>
        <Line k="Monthly revenue" v={$(revenue)} />
        <Line k="Assumed cost of goods" v={`− ${$(cogs)}`} dim />
        <div className="my-1.5 border-t border-zinc-700" />
        <Line k="Left after cost of goods, per month" v={$(left)} big />
        <Line k={mode === 'retail' ? 'Over a year (11 selling months)' : 'Over a year (12 months)'} v={$(year)} />
        <div className="mt-3 rounded-xl p-3.5" style={{ backgroundColor: 'rgba(227,30,36,0.15)', border: `1px solid ${RED}` }}>
          <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: RED }}>Build cost comparison</p>
          <p className="text-[28px] font-extrabold leading-tight" style={DISPLAY}>{months < 1 ? '< 1' : Math.ceil(months)} months</p>
          <p className="text-[12px] leading-snug text-zinc-400">of this monthly amount to equal a {$(build)} fully equipped starting build (your quote may differ), before your other costs</p>
        </div>
        <p className="mt-3 text-[11.5px] leading-snug text-zinc-400"><strong className="text-zinc-300">Estimates only, based on the numbers you enter.</strong> Not typical owner results or a promise of income. The amounts leave out your pay, staff, permits, insurance, site or event fees, maintenance and taxes; cost of goods is assumed at {mode === 'retail' ? '25% for specialty coffee retail' : '15% for pre-paid catering'}.</p>
      </div>
    </div>
  );
}

/** In the pack only (after the form): the visitor's own numbers. Nothing typed here is sent anywhere. */
function Worksheet({ market }) {
  const cur = market === 'ca' ? 'CA$' : 'US$';
  const [v, setV] = useState({ drinks: '', price: '', days: '', ingredients: '', other: '', payment: '' });
  const used = useRef(false);
  const set = (k) => (e) => {
    if (!used.current) {
      used.current = true;
      track('plan_worksheet_start', { market });
    }
    setV((s) => ({ ...s, [k]: e.target.value.replace(/[^\d.]/g, '').slice(0, 8) }));
  };
  const n = (k) => Number(v[k]) || 0;
  const ready = v.drinks !== '' && v.price !== '' && v.days !== '';
  const sales = n('drinks') * n('price') * n('days');
  const left = sales - n('ingredients') - n('other') - n('payment');
  const fields = [['drinks', 'Drinks a day'], ['price', `Price per drink (${cur})`], ['days', 'Days a month'], ['ingredients', `Ingredients a month (${cur})`], ['other', `Other costs a month (${cur})`], ['payment', `Monthly payment (${cur})`]];
  return (
    <div>
      <p className="text-[13.5px] leading-snug text-zinc-600">Explore a scenario using your own assumptions. Every field starts empty. This is not an earnings forecast or a statement of typical results.</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {fields.map(([k, label]) => (
          <label key={k} className="text-[13px] font-bold text-zinc-800">
            {label}
            <input inputMode="decimal" value={v[k]} onChange={set(k)} className="mt-1 w-full rounded-lg border-2 border-zinc-200 bg-white px-3 py-2.5 text-[16px] font-normal text-zinc-950 focus:border-zinc-900 focus:outline-none" />
          </label>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-zinc-950 p-3.5 text-white">
        <p className="text-[12.5px] leading-snug text-zinc-300">Your scenario: amount remaining before tax and costs you have not entered</p>
        <p className="mt-1 text-2xl font-extrabold tabular-nums" style={DISPLAY}>{ready ? `${left < 0 ? '−' : ''}${cur}${Math.round(Math.abs(left)).toLocaleString('en-US')} a month` : '–'}</p>
      </div>
    </div>
  );
}

const TIMELINE = [['Build', 'About 4–6 weeks', 'Made to order, in your branding.'], ['Delivery', 'About 2–4 weeks', 'Crated, insured, to your door.'], ['Your setup', '1–2 months', 'Your own preparation before the first cup.']];

/** The Starter Pack, opened on the thank-you screen (the same contents go out by email). */
/**
 * "Book a call" on the Starter Pack page: our own time picker, opened in place (Vlad, 9 Dec 2026: no new tab with the
 * calendar widget). The link the visitor opened names them (`k` the CRM contact, `l` the OS lead), so nothing is asked
 * twice. A visitor the link does not name has no contact to book on: for them the calendar link stays.
 */
function PackCall({ market }) {
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState(null);
  const [booked, setBooked] = useState(null);
  const box = useRef(null);
  const show = useCallback(() => {
    if (!visit.k && !visit.l) {
      window.open(CALL_URL, '_blank', 'noopener');
      return;
    }
    setWho({ contactId: visit.k || undefined, leadId: visit.l || undefined });
    setOpen(true);
    visitAdd(visit.clicks, 'Book a call', 24);
    setTimeout(() => box.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  }, []);
  useEffect(() => {
    window.addEventListener('pack-call-open', show);
    return () => window.removeEventListener('pack-call-open', show);
  }, [show]);
  return (
    <div ref={box}>
      {open && who ? (
        <div className="mt-3 rounded-xl bg-white p-3.5 text-zinc-950">
          <p className="text-[16px] font-extrabold leading-snug" style={DISPLAY}>{booked ? 'Your call is booked' : 'Pick a time for your call'}</p>
          <div className="mt-2"><TimePicker leadId={who.leadId} pack={who} calendar="discovery" fallbackUrl={CALL_URL} market={market} intent="pack" booked={booked} onBooked={(b) => { setBooked(b); visitAdd(visit.clicks, 'Booked a call', 24); sendVisit(); }} walkthrough={false} /></div>
        </div>
      ) : (
        <button type="button" onClick={() => { track('book_call_click', { where: 'plan_pack', market }); show(); }} className="mt-3 flex w-full items-center justify-center rounded-lg px-4 py-3 text-[15px] font-extrabold text-white" style={{ backgroundColor: RED }}>Book a call</button>
      )}
    </div>
  );
}

function Pack({ market, build, fin = false }) {
  const q = useQuote();
  const open = (what) => () => track('plan_pack_open', { item: what, market });
  return (
    <div className="mt-5 grid gap-2.5">
      <Fold open title="1. Your bike and the full price list" onOpen={open('build')}>
        <ul className="grid gap-1 text-[14px] text-zinc-800">
          {build.lines.map((l) => <li key={l.t} className="flex justify-between gap-3"><span>{l.t}</span><span className="font-bold tabular-nums">{l.from ? 'from ' : ''}{money(market, l.n)}</span></li>)}
          <li className="mt-1 flex justify-between gap-3 border-t border-zinc-200 pt-2 font-extrabold"><span>Equipment price, before tax and shipping</span><span className="tabular-nums">{build.from ? 'from ' : ''}{money(market, build.total)}</span></li>
        </ul>
        <p className="mt-2 text-[13px] leading-snug text-zinc-600">Tax and shipping depend on your address. {FINANCING[market].short}</p>
        <a href={`${BUY_PAGE}#configurator-section`} target="_blank" rel="noopener" onClick={open('builder')} className="mt-2 inline-block text-[14px] font-bold underline underline-offset-2">See every option and price in the Builder</a>
      </Fold>
      <Fold title="2. The full walkthrough" note="6 minutes" onOpen={open('walkthrough')}>
        <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-900">
          <LiteYouTube videoId={WALKTHROUGH_ID} title="Coffee Bike full walkthrough" trackingName="coffee_bike_walkthrough_plan_pack" caption="Full walkthrough · 6 minutes" onPlay={() => visitAdd(visit.clicks, 'Played the walkthrough', 24)} onProgress={(m) => { if (visit.on) visit.video = Math.max(visit.video, m); }} />
        </div>
      </Fold>
      <Fold title="3. The owner setup series" note="9 short videos" onOpen={open('setup_series')}>
        <p className="mb-3 text-[13.5px] leading-snug text-zinc-600">What happens after the bike arrives: unpacking, machine installation, batteries, riding, daily checks and maintenance.</p>
        <SetupSeries />
      </Fold>
      <Fold title="4. Owner stories" onOpen={open('owners')}>
        <p className="mb-4 text-[13.5px] leading-snug text-zinc-600">Some of our owners, in their own words. Under each one you find their Instagram account, and a video review where there is one.</p>
        <div className="grid gap-4">
          {PACK_OWNERS.map((o) => (
            <figure key={o.name} className="grid grid-cols-[56px_1fr] gap-x-3">
              <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-zinc-200 text-[20px] font-extrabold text-zinc-600">{o.img ? <Image src={o.img} alt={`${o.name}, ${o.biz}`} fill sizes="56px" className="object-cover" /> : o.name[0]}</div>
              <div>
                {o.quote ? <blockquote className="text-[14px] leading-relaxed text-zinc-800">“{o.quote}”</blockquote> : <p className="text-[14px] leading-relaxed text-zinc-800">{o.note}</p>}
                <figcaption className="mt-1 text-[12.5px] text-zinc-500">{o.name}, {o.biz}, {o.place}</figcaption>
                {o.reel || o.ig ? (
                  <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-bold">
                    {o.reel ? <a href={o.reel} target="_blank" rel="noopener" onClick={() => track('owner_link', { where: 'plan_pack', owner: o.name, kind: 'reel', market })} className="inline-flex items-center gap-1 underline underline-offset-2"><PlayCircle className="h-4 w-4" style={{ color: RED }} aria-hidden /> {o.reelLabel || `Watch ${o.name}’s story`}</a> : null}
                    {o.ig ? <a href={`https://www.instagram.com/${o.ig}/`} target="_blank" rel="noopener" onClick={() => track('owner_link', { where: 'plan_pack', owner: o.name, kind: 'instagram', market })} className="underline underline-offset-2">@{o.ig}</a> : null}
                  </p>
                ) : null}
              </div>
            </figure>
          ))}
        </div>
      </Fold>
      <Fold title="5. Ordering and timing checklist" onOpen={open('checklist')}>
        <ol className="grid list-decimal gap-1.5 pl-5 text-[14px] leading-snug text-zinc-800">
          <li>Settle your build with our team: base, setup, colour and add-ons.</li>
          <li>Give your delivery address. We prepare a written total with tax and shipping.</li>
          <li>Pay by bank transfer or card, or apply for financing on approved credit.</li>
          <li>Built to order in about 4–6 weeks; delivery typically 2–4 weeks.</li>
          <li>Allow 1–2 months for your own setup before opening day.</li>
        </ol>
      </Fold>
      <Fold title="6. Specs and health inquiry package" note="PDF" onOpen={open('specs')}>
        <a href={SPEC_SHEET} target="_blank" rel="noopener" onClick={() => track('spec_sheet', { where: 'plan_pack', market })} className="flex items-center gap-2 font-bold"><FileText className="h-5 w-5 flex-none" style={{ color: RED }} aria-hidden /> Open the PDF</a>
      </Fold>
      {fin ? (
        <div className="rounded-xl border-2 border-zinc-900 bg-white p-4">
          <p className="text-[17px] font-extrabold leading-snug" style={DISPLAY}>Financing</p>
          <p className="mt-1 text-[14px] leading-snug text-zinc-700">{FINANCING[market].line}</p>
          <a href={market === 'ca' ? FINANCING_URL : EQUINOX_URL} target="_blank" rel="noopener" onClick={() => track('financing_click', { where: 'plan_pack', market })} className="mt-3 inline-flex items-center justify-center rounded-lg bg-zinc-950 px-4 py-2.5 text-[14px] font-extrabold text-white">Explore financing with {FINANCING[market].lender}</a>
        </div>
      ) : null}
      <div className="rounded-xl p-4 text-white" style={{ backgroundColor: RED }}>
        <p className="text-[17px] font-extrabold leading-snug" style={DISPLAY}>7. Your complimentary branded mockup</p>
        <p className="mt-1 text-[14px] leading-snug text-white/90">Send us your business name, a logo if you have one, and a few lines about what you have in mind. Our in-house designer puts it on your future Coffee Bike, and our specialist adds hands-on setup suggestions to match your plans.</p>
      </div>
      <div id="next" className="rounded-xl bg-zinc-950 p-4 text-white">
        <p className="text-[19px] font-extrabold leading-snug" style={DISPLAY}>Your next step</p>
        <p className="mt-1 text-[15px] leading-snug text-white/90">Reply to our email, text or WhatsApp message, or book a call.</p>
        <PackCall market={market} />
      </div>
    </div>
  );
}

function Page({ market, pick, setPick, next, setNext, more, setMore, build, note }) {
  const I = INTENTS.plan;
  const M = MARKETS[market];
  const q = useQuote();
  const formRef = useRef(null);
  const [formSeen, setFormSeen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const hero = OWNERS.find((o) => o.name === 'Tom');
  const kept = ['Colby', 'Ludmila'].map((n) => OWNERS.find((o) => o.name === n)).filter(Boolean);
  const SHORT = { Colby: 'I have a corporate 9-to-5 and two boys in soccer, so a brick-and-mortar was never going to work for my life. The Coffee Bike fits perfectly.', Ludmila: 'I still keep my day job and run this on the side — it’s genuinely possible to do both if you’re organized.' };
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const form = document.getElementById('pack');
    const top = document.getElementById('top');
    const a = new IntersectionObserver((xs) => setFormSeen(xs.some((x) => x.isIntersecting)), { threshold: 0.05 });
    const b = new IntersectionObserver((xs) => setPastHero(!xs.some((x) => x.isIntersecting)), { threshold: 0 });
    if (form) a.observe(form);
    if (top) b.observe(top);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);
  const price = M.heroPrice.replace('From', 'from');
  const gallery = [PHOTOS.customerSide, PHOTOS.closed, PHOTOS.boardwalk, PHOTOS.indoors];
  const changed = JSON.stringify(pick) !== JSON.stringify(START_PICK);
  const faq = [
    ['Is this real, or just a good-looking ad?', 'Real. 49 bikes and carts sold to 36 owners, 8+ years running our own, 1.5 million cups served from them, and a pitch on CBC Dragons’ Den. Watch the walkthrough above and meet the owners in your Starter Pack.'],
    ['What does it cost?', `Fully equipped ${price}. ${M.spend.k}: ${M.spend.v}. Tax and shipping are quoted to your address.`],
    ['I have never made espresso. Can I do this?', 'Yes. Every bike comes with the setup video guide, the manual and the owners’ community. Want a head start? Add the barista video guide or two days of 1-on-1 barista training.'],
    ['Can I do this and keep my job?', 'Yes. Colby runs a Coffee Bike alongside a corporate 9-to-5 and Ludmila kept a day job too. Evenings, weekends and booked events are a natural place to begin.'],
    ['Where can I serve?', 'Wherever people gather. The bike rolls indoors and runs from a standard outlet, and uses propane outside. It serves about 60–100 drinks an hour.'],
    ['Can I finance it?', `Yes. ${FINANCING[market].line} The Starter Pack is free.`],
    ['How much can I make with it?', 'That is in your hands: your spot, your prices, your hours. There is no franchise fee and no royalty, so what you sell is yours. Our own Coffee Bike operations fully sustain our lifestyle, and we have owners for whom the Coffee Bike is a full-time income; some of them have already expanded to multiple bikes after buying their first. Run your own numbers in the calculator above.'],
    ['Why now?', 'Because the season starts in spring. About 4–6 weeks to build, 2–4 weeks to deliver, and your own setup after that: order this winter and you are ready for it.'],
  ];
  return (
    <main className="bg-white pb-[72px] text-zinc-950 md:pb-0">
      <header className="sticky top-0 z-30 bg-zinc-950">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} alt="Coffee Bike World" className="h-8 w-auto" />
          <a href={whatsappLink(market)} target="_blank" rel="noopener" onClick={() => track('whatsapp_click', { where: 'header', intent: 'plan', market })} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-bold text-white" style={{ backgroundColor: '#25D366' }}><WhatsApp className="h-4 w-4" />Ask on WhatsApp</a>
        </div>
      </header>

      {/* first screen: what it is, a real owner serving, the price, the financing terms, and a small first step */}
      <section className="bg-[#F4F4F3]">
        <div id="top" className="mx-auto grid max-w-3xl gap-4 px-4 pb-8 pt-5 sm:px-6 md:pt-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: RED }}>{I.eyebrow}</p>
            <h1 className="mt-2 text-[clamp(1.5rem,8.2vw,2.3rem)] font-extrabold leading-[1.06] tracking-tight md:text-[3.4rem]" style={DISPLAY}>{I.h1.split('. ').map((part, i, all) => <span key={part} className="block whitespace-nowrap">{part}{i < all.length - 1 ? '.' : ''}</span>)}</h1>
            <p className="mt-3 text-[16px] leading-relaxed text-zinc-700">{I.sub}</p>
          </div>
          {hero ? (
            <figure>
              <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-zinc-200">
                <Image src={hero.img} alt={`${hero.name}, ${hero.biz}, serving from his Coffee Bike`} fill priority sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
              </div>
              <figcaption className="mt-1.5 text-[12.5px] text-zinc-500">{hero.name}, {hero.biz}, {hero.place}</figcaption>
            </figure>
          ) : null}
          <div>
            <p className="text-[26px] font-extrabold leading-none" style={DISPLAY}>Fully equipped {price}</p>
            <p className="mt-1.5 text-[14px] font-semibold leading-snug text-zinc-800">{FINANCING[market].short} <span className="font-normal text-zinc-600">Tax and shipping extra.</span></p>
            <PackButton where="hero" className="mt-4" />
            <p className="mt-2 text-center text-[13px] leading-snug text-zinc-600">Prices, the walkthrough, owner stories and setup videos. On your screen in a minute.</p>
            <a href="#build" onClick={() => track('cta_click', { where: 'hero_prices', intent: 'plan', market })} className="mt-3 block text-center text-[15px] font-bold underline underline-offset-2">See builds and prices</a>
          </div>
        </div>
        <div className="border-t border-zinc-200 bg-white">
          <dl className="mx-auto grid max-w-3xl grid-cols-2 gap-x-4 px-4 sm:px-6 md:grid-cols-4">
            {TRUST.map((t) => (
              <div key={t.k} className="py-4">
                <dt className="text-[11px] uppercase tracking-wider text-zinc-500">{t.k}</dt>
                <dd>
                  <span className="block text-xl font-extrabold leading-tight" style={DISPLAY}>{t.v}</span>
                  <span className="block text-xs text-zinc-500">{t.d}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Section id="fit">
        <H2>No lease. No franchise. No boss.</H2>
        <div className="mt-5 grid gap-3">
          {[['Your name on it', 'Every bike is wrapped in your branding. People see your coffee shop, not ours.'], ['Go where the people are', 'Markets, festivals, offices, weddings. Roll it indoors and plug into a standard outlet.'], ['All of it is yours', 'No franchise fee, no royalties, no monthly contract. You own the bike and the brand.']].map(([t, d]) => (
            <div key={t} className="rounded-xl border-2 border-zinc-200 p-4">
              <p className="text-[17px] font-extrabold" style={DISPLAY}>{t}</p>
              <p className="mt-1 text-[14.5px] leading-snug text-zinc-700">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="walkthrough" tone="dark">
        <H2 dark>See how the bike works</H2>
        <p className="mt-2 text-zinc-300">Every compartment, the espresso machine, the batteries and how it rides. Watch the full 6-minute walkthrough video.</p>
        <div className="relative mt-6 aspect-video overflow-hidden rounded-xl bg-zinc-900">
          <LiteYouTube videoId={WALKTHROUGH_ID} title="Coffee Bike full walkthrough" trackingName="coffee_bike_walkthrough_plan_page" caption="Full walkthrough · 6 minutes" onPlay={() => note('video', 'walkthrough started')} onProgress={(m) => note('video', `walkthrough ${m}% watched`)} />
        </div>
      </Section>

      <Section id="equipment">
        <H2>A working coffee shop, not just a bike</H2>
        <Gallery note={note} />
        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          {[['60–100', 'drinks an hour'], ['Indoors', 'on a standard outlet'], ['Outdoors', 'on propane']].map(([a, b]) => (
            <div key={a} className="rounded-xl bg-[#F4F4F3] px-2 py-3"><p className="text-[17px] font-extrabold leading-tight" style={DISPLAY}>{a}</p><p className="text-[12px] leading-tight text-zinc-600">{b}</p></div>
          ))}
        </div>
        <ul className="mt-5 grid gap-2 text-[15.5px] text-zinc-800">
          {INCLUDED.map((x) => (
            <li key={x} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 flex-none" style={{ color: RED }} aria-hidden />{x.startsWith('3-compartment') ? `${x}, or a custom layout to meet your needs and requirements. There is nothing we can’t do.` : x}</li>
          ))}
        </ul>
        <details className="group mt-5 border-t border-zinc-200 pt-3" onToggle={(e) => { if (e.currentTarget.open) { note('specs'); track('plan_specs_open', { market }); } }}>
          <summary className="flex cursor-pointer list-none items-center justify-between font-bold">Specs: size, payload, motor, water, power <ChevronDown className="h-5 w-5 flex-none text-zinc-500 transition group-open:rotate-180" aria-hidden /></summary>
          <dl className="mt-3 grid gap-2 text-[14.5px]">
            {SPECS.map((s) => (
              <div key={s.k} className="grid grid-cols-[88px_1fr] gap-3"><dt className="font-bold">{s.k}</dt><dd className="text-zinc-700">{s.v}</dd></div>
            ))}
          </dl>
        </details>
      </Section>

      <Section id="build" tone="soft">
        <H2>Pick your starting point</H2>
        <p className="mt-2 text-zinc-700">Every bike arrives fully equipped and wrapped in your branding.</p>
        <Builds market={market} pick={pick} setPick={setPick} note={note} />
        <p className="mt-3 text-[14px] leading-snug text-zinc-600">Prices are before tax and shipping. Cold brew tap, LED screen, barista training and more are in the price list inside your Starter Pack.</p>
        <PackButton where="build" className="mt-4" />
      </Section>

      <Section id="owners">
        <H2>36 owners already run theirs</H2>
        <div className="mt-6 grid gap-5">
          {kept.map((o) => (
            <figure key={o.name} className="grid grid-cols-[72px_1fr] gap-x-4">
              <div className="relative h-[72px] w-[72px] overflow-hidden rounded-full bg-zinc-200"><Image src={o.img} alt={`${o.name}, ${o.biz}`} fill sizes="72px" className="object-cover" /></div>
              <div>
                <blockquote className="text-[15.5px] leading-relaxed text-zinc-800">“{SHORT[o.name]}”</blockquote>
                <figcaption className="mt-1 text-[13px] text-zinc-500">{o.name}, {o.biz}, {o.place}</figcaption>
              </div>
            </figure>
          ))}
        </div>
        <p className="mt-6 text-[15px] font-bold">{OWNERS.length} owners, their own bikes</p>
        <div className="-mx-4 mt-2 flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden">
          {OWNERS.filter((o) => !kept.includes(o)).map((o) => (
            <figure key={o.name} className="w-32 flex-none snap-start">
              <div className="relative h-32 w-32 overflow-hidden rounded-xl bg-zinc-100"><Image src={o.img} alt={`${o.name}, ${o.biz}`} fill sizes="128px" className="object-cover" /></div>
              <figcaption className="mt-1 text-[11.5px] leading-tight text-zinc-600"><span className="font-bold text-zinc-900">{o.biz}</span><br />{o.place}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-zinc-500">All their stories are in your Starter Pack.</p>
      </Section>

      <Section id="brand" tone="soft">
        <H2>Picture your name on it</H2>
        <p className="mt-2 text-zinc-700">Every bike is wrapped in its owner’s branding. No brand yet? We design the wrap with you.</p>
        <div className="mt-5 grid grid-cols-[1fr_auto_1.35fr] items-center gap-3">
          <div className="relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-white"><Image src="/buy-a-mobile-coffee-bike/start/example-daybreak-daisy-logo.jpg" alt="An invented logo: Daybreak & Daisy Espresso Bar" fill sizes="200px" className="object-cover" /></div>
          <span className="text-2xl font-bold" style={{ color: RED }} aria-hidden>→</span>
          <div className="relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-white"><Image src="/buy-a-mobile-coffee-bike/start/example-daybreak-daisy.jpg" alt="A Coffee Bike shown in the invented Daybreak & Daisy branding" fill sizes="300px" className="object-cover" /></div>
        </div>
        <p className="mt-2 text-xs text-zinc-500">Illustrative concept. Fictional brand, shown on a real Coffee Bike.</p>
      </Section>

      <Section id="support">
        <H2>We set you up to serve</H2>
        <ul className="mt-5 grid gap-2 text-[15.5px] text-zinc-800">
          {['A 9-part owner setup series: unpacking, machine installation, batteries, riding, daily checks', 'The barista manual and setup video guide', 'The owners’ community on Discord: owners helping owners', 'The Coffee Bike World phone app, which connects customers and Coffee Bike owners worldwide', 'A 1-year manufacturing warranty'].map((x) => (
            <li key={x} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 flex-none" style={{ color: RED }} aria-hidden />{x}</li>
          ))}
        </ul>
        <p className="mt-3 text-[14px] text-zinc-600">Want more? A barista video guide, two days of 1-on-1 training and business consulting are in the price list in your Starter Pack.</p>
      </Section>

      <Section id="timing" tone="dark">
        <H2 dark>Order this winter. Serve this spring.</H2>
        <ol className="mt-5 grid gap-2">
          {TIMELINE.map(([t, when, d], i) => (
            <li key={t} className="grid grid-cols-[36px_1fr] gap-x-3 rounded-xl bg-white/5 p-3.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ backgroundColor: RED }}>{i + 1}</span>
              <div><p className="font-extrabold">{t} <span className="font-semibold text-zinc-300">· {when}</span></p><p className="text-[14px] text-zinc-300">{d}</p></div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="numbers">
        <H2>Run your numbers</H2>
        <p className="mt-2 text-zinc-700">Move the sliders to match your market. The starting values are examples, not typical owner results.</p>
        <Calculator market={market} note={note} />
        <PackButton where="calculator" className="mt-5" />
      </Section>

      <Section id="faq" tone="soft">
        <H2>Questions worth asking first</H2>
        <div className="mt-6 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
          {faq.map(([qq, a], i) => (
            <details key={qq} open={i === 1} className="group p-4" onToggle={(e) => { if (e.currentTarget.open && i !== 1) { note('faq'); track('faq_open', { q: qq.slice(0, 60), intent: 'plan', market }); } }}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16.5px] font-bold">{qq}<ChevronDown className="h-5 w-5 flex-none text-zinc-500 transition group-open:rotate-180" aria-hidden /></summary>
              <p className="mt-2 leading-relaxed text-zinc-700">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section id="pack" className="scroll-mt-14 bg-zinc-950 py-12 text-white md:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {q.status === 'done' || q.status === 'code' ? null : (
            <>
              <H2 dark>Get your Coffee Bike Starter Pack</H2>
              {pick.tapped ? <p className="mt-2 inline-block rounded-full bg-white/10 px-3 py-1 text-[13.5px] font-bold text-white">Your pick: {SERVE.find((x) => x.v === pick.serve)?.t}</p> : null}
              <ul className="mt-4 grid gap-1.5 text-[15px] text-zinc-200">
                {['The full price list and configurator, with every option to build your perfect setup', 'The full 6-minute walkthrough video and the 9-part setup series', `${OWNERS.length} owner stories, in their own words`, 'The ordering and timing checklist', 'The specs and health inquiry package (PDF)', 'A complimentary custom-branded mockup of your future Coffee Bike, made by our in-house designer, with our specialist’s hands-on setup suggestions to match your vision'].map((x) => (
                  <li key={x} className="flex gap-2.5"><PlayCircle className="mt-0.5 h-4 w-4 flex-none" style={{ color: RED }} aria-hidden />{x}</li>
                ))}
              </ul>
            </>
          )}
          <div className="mt-5">
            <PlanFlow next={next} onNext={setNext} more={more} onMore={setMore} innerRef={formRef} />
          </div>
        </div>
      </section>

      <footer className="bg-black px-4 py-8 text-center text-xs leading-relaxed text-zinc-400">
        Coffee Bike World · Vladvik Holding Inc. · {ADDRESS}
        <br />
        <a href="https://coffeebike.ca/terms/" className="underline">Terms</a> · <a href="https://coffeebike.ca/privacy-policy/" className="underline">Privacy</a>
      </footer>

      {/* phones: once the first screen is gone the price and the pack follow the visitor, and step aside at the form */}
      {!pastHero || formSeen || q.status === 'done' || q.status === 'code' ? null : (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-zinc-800 bg-zinc-950 px-4 py-2.5 text-white md:hidden" style={{ paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom, 0px))' }}>
          <span className="text-[13px] leading-tight"><span className="block text-zinc-400">{M.sticky.k}</span><span className="font-extrabold">{M.sticky.v}</span></span>
          <a href="#pack" onClick={() => track('cta_click', { where: 'sticky', intent: 'plan', market })} className="rounded-lg px-4 py-2.5 text-[14px] font-extrabold text-white" style={{ backgroundColor: RED }}>Get my Starter Pack</a>
        </div>
      )}
    </main>
  );
}

export default function PlanPage({ market = 'us' }) {
  const [pick, setPick] = useState(START_PICK);
  const [next, setNext] = useState(null);
  const [more, setMore] = useState({});
  // what the visitor did on the page, for the caller's first line (never a reason to turn anyone away)
  const [did, setDid] = useState({});
  // every action on the page, in order (Vlad, 8 Dec 2026: "track every single action"): each one goes to GA4 as
  // plan_action, and the whole list travels with the form so the lead in the CRM shows what the person did first
  const t0 = useRef(Date.now());
  const [journey, setJourney] = useState([]);
  const log = useCallback((action, detail = '') => {
    const secs = Math.round((Date.now() - t0.current) / 1000);
    track('plan_action', { action, detail: String(detail).slice(0, 90), seconds_on_page: secs, market });
    setJourney((j) => (j.length >= 150 ? j : [...j, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} ${action}${detail ? ` ${detail}` : ''}`]));
  }, [market]);
  const note = useCallback((k, detail) => {
    setDid((d) => ({ ...d, [k]: (d[k] || 0) + 1 }));
    if (detail) log(k, detail);
  }, [log]);
  useEffect(() => {
    const where = (el) => el.closest('section[id]')?.id || (el.closest('header') ? 'header' : el.closest('footer') ? 'footer' : 'bar');
    const label = (el) => (el.getAttribute('aria-label') || el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const onClick = (e) => {
      const el = e.target.closest?.('a,button,summary,[role=radio]');
      if (el) log('tapped', `"${label(el)}" in ${where(el)}`);
    };
    // which form boxes they went into (never what they typed)
    const seen = new Set();
    const onFocus = (e) => {
      const el = e.target;
      if (!el.matches?.('#pack input:not([tabindex="-1"])')) return;
      const name = el.getAttribute('autocomplete') || el.type;
      if (!seen.has(name)) { seen.add(name); log('form', `started the ${name === 'given-name' ? 'name' : name === 'tel' ? 'phone' : name === 'one-time-code' ? 'code' : name} box`); }
    };
    const onChange = (e) => {
      const el = e.target;
      if (el.matches?.('input[type=range]')) log('calculator', `${el.closest('label')?.querySelector('span span')?.innerText || 'slider'} = ${el.value}`);
    };
    let deepest = 0;
    const onScroll = () => {
      const pct = ((window.scrollY + window.innerHeight) / document.documentElement.scrollHeight) * 100;
      for (const m of [25, 50, 75, 100]) if (pct >= m - 1 && deepest < m) { deepest = m; log('scrolled', `${m}% of the page`); }
    };
    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { log('saw', x.target.id); io.unobserve(x.target); } }), { threshold: 0.35 });
    document.querySelectorAll('main section[id]').forEach((el) => io?.observe(el));
    const onHide = () => { if (document.visibilityState === 'hidden') track('plan_leave', { seconds_on_page: Math.round((Date.now() - t0.current) / 1000), deepest_scroll: deepest, market }); };
    document.addEventListener('click', onClick, true);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('change', onChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onHide);
    return () => { document.removeEventListener('click', onClick, true); document.removeEventListener('focusin', onFocus); document.removeEventListener('change', onChange); window.removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', onHide); io?.disconnect(); };
  }, [log]);
  const build = useMemo(() => sumBuild(market, pick), [market, pick]);
  const extra = useMemo(() => {
    const step = PLAN_NEXT.find((n) => n.v === next)?.t;
    const changed = JSON.stringify(pick) !== JSON.stringify(START_PICK);
    const lines = build.lines.map((l) => l.t).join('; ');
    const serve = SERVE.find((x) => x.v === pick.serve)?.t;
    const seen = [did.video ? 'played the walkthrough' : '', did.specs ? 'opened the specs' : '', did.faq ? `opened ${did.faq} question${did.faq > 1 ? 's' : ''}` : '', did.calc ? 'used the calculator' : '', did.photos ? 'looked through the photos' : ''].filter(Boolean).join(', ');
    const why = PLAN_WHY.find((n) => n.v === more.why)?.t;
    const fit = PLAN_FIT.find((n) => n.v === more.fit)?.t;
    const head = `Starter Pack request (plan page).${step ? ` Next step asked for: ${step}.` : ''}${why ? ` What the Coffee Bike is for them: ${why}.` : ''}${fit ? ` ${PLAN_BUDGET[market]}; how they would pay: ${fit}.` : ''} ${pick.tapped ? `Picked on the page: ${serve}` : 'No bike picked on the page'} (${lines}). Page price ${build.from ? 'from ' : ''}${money(market, build.total)} before tax and shipping. On the page: ${seen}.`;
    let steps = journey;
    while (steps.length && head.length + 22 + steps.join('; ').length > 1950) steps = steps.slice(1);
    return { build: `${head}${steps.length ? ` Everything they did: ${steps.join('; ')}.` : ''}`.slice(0, 2000) };
  }, [build, did, journey, market, more, next, pick]);
  return (
    <QuoteProvider market={market} intent="plan" extra={extra}>
      <Page market={market} pick={pick} setPick={setPick} next={next} setNext={setNext} more={more} setMore={setMore} build={build} note={note} />
    </QuoteProvider>
  );
}


// The page the Starter Pack email, text and WhatsApp message link to (8 Dec 2026): the whole pack on one screen, no form.
export function PackPage({ market = 'us' }) {
  const [serve, setServe] = useState('espresso');
  const [fin, setFin] = useState(false);
  useEffect(() => {
    // GoHighLevel's Email #1 and welcome text link here as .../start/pack?c={{contact.country}} (8 Dec 2026): one fixed
    // link that is never empty; a Canadian contact (CA or Canada) goes on to the Canadian pack, everyone else stays here
    const sp = new URLSearchParams(window.location.search);
    if (market === 'us' && /^(ca|can|canada)$/i.test((sp.get('c') || '').trim())) {
      sp.delete('c');
      const rest = sp.toString();
      window.location.replace(`/buy-a-mobile-coffee-bike/start/ca/pack${rest ? `?${rest}` : ''}`);
      return;
    }
    const v = new URLSearchParams(window.location.search).get('pick');
    setFin(new URLSearchParams(window.location.search).get('fin') === '1');
    if (SERVE.some((x) => x.v === v && !x.ask)) setServe(v);
    track('plan_pack_view', { market, pick: v || 'none' });

    // the visit summary for the OS (see `visit` above)
    const k = sp.get('k') || '';
    const l = sp.get('l') || '';
    const uuid = () => (window.crypto?.randomUUID ? window.crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16)));
    Object.assign(visit, { on: true, id: uuid(), k: /^[A-Za-z0-9]{10,40}$/.test(k) ? k : '', l: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(l) ? l : '', market, seconds: 0, scroll: 0, video: 0, opened: [], clicks: [], pick: '', sent: '' });
    const tick = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      visit.seconds += 1;
      if (visit.seconds % 30 === 0) sendVisit();
    }, 1000);
    const onScroll = () => {
      const h = document.documentElement.scrollHeight;
      if (h > 0) visit.scroll = Math.max(visit.scroll, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / h) * 100)));
    };
    const onClick = (e) => {
      const a = e.target?.closest?.('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const text = (a.getAttribute('aria-label') || a.innerText || '').trim();
      let host = '';
      try { host = new URL(href, window.location.href).hostname.replace(/^www[.]/, ''); } catch {}
      const label = /bookings/.test(href) ? 'Book a call' : /[.]pdf/i.test(href) ? 'Specs PDF' : /ifinance|equinox/i.test(href) ? 'Financing application' : /configurator/.test(href) ? 'Builder' : /instagram[.]com/.test(href) ? `Instagram ${text}` : text || host;
      visitAdd(visit.clicks, label, 24);
      sendVisit();
    };
    const onLeave = () => {
      if (document.visibilityState === 'hidden') sendVisit();
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onClick, true);
    document.addEventListener('visibilitychange', onLeave);
    window.addEventListener('pagehide', sendVisit);
    return () => {
      sendVisit();
      visit.on = false;
      clearInterval(tick);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('visibilitychange', onLeave);
      window.removeEventListener('pagehide', sendVisit);
    };
  }, [market]);
  // the build they looked at last
  useEffect(() => {
    if (visit.on) visit.pick = serve;
  }, [serve]);
  const chosen = SERVE.find((x) => x.v === serve) || SERVE[0];
  const build = useMemo(() => sumBuild(market, { ...START_PICK, serve, base: chosen.base || START_PICK.base, setup: chosen.setup || START_PICK.setup }), [market, serve, chosen]);
  return (
    <QuoteProvider market={market} intent="plan" extra={{}}>
      <div className="min-h-screen bg-zinc-50 text-zinc-950">
        <header className="bg-zinc-950">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
            <img src={LOGO} alt="Coffee Bike World" className="h-8 w-auto" />
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 pb-28 pt-7">
          <p className="text-[13px] font-extrabold uppercase tracking-wider" style={{ color: RED }}>Coffee Bike World</p>
          <h1 className="mt-1 text-[30px] font-extrabold leading-tight" style={{ ...DISPLAY, ...BALANCE }}>Your Coffee Bike Starter Pack</h1>
          <p className="mt-2 text-[15.5px] leading-snug text-zinc-700">Everything in one place. Open what you need, in any order.</p>
          <Pack market={market} build={build} fin={fin} />
        </main>
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/95 px-3 py-2.5 backdrop-blur" style={{ paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom, 0px))' }}>
          <div className="mx-auto grid max-w-2xl grid-cols-[1fr_auto] items-center gap-3">
            <p className="text-[13.5px] font-semibold leading-snug text-zinc-800">Reply to our email, text or WhatsApp message, or</p>
            <button type="button" onClick={() => { track('book_call_click', { where: 'plan_pack_bar', market }); window.dispatchEvent(new Event('pack-call-open')); }} className="inline-flex items-center justify-center rounded-lg px-4 py-3 text-[15px] font-extrabold text-white" style={{ backgroundColor: RED }}>Book a call</button>
          </div>
        </div>
      </div>
    </QuoteProvider>
  );
}
