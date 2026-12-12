'use client';

/**
 * The quote form: four one-tap questions, then contact details. It posts to the Coffee Bike OS (LEAD_API), which
 * stores the answers first and then creates the GoHighLevel contact and Bike Sales opportunity with the same fields as
 * the GoHighLevel "Send Inquiry" form. One state for the whole page, so the hero, the inline section and the pop-up all
 * show the same step. Steps change in the browser with no network call between them.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, Check, FileText, Loader2, MessageCircle, PlayCircle, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { ADS_CONVERSION, BF, BF_DEPOSIT, BF_UNTIL, CALL_API, CALL_URL, DEPOSIT_URL, DETAILS_API, INCLUDED, LEAD_API, MARKETS, OWNERS, PHONE_API, QUOTE_FORM_URL, SPEC_SHEET, whatsappLink } from './content';

// the call-time picker and the walkthrough are needed only once a request is in: they load then, not with the first
// screen (7 Nov 2026 speed work)
const TimePicker = dynamic(() => import('./TimePicker'), { ssr: false, loading: () => <p className="py-3 text-sm text-zinc-500">Loading the free times…</p> });
const Walkthrough = dynamic(() => import('./TimePicker').then((m) => m.Walkthrough), { ssr: false });

export const RED = '#E31E24';
const STEP_KEYS = ['use', 'timeline', 'stage', 'fit', 'contact'];
const STORE = 'cbw_quote_v2';

/** "When do you want to be serving?" in seasons, from today's date: the next three seasons after this one. */
function seasonOptions(now = new Date(), market = 'us') {
  const m = now.getMonth(); // 0 = January
  const y = now.getFullYear();
  // season index: 0 winter (Dec–Feb), 1 spring, 2 summer, 3 fall
  const cur = m === 11 || m <= 1 ? 0 : m <= 4 ? 1 : m <= 7 ? 2 : 3;
  const names = ['Winter', 'Spring', 'Summer', 'Fall'];
  const out = [];
  for (let i = 1; i <= 3; i++) {
    const s = (cur + i) % 4;
    // the winter that starts in December belongs to the year it starts in; the others to the year they happen in
    const monthsAhead = i * 3;
    const when = new Date(y, m + monthsAhead, 1);
    const year = s === 0 && when.getMonth() <= 1 ? when.getFullYear() - 1 : when.getFullYear();
    const label = s === 0 ? `This winter${cur === 3 && i === 1 ? ', indoors' : ''}` : `${names[s]} ${year}`;
    out.push({ v: `s${i}`, t: i === 3 ? `${label} or later` : label });
  }
  // Black Friday 2026: the buyers who want the discount say so here and are called first (the label reaches the CRM)
  const bf = now.getTime() < BF_UNTIL ? [{ v: 'bf', t: `I want the ${BF[market].off} Black Friday discount and to order by Dec 2`, label: `PRIORITY Black Friday: order by Dec 2 (${BF[market].off} off)` }] : [];
  return [...bf, { v: 'asap', t: 'As soon as possible' }, ...out, { v: 'research', t: 'Just researching for now' }];
}

const QUESTIONS = {
  use: {
    title: 'What are you planning to use your Coffee Bike for?',
    options: [
      { v: 'new_business', t: 'Start a mobile coffee business', short: 'Start my own coffee business', d: 'A side business or a full-time one' },
      { v: 'expansion', t: 'Add a mobile bar to my café or roastery', short: 'Add to my café or roastery' },
      { v: 'brand', t: 'Events, catering or brand activations', short: 'Events or brand activations' },
      { v: 'venue', t: 'For my venue: hotel, campus or resort', short: 'For my hotel, campus or venue' },
      { v: 'other', t: 'Something else' },
    ],
  },
  timeline: { title: 'When do you want to be serving?' },
  stage: {
    title: 'Where are you in the process?',
    options: [
      { v: 'invoice', t: 'Ready to order', d: 'Send me an invoice' },
      { v: 'discuss', t: 'Serious about it', d: 'I want to plan the best setup' },
      { v: 'comparing', t: 'Comparing options', d: 'Bike, cart, trailer or truck' },
      { v: 'research', t: 'Early research', d: 'Just starting to look' },
    ],
  },
};

const Ctx = createContext(null);

const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => typeof v === 'string' && v.trim()).map(([k, v]) => [k, v.trim().slice(0, 290)]));

/**
 * The ad click behind this visit: utm_*, Meta's campaign / ad set / ad ids and the Google and Meta click ids. Kept in
 * this browser for 90 days, so someone who clicks an ad today and sends the form next week still counts for that ad;
 * a newer ad click replaces an older one (last click wins). Read on every page view, so the click is saved on arrival.
 */
const ATTR_KEY = 'cbw_attr';
const ATTR_MS = 90 * 86400000;
export function readAttribution() {
  const none = { utm: {}, click: {}, ids: {}, at: 0 };
  try {
    const p = new URLSearchParams(window.location.search);
    const fresh = {
      // placement + siteSource: Meta's {{placement}} and {{site_source_name}} (PROSPECTING 4, 8 Oct 2026)
      utm: clean({ source: p.get('utm_source'), medium: p.get('utm_medium'), campaign: p.get('utm_campaign'), content: p.get('utm_content'), term: p.get('utm_term'), placement: p.get('utm_placement'), siteSource: p.get('utm_site_source') }),
      // oppref: the click reference ChatGPT ads append to the landing page (20 Nov 2026)
      click: clean({ gclid: p.get('gclid'), gbraid: p.get('gbraid'), wbraid: p.get('wbraid'), fbclid: p.get('fbclid'), oppref: p.get('oppref') }),
      ids: clean({ utmId: p.get('utm_id'), fbCampaign: p.get('fb_campaign_id'), fbAdset: p.get('fb_adset_id'), fbAd: p.get('fb_ad_id') }),
    };
    if ([fresh.utm, fresh.click, fresh.ids].some((o) => Object.keys(o).length)) {
      const attr = { ...fresh, at: Date.now() };
      try {
        localStorage.setItem(ATTR_KEY, JSON.stringify(attr));
      } catch {}
      return attr;
    }
    const saved = JSON.parse(localStorage.getItem(ATTR_KEY) || 'null');
    return saved && saved.at > Date.now() - ATTR_MS ? { utm: saved.utm || {}, click: saved.click || {}, ids: saved.ids || {}, at: saved.at } : none;
  } catch {
    return none;
  }
}

const cookie = (name) => {
  try {
    return decodeURIComponent((document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`)) || [])[1] || '');
  } catch {
    return '';
  }
};

/** Meta's browser cookie and click cookie, so the server copy of the event matches the ad click. */
function metaCookies(attr) {
  const fbp = cookie('_fbp');
  const fbc = cookie('_fbc') || (attr.click.fbclid ? `fb.1.${attr.at || Date.now()}.${attr.click.fbclid}` : '');
  return clean({ fbp, fbc });
}

/** One id for the browser and server copies of the form event, so Meta counts the lead once. */
const newEventId = () => {
  try {
    if (crypto?.randomUUID) return `web-${crypto.randomUUID()}`;
  } catch {}
  return `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

const track = (name, params) => {
  try {
    window.gtag?.('event', name, params);
  } catch {}
};

const UUID = /^[0-9a-f-]{36}$/i;
/** Something the lead did after the form, told to the OS once (a CRM note and tag): the call skipped, "scroll down" pressed. */
export function postLeadEvent(leadId, event, where) {
  if (!UUID.test(String(leadId || ''))) return;
  try {
    fetch(`${CALL_API}/lead-event`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ leadId, event, where }), keepalive: true }).catch(() => {});
  } catch {}
}

/**
 * Who gets the one-screen form instead of the step-by-step widget (Adam's suggestion, Vlad's go, 21 Oct 2026): paid
 * Google visitors only. A Google click id in the address bar or saved from an earlier visit (readAttribution, 90 days),
 * or the ads' own utm_source=google with a paid medium. ?form=simple shows it to anyone (to look at it), ?form=steps
 * the step-by-step one. Meta and organic visitors see nothing new. The layout's inline script makes the same call
 * before the page paints, so the hero never swaps forms in front of the visitor.
 */
export function simpleVariant() {
  try {
    // Paid Google visitors get the step-by-step flow again (Vlad, 10 Nov 2026): with the one-screen form 202 clicks made
    // 1 lead, against 8 from 401 in October on the steps. The one-screen form stays reachable with ?form=simple.
    return new URLSearchParams(window.location.search).get('form') === 'simple';
  } catch {
    return false;
  }
}

// ?phonecheck=1 asks the OS for the code step even while its switch is off: to try it on a real phone (6 Oct 2026)
const forcedCheck = () => {
  try {
    return new URLSearchParams(window.location.search).get('phonecheck') === '1';
  } catch {
    return false;
  }
};

/** The code step's two calls to the OS: confirm the code (answers like LEAD_API) or text a new one. */
async function postPhone(payload) {
  const res = await fetch(PHONE_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
  const j = await res.json().catch(() => null);
  if (!res.ok || !j?.ok) {
    const e = new Error(j?.error?.message || `status ${res.status}`);
    e.status = res.status;
    throw e;
  }
  return j;
}

// Any way people type a number (Vlad, 8 Dec 2026: never lose a lead over a missing "1" or "+"): spaces, dots, dashes,
// brackets, "+1", "1", "001" / "011", a trailing extension, full-width digits. Read as digits plus "is it international".
function phoneParts(phone) {
  const t = String(phone || '').normalize('NFKC').trim().replace(/\s*(ext\.?|x)\s*\d+$/i, '');
  let d = t.replace(/\D/g, '');
  let intl = t.startsWith('+');
  if (!intl && d.startsWith('011')) { d = d.slice(3); intl = true; } else if (!intl && d.startsWith('00')) { d = d.slice(2); intl = true; }
  return { d, intl };
}
const NANP = /^[2-9]\d{2}[2-9]\d{6}$/;

function e164(phone) {
  const { d, intl } = phoneParts(phone);
  if (d.length === 10 && !intl) return `+1${d}`;
  if (d.length === 11 && d.startsWith('1')) return `+${d}`;
  if (intl && !d.startsWith('1') && d.length >= 7 && d.length <= 15) return `+${d}`;
  return '';
}

// A number typed as a US or Canadian one (no country code, or +1) must be one: Brandon (20 Oct 2026) typed
// 646 328 42773, it passed as a foreign number, and every text to him failed. The OS refuses the same numbers.
function phoneProblem(phone) {
  const { d, intl } = phoneParts(phone);
  if (d.length < 7) return 'Please enter a mobile number we can reach you on.';
  if (intl && !d.startsWith('1')) return d.length <= 15 ? '' : 'Please check your number: it has too many digits.';
  const ten = d.length === 11 && d.startsWith('1') ? d.slice(1) : d.length === 10 && !intl ? d : null;
  if (ten && NANP.test(ten)) return '';
  return 'Please check your number: US and Canadian mobiles have 10 digits. Outside the US and Canada, start with + and your country code.';
}

// the address typos people make most, and what they meant
const DOMAIN_FIX = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gnail.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'yaho.com': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'outlok.com': 'outlook.com', 'iclod.com': 'icloud.com', 'icloud.co': 'icloud.com' };
function emailFix(email) {
  const [user, domain] = String(email).trim().toLowerCase().split('@');
  return user && domain && DOMAIN_FIX[domain] ? `${user}@${DOMAIN_FIX[domain]}` : '';
}

export function QuoteProvider({ market, intent, extra, children }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({ name: '', email: '', phone: '', location: '', question: '', hp: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | code | done | error
  const [error, setError] = useState('');
  // the code step: { checkId, to, resendAt, body, eventId, form, busy, error, note } while the OS waits for the texted code
  const [check, setCheck] = useState(null);
  const [fails, setFails] = useState(0);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [seasons, setSeasons] = useState(() => seasonOptions(new Date(), market));
  // which form sent (or last tried to send) the request: the step-by-step widget or the full form in the page
  const [lastForm, setLastForm] = useState('steps');
  // opened from a "book a call" button: the same questions, then the calendar (founder, 3 Oct 2026: a booking is a lead too)
  const [wantsCall, setWantsCall] = useState(false);
  // the call booked after the form, shared by every picker on the page (pop-up and page section)
  const [booking, setBooking] = useState(null);
  // 'simple' for paid Google visitors (the one-screen form), 'steps' for everyone else; null until the page knows
  const [variant, setVariant] = useState(null);
  // "Skip the call for now" on the simple form's thank-you: the walkthrough is offered instead
  const [callSkipped, setCallSkipped] = useState(false);
  const heroSimpleRef = useRef(null);
  const started = useRef(0);
  const restored = useRef(false);

  // the page is built ahead of time: work the seasons out from the visitor's own date
  useEffect(() => setSeasons(seasonOptions(new Date(), market)), [market]);

  // remember the ad click on arrival, not only at sending, so a visitor who comes back later still counts for it
  useEffect(() => {
    readAttribution();
    const simple = simpleVariant();
    setVariant(simple ? 'simple' : 'steps');
    // the denominator for each form's conversion rate in GA4 (generate_lead carries the same form_variant)
    track('form_variant_shown', { form_variant: simple ? 'simple' : 'steps', market, intent });
  }, [market, intent]);

  // pick up where the visitor left off (same tab), never across markets
  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem(STORE) || 'null');
      if (s && s.market === market && s.status !== 'done') {
        setAnswers(s.answers || {});
        setContact((c) => ({ ...c, ...(s.contact || {}), hp: '' }));
        setStep(Math.min(s.step || 0, STEP_KEYS.length - 1));
        if (s.wantsCall) setWantsCall(true);
        // the code screen comes back too (11 Oct 2026): Facebook's in-app browser reloads the page when the visitor
        // switches to their texts to read the code, and they landed back on the form ("I keep getting kicked out")
        if (s.status === 'code' && s.check?.checkId && (s.check.expiresAt || 0) > Date.now()) {
          setCheck({ ...s.check, busy: false, error: '', note: '' });
          setStatus('code');
          if (s.open) setOpen(true);
          track('phone_code_restored', { market, intent });
        }
      }
    } catch {}
    restored.current = true;
  }, [market]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!restored.current) return;
    try {
      const { hp, ...keep } = contact;
      // the code step's own fields only (the held request is the same details already kept here)
      const code = status === 'code' && check ? { checkId: check.checkId, to: check.to, resendAt: check.resendAt, expiresAt: check.expiresAt, body: check.body, eventId: check.eventId, form: check.form } : null;
      sessionStorage.setItem(STORE, JSON.stringify({ market, step, answers, contact: keep, status, wantsCall, check: code, open }));
    } catch {}
  }, [market, step, answers, contact, status, wantsCall, check, open]);

  const answer = useCallback(
    (key, v) => {
      if (!started.current) started.current = Date.now();
      setAnswers((a) => ({ ...a, [key]: v }));
      track('quote_step', { step: key, answer: v, market, intent });
      setStep((s) => Math.min(Math.max(s, STEP_KEYS.indexOf(key)) + 1, STEP_KEYS.length - 1));
    },
    [market, intent],
  );

  // the pop-up opens at the first question still unanswered (11 Oct 2026: a visitor who had answered in the full form
  // pressed "Get my price", got question 1 again, answered it all a second time and left)
  const openQuote = useCallback(
    (where, opts) => {
      // never backwards: the hero tiles answer question 1 and open in the same tap, before `answers` here has it
      const first = STEP_KEYS.findIndex((k) => k !== 'contact' && !answers[k]);
      setStep((s) => Math.max(s, first === -1 ? STEP_KEYS.indexOf('contact') : first));
      setOpen(true);
      if (opts?.call) setWantsCall(true);
      track('cta_click', { where, intent, market, next_step: opts?.call ? 'call' : 'quote' });
    },
    [answers, intent, market],
  );

  // the "finish your request" bar (11 Oct 2026): back to the form they were typing in, everything still filled in
  const [typedIn, setTypedIn] = useState(null);
  const fullFormRef = useRef(null);
  const typing = ['name', 'email', 'phone'].some((k) => (contact[k] || '').trim());
  const finishRequest = useCallback(() => {
    track('finish_bar_click', { market, intent, form: typedIn || 'steps' });
    if (typedIn === 'full' && fullFormRef.current) {
      fullFormRef.current.querySelector('[data-contact]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    // the simple form lives in the hero (and the page section): back to whichever is on the page
    const simple = typedIn === 'simple' ? heroSimpleRef.current || fullFormRef.current : null;
    if (simple) {
      simple.querySelector('[data-contact]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    openQuote('finish_bar');
  }, [typedIn, market, intent, openQuote]);

  // the full form starts the "time to answer" clock on its first touch, as the widget does on its first answer
  const begin = useCallback(() => {
    if (!started.current) started.current = Date.now();
  }, []);

  // the lead is in (straight away, or once the texted code came back): Google Ads with enhanced conversions, GA4 and
  // Meta once per lead, then the thank-you
  // phoneCheck: 'none' (no code step), 'confirmed' (the texted code came back) or 'skipped' ("Skip for now" on the
  // simple form, 21 Oct 2026). A skipped lead is unconfirmed: Google gets the conversion at a quarter of the value,
  // Meta gets no event (the OS withholds the server copy too), and GA4 says which on generate_lead.
  const finish = useCallback(
    (j, body, eventId, form, phoneCheck = 'none') => {
      const [first, ...rest] = body.name.split(/\s+/);
      const user = { email: body.email.toLowerCase(), address: { first_name: first, last_name: rest.join(' ') || undefined, country: market === 'ca' ? 'CA' : 'US' } };
      const ph = e164(body.phone);
      if (ph) user.phone_number = ph;
      // live site only: previews and local builds must not count as conversions (the layout sets __cbwLive); and only a
      // NEW lead counts: the OS answers fresh: false for a repeat within a day or a dropped bot (Meta showed 18 for 16, 3 Oct 2026)
      if (window.__cbwLive && j.data?.fresh !== false) try {
        window.gtag?.('set', 'user_data', user);
        window.gtag?.('event', 'conversion', { send_to: ADS_CONVERSION, value: phoneCheck === 'skipped' ? 25 : 100, currency: 'CAD', transaction_id: j.data?.id });
        window.gtag?.('event', 'generate_lead', { form: 'quote_flow', form_variant: form, market, intent, use: answers.use, timeline: answers.timeline, stage: answers.stage, fit: answers.fit, next_step: wantsCall ? 'call' : 'quote', phone_check: phoneCheck });
        // the event every Coffee Bike Sales ad set optimises for; the OS sends the server copy with the same id
        // plan page: "not sure yet" how they would pay = no Meta event (Vlad, 10 Dec 2026); the OS withholds its copy too
        if (phoneCheck !== 'skipped' && !(intent === 'plan' && /how they would pay: Not sure/i.test(body.build || '')) && !(/^biz-/.test(intent || '') && /Runs a business: No\b/i.test(body.build || ''))) window.fbq?.('track', 'SubmitApplication', { content_name: 'Coffee Bike quote', content_category: market, form_variant: form, next_step: wantsCall ? 'call' : 'quote' }, { eventID: eventId });
        // ChatGPT ads (21 Nov 2026): OpenAI's pixel exists only for a ChatGPT ad visitor (layout.tsx); the event is the
        // Ads Manager conversion "Coffee Bike lead" (lead_created), fired like the others once the texted code is back
        window.oaiq?.('measure', 'lead_created', { type: 'customer_action' }, { event_id: eventId });
      } catch {}
      setResult({ first, last: rest.join(' '), email: body.email, phone: body.phone, id: j.data?.id });
      setStatus('done');
    },
    [answers, intent, market, wantsCall],
  );

  // form: 'steps' (the widget in the hero and the pop-up) or 'full' (every question on screen), so the two can be
  // compared in the CRM, the lead email and GA4 (founder, 2 Oct 2026)
  const submit = useCallback(async (form = 'steps') => {
    setLastForm(form);
    setStatus('sending');
    setError('');
    const attr = readAttribution();
    const season = seasons.find((o) => o.v === answers.timeline);
    const eventId = newEventId();
    const body = {
      name: contact.name.trim(),
      email: contact.email.trim(),
      phone: e164(contact.phone) || contact.phone.trim(),
      location: contact.location.trim(),
      market,
      use: answers.use,
      timeline: answers.timeline,
      timelineLabel: season?.label ?? season?.t,
      stage: answers.stage,
      fit: answers.fit,
      question: contact.question.trim() || undefined,
      // the line under the button: sending = agreeing to hear from us, unsubscribe anytime (founder, 1 Oct 2026)
      consent: true,
      intent,
      form,
      // what the page knows besides the answers, e.g. the Buy page's configured build
      ...(extra || {}),
      page: window.location.href.slice(0, 600),
      referrer: document.referrer ? document.referrer.slice(0, 600) : undefined,
      utm: attr.utm,
      click: { ...attr.click, ...metaCookies(attr) },
      ids: Object.keys(attr.ids).length ? attr.ids : undefined,
      eventId,
      wantsCall: wantsCall || undefined,
      hp: contact.hp || undefined,
      ms: started.current ? Date.now() - started.current : undefined,
      // this page can show the code step; the OS decides who gets it (6 Oct 2026)
      phoneCheck: true,
      forcePhoneCheck: forcedCheck() || undefined,
    };
    try {
      const res = await fetch(LEAD_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j?.ok) {
        const e = new Error(j?.error?.message || `status ${res.status}`);
        e.status = res.status;
        throw e;
      }
      // a checked visitor: the OS texted a code and holds the request until it comes back; nothing counts before that
      if (j.data?.needsCode) {
        setCheck({ checkId: j.data.checkId, to: j.data.to, resendAt: Date.now() + (j.data.resendInSec || 30) * 1000, expiresAt: Date.now() + (j.data.expiresInSec || 600) * 1000, body, eventId, form, busy: false, error: '', note: '' });
        setStatus('code');
        track('phone_code_shown', { market, intent, form_variant: form });
        return;
      }
      finish(j, body, eventId, form);
    } catch (e) {
      setFails((n) => n + 1);
      setStatus('error');
      // the OS's own words when it is about the texted code (a number sent too many codes); otherwise the usual line
      setError(e?.status === 429 ? (/code/i.test(String(e.message)) ? e.message : 'We already have a few requests from this connection. Please message us on WhatsApp instead, or try again in an hour.') : e?.status === 400 ? `Please check your details: ${String(e.message).replace(/^[a-z]+: /i, '')}` : 'That did not go through. Please try again.');
      track('quote_error', { status: e?.status || 0, market, intent, form_variant: form });
    }
  }, [answers, contact, extra, finish, intent, market, seasons, wantsCall]);

  // the code step: the request goes through once the code texted to their number comes back
  const confirmCode = useCallback(
    async (code) => {
      if (!check || check.busy) return;
      setCheck((c) => c && { ...c, busy: true, error: '', note: '' });
      try {
        const j = await postPhone({ action: 'confirm', checkId: check.checkId, code });
        track('phone_code_confirmed', { market, intent, form_variant: check.form });
        setCheck(null);
        finish(j, check.body, check.eventId, check.form, 'confirmed');
      } catch (e) {
        setCheck((c) => c && { ...c, busy: false, error: e?.status && e.status < 500 ? e.message : 'That did not go through. Please try again.', errAt: Date.now() });
        track('phone_code_error', { status: e?.status || 0, market, intent });
      }
    },
    [check, finish, intent, market],
  );

  const resendCode = useCallback(async () => {
    if (!check || check.busy) return;
    setCheck((c) => c && { ...c, busy: true, error: '', note: '' });
    try {
      const j = await postPhone({ action: 'resend', checkId: check.checkId });
      setCheck((c) => c && { ...c, to: j.data.to, resendAt: Date.now() + (j.data.resendInSec || 30) * 1000, expiresAt: Date.now() + (j.data.expiresInSec || 600) * 1000, busy: false, error: '', note: 'We texted you a new code.' });
      track('phone_code_resent', { market, intent });
    } catch (e) {
      setCheck((c) => c && { ...c, busy: false, error: e?.status && e.status < 500 ? e.message : 'That did not go through. Please try again.' });
    }
  }, [check, intent, market]);

  // "Wrong number?": back to their details, everything still filled in; sending again texts the corrected number
  const changeNumber = useCallback(() => {
    setCheck(null);
    setStatus('idle');
    track('phone_code_change_number', { market, intent });
  }, [intent, market]);

  // "Skip for now" on the code step: its button went on 1 Nov 2026 (Vlad: the same check as Meta for everyone; a form
  // whose code never comes back still reaches the CRM after 30 minutes, flagged for Kristel). A page still open with
  // the old bundle can call this: the request goes through unconfirmed. The OS
  // marks it skipped and flags it for Kristel; Google gets a quarter-value conversion, Meta nothing.
  const skipCode = useCallback(async () => {
    if (!check || check.busy) return;
    setCheck((c) => c && { ...c, busy: true, error: '', note: '' });
    try {
      const j = await postPhone({ action: 'skip', checkId: check.checkId });
      track('phone_code_skipped', { market, intent, form_variant: check.form });
      setCheck(null);
      finish(j, check.body, check.eventId, check.form, 'skipped');
    } catch (e) {
      setCheck((c) => c && { ...c, busy: false, error: e?.status && e.status < 500 ? e.message : 'That did not go through. Please try again.' });
    }
  }, [check, finish, intent, market]);

  // "Skip the call for now" under the time picker (the simple form's thank-you): the walkthrough is offered instead
  const skipCall = useCallback(() => {
    setCallSkipped(true);
    track('call_skipped', { market, intent, form_variant: lastForm });
    postLeadEvent(result?.id, 'call_skipped', 'thanks');
  }, [market, intent, lastForm, result]);

  // "Scroll down and learn more": the pop-up closes (if open) and the page moves to the comparison
  const learnMore = useCallback(
    (where) => {
      track('scroll_more_click', { market, intent, where });
      postLeadEvent(result?.id, 'scroll_more', where);
      setOpen(false);
      // the comparison is off the Google page (variant A, 1 Nov 2026): "what you get" is the next thing down there
      setTimeout(() => {
        const c = document.getElementById('compare');
        (c && c.offsetParent !== null ? c : document.getElementById('build'))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    },
    [market, intent, result],
  );

  const value = useMemo(
    () => ({ market, intent, step, setStep, answers, setAnswers, answer, contact, setContact, status, error, fails, submit, open, setOpen, openQuote, result, setResult, seasons, lastForm, begin, wantsCall, setWantsCall, booking, setBooking, check, confirmCode, resendCode, changeNumber, skipCode, typedIn, setTypedIn, fullFormRef, typing, finishRequest, variant, callSkipped, setCallSkipped, skipCall, learnMore, heroSimpleRef }),
    [market, intent, step, answers, answer, contact, status, error, fails, submit, open, openQuote, result, seasons, lastForm, begin, wantsCall, booking, check, confirmCode, resendCode, changeNumber, skipCode, typedIn, typing, finishRequest, variant, callSkipped, skipCall, learnMore],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useQuote = () => useContext(Ctx);

function Tiles({ name, options, value, onPick, cols = 1 }) {
  return (
    <div className={`grid gap-2.5 ${cols === 2 ? 'sm:grid-cols-2' : ''}`} role="radiogroup" aria-label={name}>
      {options.map((o) => {
        const on = value === o.v;
        return (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(o.v)}
            className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-red-200 ${on ? 'border-[#E31E24] bg-red-50' : 'border-zinc-200 bg-white hover:border-zinc-400'}`}
          >
            <span>
              <span className="block text-[16px] font-bold leading-snug text-zinc-950">{o.t}</span>
              {o.d ? <span className="mt-0.5 block text-sm text-zinc-600">{o.d}</span> : null}
            </span>
            <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 ${on ? 'border-[#E31E24] bg-[#E31E24] text-white' : 'border-zinc-300'}`}>{on ? <Check className="h-4 w-4" strokeWidth={3} /> : null}</span>
          </button>
        );
      })}
    </div>
  );
}

function Field({ label, hint, error, children, ...rest }) {
  return (
    <label className="block" {...rest}>
      <span className="text-sm font-bold text-zinc-900">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error ? <span className="mt-1 block text-sm font-semibold text-red-700">{error}</span> : hint ? <span className="mt-1 block text-xs text-zinc-500">{hint}</span> : null}
    </label>
  );
}

const input = 'w-full rounded-lg border-2 border-zinc-200 bg-white px-3.5 py-3 text-[16px] text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none';

export function QuoteFlow({ where = 'inline' }) {
  const q = useQuote();
  const M = MARKETS[q.market];
  const [blurred, setBlurred] = useState({});
  const [tried, setTried] = useState(false);
  const headRef = useRef(null);
  const key = STEP_KEYS[q.step];

  useEffect(() => {
    if (where !== 'hero') headRef.current?.focus({ preventScroll: true });
  }, [q.step, where]);

  // paid Google visitors: the one-screen form, its code step and its own thank-you, in the pop-up too
  if (q.variant === 'simple') return <SimpleFlow where={where} />;
  if (q.status === 'done') return <Thanks />;
  if (q.status === 'code') return <PhoneCode where={where} />;

  const errs = {
    name: q.contact.name.trim().length < 2 ? 'Please enter your name.' : '',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q.contact.email.trim()) ? '' : 'Please enter a valid email.',
    phone: phoneProblem(q.contact.phone),
    location: q.contact.location.trim().length < 2 ? 'Tell us the city where you want to run it.' : '',
  };
  const show = (k) => (tried || blurred[k]) && errs[k];
  const contactOk = !errs.name && !errs.email && !errs.phone && !errs.location;
  const set = (k) => (e) => {
    q.setTypedIn('steps');
    q.setContact((c) => ({ ...c, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  };
  const blur = (k) => () => setBlurred((b) => ({ ...b, [k]: true }));
  const suggestion = emailFix(q.contact.email);
  const title = key === 'fit' ? M.fitQuestion : key === 'contact' ? (q.wantsCall ? 'Who should we expect on the call?' : 'Where should we send your custom build options and prices, the full specs PDF and the financing link?') : QUESTIONS[key].title;

  return (
    <div className="text-left">
      <div className="flex items-center justify-between gap-3">
        {q.step > 0 ? (
          <button type="button" onClick={() => q.setStep(q.step - 1)} className="-ml-2 inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm font-semibold text-zinc-600 hover:text-zinc-950">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        ) : (
          <span className="text-sm font-semibold text-zinc-600">{q.wantsCall ? 'Four quick questions, then pick your time' : 'About 1 minute'}</span>
        )}
        <span className="text-sm font-semibold text-zinc-600" aria-live="polite">
          Step {q.step + 1} of {STEP_KEYS.length}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200" aria-hidden>
        <div className="h-full rounded-full transition-all duration-300" style={{ width: `${((q.step + 1) / STEP_KEYS.length) * 100}%`, backgroundColor: RED }} />
      </div>

      <h3 ref={headRef} tabIndex={-1} className="mt-5 text-[22px] font-extrabold leading-tight text-zinc-950 focus:outline-none" style={{ fontFamily: 'var(--font-display), Inter, system-ui, sans-serif', textWrap: 'balance' }}>
        {title}
      </h3>
      {key === 'contact' && !q.wantsCall ? (
        <p className="mt-2 text-[14px] leading-snug text-zinc-700">Email, SMS and WhatsApp messages are sent right away, and our team member will be in touch within 1 business day or sooner. You choose your build in the builder; your price follows from the options you pick.</p>
      ) : null}

      <div className="mt-4">
        {key === 'use' || key === 'stage' ? <Tiles name={title} options={QUESTIONS[key].options} value={q.answers[key]} onPick={(v) => q.answer(key, v)} /> : null}
        {key === 'timeline' ? <Tiles name={title} options={q.seasons} value={q.answers.timeline} onPick={(v) => q.answer('timeline', v)} /> : null}

        {key === 'fit' ? (
          <div className="grid gap-4">
            <p className="rounded-xl bg-zinc-100 p-4 text-[15px] leading-relaxed text-zinc-800">{M.fitLine}</p>
            <Tiles name={title} options={M.fit} value={q.answers.fit} onPick={(v) => q.answer('fit', v)} />
          </div>
        ) : null}

        {key === 'contact' ? (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (contactOk && q.status !== 'sending') q.submit();
            }}
            className="grid gap-4"
          >
            <Field label="Full name" error={show('name')}>
              <input className={input} value={q.contact.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name" placeholder="First and last name" />
            </Field>
            <Field label="Email" error={show('email')}>
              <input className={input} type="email" inputMode="email" value={q.contact.email} onChange={set('email')} onBlur={blur('email')} autoComplete="email" placeholder="you@example.com" />
              {suggestion ? (
                <button type="button" onClick={() => q.setContact((c) => ({ ...c, email: suggestion }))} className="mt-1 text-sm font-semibold text-zinc-700 underline underline-offset-2">
                  Did you mean {suggestion}?
                </button>
              ) : null}
            </Field>
            <Field label="Mobile number" hint="So we can text or call you back fast." error={show('phone')}>
              <input className={input} type="tel" inputMode="tel" value={q.contact.phone} onChange={set('phone')} onBlur={blur('phone')} autoComplete="tel" placeholder={M.phonePlaceholder} />
            </Field>
            <Field label="City and province or state" hint="For your delivery cost." error={show('location')}>
              <input className={input} value={q.contact.location} onChange={set('location')} onBlur={blur('location')} autoComplete="address-level2" placeholder={M.cityPlaceholder} />
            </Field>
            {/* open, not folded away: people missed it, and what they write tells us the most (founder, 2 Oct 2026) */}
            <Field label="Questions or comments (optional)">
              <textarea className={`${input} min-h-[90px]`} value={q.contact.question} onChange={set('question')} maxLength={2000} placeholder="Your plans, where you'd serve, anything you want answered in our reply" />
            </Field>
            {/* people never see this field; bots fill it */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Leave this empty
                <input name="cbw_check" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" value={q.contact.hp} onChange={set('hp')} />
              </label>
            </div>
            {q.status === 'error' && q.lastForm === 'steps' ? <SendError /> : null}
            <p className="bf-offer rounded-lg bg-red-50 px-3 py-2 text-[14px] font-bold leading-snug text-zinc-900">{BF[q.market].line} <span className="font-semibold text-zinc-700">{BF[q.market].terms} {BF_DEPOSIT}</span></p>
            <SendButton />
            <Reassurance />
            <Consent />
          </form>
        ) : null}
      </div>
    </div>
  );
}

function SendError() {
  const q = useQuote();
  return (
    <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">
      {q.error}
      {q.fails >= 2 ? (
        <span className="mt-2 block font-normal text-red-900">
          You can also <a className="font-bold underline" href={whatsappLink(q.market)} target="_blank" rel="noopener">message us on WhatsApp</a>, email <a className="font-bold underline" href={`mailto:coffeebike@vladvik.com?subject=${encodeURIComponent('Coffee Bike price')}`}>coffeebike@vladvik.com</a>, or use <a className="font-bold underline" href={QUOTE_FORM_URL} target="_blank" rel="noopener">our backup form</a>.
        </span>
      ) : null}
    </div>
  );
}

/**
 * After the form, for a visitor the OS checks by text (6 Oct 2026): the 4-digit code it sent, then the request goes
 * through. Phones offer the code from the message themselves (autocomplete one-time-code; Android Chrome reads it).
 */
function PhoneCode({ where }) {
  const q = useQuote();
  const c = q.check || {};
  const [code, setCode] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const ref = useRef(null);

  useEffect(() => {
    // every copy on the page stays quiet while the pop-up is open: the code box in the pop-up gets the keyboard, and the
    // page behind it never scrolls to its own copy (Vlad, 2 Nov 2026: the header form "jumps me to the middle page form")
    if (q.open && where !== 'modal') return;
    ref.current?.focus({ preventScroll: where !== 'full' });
    // the page section's copy, and the simple form's (a long form just left the screen): bring the code box into view
    if (where === 'full' || c.form === 'simple') ref.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
  }, [where]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  // a wrong or expired code (each time, even the same message twice): an empty box to type the next one
  useEffect(() => {
    if (c.errAt) {
      setCode('');
      ref.current?.focus({ preventScroll: true });
    }
  }, [c.errAt]);
  // Android Chrome reads the code from the text by itself (the text ends with "@coffeebike.ca #1234")
  useEffect(() => {
    if (!c.checkId || typeof window === 'undefined' || !('OTPCredential' in window)) return undefined;
    const ac = new AbortController();
    navigator.credentials
      .get({ otp: { transport: ['sms'] }, signal: ac.signal })
      .then((otp) => {
        if (otp?.code) {
          setCode(otp.code);
          q.confirmCode(otp.code);
        }
      })
      .catch(() => {});
    return () => ac.abort();
  }, [c.checkId]); // eslint-disable-line react-hooks/exhaustive-deps

  const wait = Math.max(0, Math.ceil(((c.resendAt || 0) - now) / 1000));
  const go = (v) => {
    if (v.length === 4 && !c.busy) q.confirmCode(v);
  };
  return (
    <div className="grid gap-4">
      <div>
        <p className="text-xl font-extrabold text-zinc-950">Check your texts</p>
        <p className="mt-1 text-[15px] leading-relaxed text-zinc-700">
          We just texted a 4-digit code to <span className="font-bold text-zinc-950">{c.to}</span>. Type it here and your request goes through.
        </p>
        {/* the founder, 11 Oct 2026: a visitor gave up after leaving the page to read the code */}
        <p className="mt-2 rounded-lg bg-zinc-100 p-3 text-[15px] font-semibold leading-relaxed text-zinc-800">
          Keep this page open while you check your messages. The code usually arrives within a minute.
        </p>
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          go(code);
        }}
        className="grid gap-3"
      >
        <input
          ref={ref}
          className={`${input} text-center text-2xl font-extrabold tracking-[0.5em]`}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={4}
          aria-label="The 4-digit code"
          placeholder="····"
          value={code}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, '').slice(0, 4);
            setCode(v);
            go(v);
          }}
        />
        {c.error ? (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">{c.error}</p>
        ) : c.note ? (
          <p role="status" className="text-sm font-semibold text-emerald-800">{c.note}</p>
        ) : null}
        <button type="submit" disabled={c.busy || code.length !== 4} className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 text-lg font-extrabold text-white shadow-sm transition hover:brightness-110 disabled:opacity-70" style={{ backgroundColor: RED }}>
          {c.busy ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
          {c.busy ? 'Checking…' : 'Confirm and send'}
        </button>
      </form>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <button type="button" onClick={q.resendCode} disabled={wait > 0 || c.busy} className="font-bold text-zinc-800 underline underline-offset-2 disabled:text-zinc-400 disabled:no-underline">
          {wait > 0 ? `Text me a new code (${wait}s)` : 'Text me a new code'}
        </button>
        <button type="button" onClick={q.changeNumber} className="font-bold text-zinc-800 underline underline-offset-2">
          Wrong number? Change it
        </button>
      </div>
      <p className="text-xs text-zinc-500">We check the number so our reply reaches you. Message and data rates may apply.</p>
    </div>
  );
}

function SendButton({ label = 'Get in touch' }) {
  const q = useQuote();
  return (
    <button type="submit" disabled={q.status === 'sending'} className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 text-lg font-extrabold text-white shadow-sm transition hover:brightness-110 disabled:opacity-70" style={{ backgroundColor: RED }}>
      {q.status === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
      {q.status === 'sending' ? 'Sending…' : q.wantsCall ? 'Continue to the calendar' : label}
    </button>
  );
}

/**
 * Under the send button, the three worries people scrolled away to check in the FAQs before sending (Clarity, 11 Oct
 * 2026): one quiet line, only what the page already says. Never permits.
 */
function Reassurance() {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold text-zinc-600" aria-label="Good to know">
      {['Fully equipped, ready to serve', 'Delivered to your door, insured', 'Yours outright, not a franchise'].map((t) => (
        <li key={t} className="inline-flex items-center gap-1">
          <Check className="h-3.5 w-3.5 flex-none" strokeWidth={3} style={{ color: RED }} aria-hidden /> {t}
        </li>
      ))}
    </ul>
  );
}

/**
 * A slim bar once someone has started typing their details and left the form (to read the FAQs, Clarity 11 Oct 2026):
 * one tap back to the form, everything still filled in. Hidden while the form is open or its contact fields are on
 * screen, and once the request is in.
 */
export function FinishBar({ onFinish, hidden = false }) {
  const q = useQuote();
  const [contactOnScreen, setContactOnScreen] = useState(false);
  const shown = useRef(false);
  const active = !hidden && q.typing && !q.open && (q.status === 'idle' || q.status === 'error');
  useEffect(() => {
    // the page section's contact fields, and the whole simple form in the hero (21 Oct 2026: the bar must not pop up
    // under someone still filling that form in)
    const els = [q.fullFormRef.current?.querySelector('[data-contact]'), q.heroSimpleRef.current].filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') return undefined;
    const seen = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target, e.isIntersecting));
        setContactOnScreen([...seen.values()].some(Boolean));
      },
      { threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.fullFormRef.current, q.heroSimpleRef.current]);
  const visible = active && !contactOnScreen;
  useEffect(() => {
    if (visible && !shown.current) {
      shown.current = true;
      track('finish_bar_shown', { market: q.market, intent: q.intent, form: q.typedIn || 'steps' });
    }
  }, [visible, q.market, q.intent, q.typedIn]);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[440px] sm:-translate-x-1/2 ${visible ? 'translate-y-0' : 'translate-y-[150%]'}`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      aria-hidden={!visible}
    >
      <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] sm:rounded-2xl sm:border">
        <div className="min-w-0 leading-tight">
          <div className="text-xs text-zinc-500">Your details are saved</div>
          <div className="truncate font-extrabold text-zinc-950">Your request isn’t sent yet</div>
        </div>
        <button type="button" tabIndex={visible ? 0 : -1} onClick={onFinish ?? q.finishRequest} className="flex-none rounded-xl px-4 py-3 font-extrabold text-white shadow-sm hover:brightness-110" style={{ backgroundColor: RED }}>
          Finish my request
        </button>
      </div>
    </div>
  );
}

function Consent() {
  return (
    <p className="text-center text-xs leading-relaxed text-zinc-500">
      By sending, you agree Coffee Bike World (Vladvik Holding Inc.) may email, call, text or WhatsApp you about your quote: transactional and promotional messages such as confirmations, follow-ups, call invitations and reminders, plus owner stories and offers by email. Unsubscribe anytime. Msg &amp; data rates may apply; message frequency varies. Reply STOP to opt out of texts, HELP for help. We never share your number for anyone else&apos;s marketing.{" "}
      <a href="https://coffeebike.ca/terms/" className="underline">Terms</a> · <a href="https://coffeebike.ca/privacy-policy/" className="underline">Privacy</a>
    </p>
  );
}

/** One numbered question of the full form. Top level on purpose: a component made inside the form would be a new
 * component on every keystroke and the field being typed in would lose focus. */
function Question({ n, title, error, innerRef, flash, children, ...rest }) {
  return (
    <fieldset ref={innerRef} className={`scroll-mt-28 rounded-xl transition-shadow duration-500 ${flash ? 'shadow-[0_0_0_4px_#E31E24] bg-red-50/60' : ''}`} {...rest}>
      <legend className="flex items-baseline gap-2 text-[18px] font-extrabold leading-snug text-zinc-950" style={{ fontFamily: 'var(--font-display), Inter, system-ui, sans-serif' }}>
        <span className="text-sm font-bold" style={{ color: RED }}>{n}.</span> {title}
      </legend>
      <div className="mt-3">{children}</div>
      {error ? <p role="alert" className="mt-2 text-[15px] font-bold text-red-700">{error}</p> : null}
    </fieldset>
  );
}

/**
 * The same questions as the step-by-step widget, every one on screen at once, sent to the same endpoint as form
 * "full" (founder, 2 Oct 2026: "all the same questions and exact same webhook ... but now fully visible"). The answers
 * are shared with the widget, so whatever a visitor already picked in one shows in the other; the tracking (Google Ads
 * conversion, GA4 generate_lead, Meta SubmitApplication + the OS server copy) is the same call as the widget's.
 */
export function QuoteFullForm() {
  const q = useQuote();
  const M = MARKETS[q.market];
  const [tried, setTried] = useState(false);
  const [blurred, setBlurred] = useState({});
  // the question the visitor still has to answer, lit up for a moment after "Get my price" (11 Oct 2026: two people
  // pressed it with an answer missing, saw nothing happen and left)
  const [flash, setFlash] = useState(null);
  const flashTimer = useRef(null);
  useEffect(() => () => clearTimeout(flashTimer.current), []);
  const startedRef = useRef(false);
  const refs = { use: useRef(null), timeline: useRef(null), stage: useRef(null), fit: useRef(null), contact: useRef(null) };

  // paid Google visitors: the same one-screen form here as in the hero (one form, one set of answers)
  if (q.variant === 'simple') return <SimpleFlow where="full" innerRef={q.fullFormRef} />;
  if (q.status === 'done') return <Thanks />;
  if (q.status === 'code') return <PhoneCode where="full" />;

  const touch = (what) => {
    q.begin();
    if (startedRef.current) return;
    startedRef.current = true;
    track('full_form_start', { first: what, market: q.market, intent: q.intent });
  };
  const pick = (key, v) => {
    touch(key);
    q.setAnswers((a) => ({ ...a, [key]: v }));
  };
  const missing = ['use', 'timeline', 'stage', 'fit'].filter((k) => !q.answers[k]);
  const errs = {
    name: q.contact.name.trim().length < 2 ? 'Please enter your name.' : '',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q.contact.email.trim()) ? '' : 'Please enter a valid email.',
    phone: phoneProblem(q.contact.phone),
    location: q.contact.location.trim().length < 2 ? 'Tell us the city where you want to run it.' : '',
  };
  const show = (k) => (tried || blurred[k]) && errs[k];
  const contactOk = !errs.name && !errs.email && !errs.phone && !errs.location;
  const set = (k) => (e) => {
    touch(k);
    q.setTypedIn('full');
    q.setContact((c) => ({ ...c, [k]: e.target.value }));
  };
  const blur = (k) => () => setBlurred((b) => ({ ...b, [k]: true }));
  const suggestion = emailFix(q.contact.email);
  const pickError = (k) => (tried && !q.answers[k] ? 'Please pick one of these to continue.' : '');

  const onSubmit = (e) => {
    e.preventDefault();
    setTried(true);
    if (q.status === 'sending') return;
    if (missing.length || !contactOk) {
      const first = missing[0] ?? 'contact';
      const box = refs[first].current;
      // the missing question comes into view under the header and lights up; a missing detail gets the keyboard
      box?.scrollIntoView({ behavior: 'smooth', block: first === 'contact' ? 'center' : 'start' });
      setFlash(first);
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(null), 2500);
      if (first === 'contact') {
        const bad = ['name', 'phone', 'email', 'location'].find((k) => errs[k]);
        setBlurred((b) => ({ ...b, [bad]: true }));
        setTimeout(() => box?.querySelector(`[data-field="${bad}"] input`)?.focus({ preventScroll: true }), 400);
      }
      track('full_form_incomplete', { missing: missing.join(',') || 'contact', market: q.market, intent: q.intent });
      return;
    }
    q.submit('full');
  };

  return (
    <form ref={q.fullFormRef} noValidate onSubmit={onSubmit} className="grid gap-7 text-left" aria-label="Get your Coffee Bike price">
      <Question n={1} innerRef={refs.use} flash={flash === 'use'} title={QUESTIONS.use.title} error={pickError('use')}>
        <Tiles name={QUESTIONS.use.title} options={QUESTIONS.use.options} value={q.answers.use} onPick={(v) => pick('use', v)} cols={2} />
      </Question>
      <Question n={2} innerRef={refs.timeline} flash={flash === 'timeline'} title={QUESTIONS.timeline.title} error={pickError('timeline')}>
        <Tiles name={QUESTIONS.timeline.title} options={q.seasons} value={q.answers.timeline} onPick={(v) => pick('timeline', v)} cols={2} />
      </Question>
      <Question n={3} innerRef={refs.stage} flash={flash === 'stage'} title={QUESTIONS.stage.title} error={pickError('stage')}>
        <Tiles name={QUESTIONS.stage.title} options={QUESTIONS.stage.options} value={q.answers.stage} onPick={(v) => pick('stage', v)} cols={2} />
      </Question>
      <Question n={4} innerRef={refs.fit} flash={flash === 'fit'} title={M.fitQuestion} error={pickError('fit')}>
        <p className="mb-3 rounded-xl bg-zinc-100 p-4 text-[15px] leading-relaxed text-zinc-800">{M.fitLine}</p>
        <Tiles name={M.fitQuestion} options={M.fit} value={q.answers.fit} onPick={(v) => pick('fit', v)} />
      </Question>
      <Question n={5} innerRef={refs.contact} flash={flash === 'contact'} title="Where should we send your custom build options and prices, the full specs PDF and the financing link?" data-contact="">
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" error={show('name')} data-field="name">
              <input className={input} value={q.contact.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name" placeholder="First and last name" />
            </Field>
            <Field label="Mobile number" hint="So we can text or call you back fast." error={show('phone')} data-field="phone">
              <input className={input} type="tel" inputMode="tel" value={q.contact.phone} onChange={set('phone')} onBlur={blur('phone')} autoComplete="tel" placeholder={M.phonePlaceholder} />
            </Field>
          </div>
          <Field label="Email" error={show('email')} data-field="email">
            <input className={input} type="email" inputMode="email" value={q.contact.email} onChange={set('email')} onBlur={blur('email')} autoComplete="email" placeholder="you@example.com" />
            {suggestion ? (
              <button type="button" onClick={() => q.setContact((c) => ({ ...c, email: suggestion }))} className="mt-1 text-sm font-semibold text-zinc-700 underline underline-offset-2">
                Did you mean {suggestion}?
              </button>
            ) : null}
          </Field>
          <Field label="City and province or state" hint="For your delivery cost." error={show('location')} data-field="location">
            <input className={input} value={q.contact.location} onChange={set('location')} onBlur={blur('location')} autoComplete="address-level2" placeholder={M.cityPlaceholder} />
          </Field>
          <Field label="Questions or comments (optional)">
            <textarea className={`${input} min-h-[90px]`} value={q.contact.question} onChange={set('question')} maxLength={2000} placeholder="Your plans, where you'd serve, anything you want answered in our reply" />
          </Field>
          {/* people never see this field; bots fill it */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Leave this empty
              <input name="cbw_check" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" value={q.contact.hp} onChange={(e) => q.setContact((c) => ({ ...c, hp: e.target.value }))} />
            </label>
          </div>
        </div>
      </Question>
      {tried && (missing.length || !contactOk) ? <p role="alert" className="text-sm font-semibold text-red-700">A few answers are missing above. Please complete them and send again.</p> : null}
      {q.status === 'error' && q.lastForm === 'full' ? <SendError /> : null}
      <div className="grid gap-3">
        <SendButton />
        <Reassurance />
        <Consent />
      </div>
    </form>
  );
}

/** After sending: the typical build for their market, the next step that fits where they are, and a call to book. */
/**
 * "Your Starter Pack is ready" on the thank-you (Vlad, 8 Dec 2026: the pack is the one place with everything). On the
 * /start pages only: the Buy page and the US page keep their thank-you as it is until their next change (15 Dec).
 */
const packHere = (q) => q.intent !== 'buy-page';
function PackReady({ q }) {
  // `l` names the lead, so the pack page can book a call on it and its visit lands on the right contact
  const id = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(q.result?.id || '')) ? q.result.id : '';
  const qs = [q.answers?.fit === 'finance' ? 'fin=1' : '', id ? `l=${id}` : ''].filter(Boolean).join('&');
  const href = `/buy-a-mobile-coffee-bike/start/${q.market === 'ca' ? 'ca/' : ''}pack${qs ? `?${qs}` : ''}`;
  return (
    <div className="mt-4 rounded-xl border-2 border-zinc-900 p-4">
      <p className="font-extrabold text-zinc-950">Your Starter Pack is ready</p>
      <p className="mt-1 text-sm text-zinc-700">Builds and prices, what is included, financing and owner stories, in one place. The same link is in your email.</p>
      <a href={href} target="_blank" rel="noopener" onClick={() => track('cta_click', { where: 'thanks_pack', market: q.market, intent: q.intent })} className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-center font-extrabold text-white" style={{ backgroundColor: RED }}>
        Open my Starter Pack <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  );
}

function Thanks() {
  const q = useQuote();
  const M = MARKETS[q.market];
  const r = q.result || {};
  const stage = q.answers.stage;
  const booking = useMemo(() => {
    const p = new URLSearchParams();
    if (r.first) p.set('first_name', r.first);
    if (r.last) p.set('last_name', r.last);
    if (r.email) p.set('email', r.email);
    if (r.phone) p.set('phone', r.phone);
    return `${CALL_URL}?${p.toString()}`;
  }, [r.first, r.last, r.email, r.phone]);
  // whoever chose to explore financing gets the lender's application first, now that the lead is in (founder, 1 Oct 2026; US with Equinox since 31 Oct 2026)
  const next =
    q.answers.fit === 'finance'
      ? { t: 'Explore financing', d: `${M.lender.name}, on approved credit. Applying is optional; our specialist can go through it with you on the call.`, href: M.lender.href, cta: `Continue to ${M.lender.name}`, where: 'thanks_financing' }
      : stage === 'invoice'
      ? { t: 'Want your spot now?', d: 'A fully refundable $250 deposit reserves a production spot and is applied in full to your order.', href: DEPOSIT_URL, cta: 'Reserve my spot', where: 'thanks_deposit' }
      : stage === 'research'
          ? { t: 'Starting your research?', d: 'The health inquiry package tells you what your city will ask for.', href: SPEC_SHEET, cta: 'Get the permit package (PDF)', where: 'thanks_permits' }
          : null;
  return (
    <div className="text-left" role="status">
      <div className="flex h-12 w-12 items-center justify-center rounded-full text-white" style={{ backgroundColor: RED }}>
        <Check className="h-7 w-7" strokeWidth={3} />
      </div>
      <h3 className="mt-4 text-2xl font-extrabold leading-tight text-zinc-950" style={{ fontFamily: 'var(--font-display), Inter, system-ui, sans-serif' }}>
        Thank you{r.first ? `, ${r.first}` : ''}. {q.booking ? 'Your call is booked.' : q.wantsCall ? 'Now pick your time.' : 'Your request is in.'}
      </h3>
      <p className="bf-offer mt-3 rounded-lg bg-red-50 px-3 py-2 text-[14px] font-bold leading-snug text-zinc-900">{BF[q.market].line} <span className="font-semibold text-zinc-700">{BF[q.market].terms} {BF_DEPOSIT}</span></p>
      <p className="mt-2 text-[16px] leading-relaxed text-zinc-700">{q.booking ? 'We’ll come to the call with your price and build options ready.' : q.wantsCall ? 'Your answers are in. Choose a time below and we’ll come to the call with your price and build options.' : (packHere(q) ? 'Your Starter Pack, the full specs PDF and the financing link are on their way by email, SMS and WhatsApp. Our team member will be in touch within 1 business day or sooner.' : 'Your builder link with every option and its price, the full specs PDF and the financing link are on their way by email, SMS and WhatsApp. Our team member will be in touch within 1 business day or sooner.')}</p>

      {/* the call comes first: 8 of 9 buyers planned their build on one (Vlad, 7 Oct 2026). Once booked, the booking and
          the walkthrough stand on their own, full width, so the video starts as high on a phone as it can (13 Oct 2026) */}
      {q.booking ? (
        <div className="mt-5">
          <TimePicker leadId={r.id} calendar="discovery" fallbackUrl={booking} market={q.market} intent={q.intent} booked={q.booking} onBooked={q.setBooking} />
        </div>
      ) : q.callSkipped ? (
        <div className="mt-5">
          <Walkthrough leadId={r.id} market={q.market} intent={q.intent} where="after_skip" eyebrow="Instead of the call" title="Watch the full 6-minute walkthrough" text="Every part of the Coffee Bike up close, from the espresso machine to the batteries and the canopy." />
          <button type="button" onClick={() => q.setCallSkipped(false)} className="mt-3 text-sm font-bold text-zinc-700 underline underline-offset-2">
            Changed your mind? Pick a time for the call
          </button>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border-2 border-zinc-900 p-4">
          <p className="flex items-center gap-2 font-extrabold text-zinc-950"><Calendar className="h-5 w-5" aria-hidden /> One more option: book a 15-minute call</p>
          <p className="mt-1 text-sm text-zinc-600">Optional. Most owners planned their build on a call with us. Nothing to type again: just pick the time.</p>
          {/* our own picker (3 Oct 2026): the calendar widget asked for name, email and phone a second time */}
          <div className="mt-3">
            <TimePicker leadId={r.id} calendar="discovery" fallbackUrl={booking} market={q.market} intent={q.intent} booked={q.booking} onBooked={q.setBooking} />
          </div>
          <button type="button" onClick={q.skipCall} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-zinc-200 px-4 py-3 text-center text-sm font-bold text-zinc-700 hover:border-zinc-400">
            <PlayCircle className="h-5 w-5 flex-none" aria-hidden /> Skip the call and watch the 6-minute walkthrough instead
          </button>
        </div>
      )}

      {packHere(q) ? <PackReady q={q} /> : (
      <div className="mt-4 rounded-xl bg-zinc-100 p-4">
        <p className="text-sm font-bold uppercase tracking-wider text-zinc-500">Your starting point</p>
        <p className="mt-1 text-[15px] leading-relaxed text-zinc-900"><strong>{M.thanksPrice}</strong> {M.thanksNote}</p>
        {q.answers.fit !== 'finance' ? <p className="mt-1.5 text-sm text-zinc-700">{M.financingNote} Ask our specialist about it on the call.</p> : null}
        <ul className="mt-2 grid gap-1 text-sm text-zinc-700">
          {INCLUDED.slice(0, 5).map((x) => (
            <li key={x} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 flex-none" style={{ color: RED }} aria-hidden />{x}</li>
          ))}
        </ul>
      </div>
      )}

      {next ? (
        <a href={next.href} target={next.href.startsWith('#') ? undefined : '_blank'} rel="noopener" onClick={() => { track('cta_click', { where: next.where, market: q.market, intent: q.intent }); if (next.close) q.setOpen(false); }} className="mt-4 block rounded-xl border-2 border-zinc-900 p-4 hover:bg-zinc-50">
          <span className="block font-extrabold text-zinc-950">{next.t}</span>
          <span className="mt-0.5 block text-sm text-zinc-700">{next.d}</span>
          <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold" style={{ color: RED }}>{next.cta} <ArrowRight className="h-4 w-4" /></span>
        </a>
      ) : null}


      <div className="mt-5 grid gap-2.5">
        <a href={SPEC_SHEET} target="_blank" rel="noopener" onClick={() => track('spec_sheet', { where: 'thanks', market: q.market, intent: q.intent })} className="flex items-center gap-3 rounded-xl border-2 border-zinc-200 px-4 py-3.5 font-bold text-zinc-900 hover:border-zinc-400">
          <FileText className="h-5 w-5 flex-none" /> Specs and health inquiry package (PDF)
        </a>
        {/* once booked, the walkthrough plays right under the booking (TimePicker), so no second link to it */}
        {q.booking || q.callSkipped ? null : (
          <a href="#walkthrough" onClick={() => q.setOpen(false)} className="flex items-center gap-3 rounded-xl border-2 border-zinc-200 px-4 py-3.5 font-bold text-zinc-900 hover:border-zinc-400">
            <PlayCircle className="h-5 w-5 flex-none" /> Watch the 6-minute walkthrough
          </a>
        )}
      </div>
    </div>
  );
}

/** Compact choices for the one-screen form: small boxes in a grid (the approved design), the picked one in red. */
function Pills({ name, options, value, onPick }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label={name}>
      {options.map((o) => {
        const on = value === o.v;
        return (
          <button key={o.v} type="button" role="radio" aria-checked={on} onClick={() => onPick(o.v)} className={`min-h-[46px] rounded-[10px] border-2 px-2.5 py-1.5 text-left text-[13px] font-bold leading-tight transition focus:outline-none focus-visible:ring-4 focus-visible:ring-red-200 sm:text-[14px] ${on ? 'border-[#E31E24] bg-red-50 text-zinc-950' : 'border-zinc-300 bg-white text-zinc-900 hover:border-zinc-500'}`}>
            {o.short ?? o.t}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The one-screen form paid Google visitors see in the hero, the pop-up and the page section (Adam's suggestion,
 * Vlad's go, 21 Oct 2026). Variant A (local build, 1 Nov 2026, after October's 417 visitors → 7 sends): the ask is the
 * mobile number and the email, one optional "what are you planning", and the button promises the price (what the welcome text and Email #1 carry: price, financing, the builder link). Name and
 * city moved to the thank-you, after the texted code (SimpleDetails). Sent as form "simple" to the same endpoint; the
 * OS, the CRM note, the lead email and GA4 all say which form it was. A missing detail lights up and scrolls into view,
 * so nothing fails silently (Astra's condition).
 */
function SimpleForm({ where, innerRef }) {
  const q = useQuote();
  const M = MARKETS[q.market];
  const [tried, setTried] = useState(false);
  const [blurred, setBlurred] = useState({});
  const [flash, setFlash] = useState(null);
  const [askOpen, setAskOpen] = useState(false);
  const flashTimer = useRef(null);
  const startedRef = useRef(false);
  const refs = { contact: useRef(null), use: useRef(null) };
  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const touch = (what) => {
    q.begin();
    if (startedRef.current) return;
    startedRef.current = true;
    track('simple_form_start', { first: what, where, market: q.market, intent: q.intent });
  };
  const pick = (key, v) => {
    touch(key);
    q.setAnswers((a) => ({ ...a, [key]: v }));
  };
  // the mobile number and the email are the whole ask (variant A); the name and the city come on the thank-you
  // name, mobile, email and city (Vlad, 2 Nov 2026: "add name field 100%", "we need to keep location in the form")
  const errs = {
    name: q.contact.name.trim().length < 2 ? 'Please enter your name.' : '',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q.contact.email.trim()) ? '' : 'Please enter a valid email.',
    phone: phoneProblem(q.contact.phone),
    location: q.contact.location.trim().length < 2 ? 'Tell us the city where you want to run it.' : '',
  };
  const show = (k) => (tried || blurred[k]) && errs[k];
  const contactOk = !errs.name && !errs.email && !errs.phone && !errs.location;
  const set = (k) => (e) => {
    touch(k);
    q.setTypedIn('simple');
    q.setContact((c) => ({ ...c, [k]: e.target.value }));
  };
  const blur = (k) => () => setBlurred((b) => ({ ...b, [k]: true }));
  const suggestion = emailFix(q.contact.email);
  // how many paid visitors ever see the hero form (7 Nov 2026: 2 of 159 started it; nobody knew how many reached it)
  useEffect(() => {
    const el = innerRef?.current;
    if (where !== 'hero' || !el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (xs) => {
        if (!xs.some((x) => x.isIntersecting)) return;
        track('hero_form_visible', { market: q.market, intent: q.intent });
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onSubmit = (e) => {
    e.preventDefault();
    setTried(true);
    if (q.status === 'sending') return;
    if (!contactOk) {
      const box = refs.contact.current;
      box?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setFlash('contact');
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(null), 2500);
      const bad = ['name', 'phone', 'email', 'location'].find((k) => errs[k]);
      setBlurred((b) => ({ ...b, [bad]: true }));
      setTimeout(() => box?.querySelector(`[data-field="${bad}"] input`)?.focus({ preventScroll: true }), 400);
      track('simple_form_incomplete', { missing: 'contact', where, market: q.market, intent: q.intent });
      return;
    }
    q.submit('simple');
  };
  const group = (key) => `scroll-mt-28 rounded-xl transition-shadow duration-500 ${flash === key ? 'bg-red-50/60 shadow-[0_0_0_4px_#E31E24]' : ''}`;
  const legend = 'text-[15px] font-bold leading-snug text-zinc-950';

  return (
    <form ref={innerRef} noValidate onSubmit={onSubmit} className="grid gap-5 text-left" aria-label="Get your Coffee Bike price">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: RED }}>{q.wantsCall ? 'Book your 15-minute call' : 'Your price'}</p>
        <p className="mt-1 text-[22px] font-extrabold leading-tight text-zinc-950" style={{ fontFamily: 'var(--font-display), Inter, system-ui, sans-serif' }}>{q.wantsCall ? 'Where should we send the call details?' : 'Get your exact build price and financing'}</p>
        <p className="mt-1 text-[14px] text-zinc-600">The builder shows every option with its price, so you see your own total. Your financing options come with it, by text and email, and our team follows up to answer your questions.</p>
      </div>
      <fieldset ref={refs.contact} className={group('contact')} data-contact="">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Your name" error={show('name')} data-field="name">
            <input className={input} value={q.contact.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name" placeholder="First and last name" />
          </Field>
          <Field label="Mobile number" error={show('phone')} data-field="phone">
            <input className={input} type="tel" inputMode="tel" value={q.contact.phone} onChange={set('phone')} onBlur={blur('phone')} autoComplete="tel" placeholder={M.phonePlaceholder} />
          </Field>
          <Field label="Email" error={show('email')} data-field="email">
            <input className={input} type="email" inputMode="email" value={q.contact.email} onChange={set('email')} onBlur={blur('email')} autoComplete="email" placeholder="you@example.com" />
            {suggestion ? (
              <button type="button" onClick={() => q.setContact((c) => ({ ...c, email: suggestion }))} className="mt-1 text-sm font-semibold text-zinc-700 underline underline-offset-2">
                Did you mean {suggestion}?
              </button>
            ) : null}
          </Field>
          <Field label="City and province or state" hint="For your delivery cost." error={show('location')} data-field="location">
            <input className={input} value={q.contact.location} onChange={set('location')} onBlur={blur('location')} autoComplete="address-level2" placeholder={M.cityPlaceholder} />
          </Field>
        </div>
      </fieldset>
      {askOpen ? (
        <Field label="Your question or comment (optional)">
          <textarea className={`${input} min-h-[80px]`} value={q.contact.question} onChange={set('question')} maxLength={2000} placeholder="Your plans, where you'd serve, anything you want answered in our reply" autoFocus />
        </Field>
      ) : (
        <button type="button" onClick={() => setAskOpen(true)} className="justify-self-start text-sm font-bold text-zinc-700 underline underline-offset-2">
          Add a question or comment
        </button>
      )}
      {/* people never see this field; bots fill it */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input name="cbw_check" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" value={q.contact.hp} onChange={(e) => q.setContact((c) => ({ ...c, hp: e.target.value }))} />
        </label>
      </div>
      {tried && !contactOk ? <p role="alert" className="text-sm font-semibold text-red-700">Please check your name, mobile number, email and city, then send again.</p> : null}
      {q.status === 'error' && q.lastForm === 'simple' ? <SendError /> : null}
      <div className="grid gap-3">
        <SendButton label="Send me the price" />
        <p className="text-center text-[12.5px] leading-snug text-zinc-600">We text a 4-digit code to confirm your number, then the price and your builder link. No payment, no obligation.</p>
      </div>
      {/* the optional question follows the button (7 Nov 2026): on a phone the button must come right after the four fields */}
      <fieldset ref={refs.use} className={group('use')}>
        <legend className={`${legend} text-[14px]`}>What are you planning? <span className="font-medium text-zinc-500">(optional)</span></legend>
        <div className="mt-2"><Pills name="What are you planning?" options={QUESTIONS.use.options.slice(0, 4)} value={q.answers.use} onPick={(v) => pick('use', v)} /></div>
      </fieldset>
      <div className="grid gap-3">
        <Reassurance />
        <OwnerWords market={q.market} />
        <Consent />
      </div>
    </form>
  );
}

/** One owner's own words under the form (7 Nov 2026), from the owners section's quotes: a local owner for each market. */
function OwnerWords({ market }) {
  const o = OWNERS.find((x) => x.name === (market === 'ca' ? 'Colby' : 'Tom'));
  if (!o) return null;
  // the first sentence or two of their quote; the full quote is in the owners section below (no lookbehind: older iPhones would refuse the whole module)
  const m = o.quote.match(market === 'ca' ? /^.*?[.!?…](?=\s|$)/ : /^.*?[.!?…]\s+.*?[.!?…](?=\s|$)/);
  const words = m ? m[0] : o.quote;
  return (
    <p className="text-center text-[12.5px] leading-snug text-zinc-600">
      “{words}” <span className="font-bold text-zinc-800">{o.name}</span>, {o.place}
    </p>
  );
}

/**
 * Variant A (1 Nov 2026): the name and the city, asked once the lead is in (after the texted code), never before the
 * price. Saved to the lead through the OS (DETAILS_API, to be built); the time picker then greets them by name.
 */
function SimpleDetails() {
  const q = useQuote();
  const M = MARKETS[q.market];
  const r = q.result || {};
  const [name, setName] = useState(q.contact.name || '');
  const [location, setLocation] = useState(q.contact.location || '');
  const [state, setState] = useState('idle'); // idle | saving | saved | error
  // the form asks the name and the city since 2 Nov 2026: this card only appears for a lead that somehow lacks one
  const haveName = (q.contact.name || '').trim().length >= 2;
  const haveLocation = (q.contact.location || '').trim().length >= 2;
  if (haveName && haveLocation) return null;
  const input = 'w-full rounded-xl border-2 border-zinc-300 bg-white px-3.5 py-3 text-[16px] text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none';
  if (state === 'saved') return <p className="mt-4 text-sm font-bold text-emerald-800">Thanks{r.first ? `, ${r.first}` : ''}. Your details are on your request.</p>;
  const save = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2 || (haveName && location.trim().length < 2)) return;
    setState('saving');
    try {
      const res = await fetch(DETAILS_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ leadId: r.id, name: name.trim(), location: location.trim() || undefined }) });
      if (!res.ok) throw new Error(String(res.status));
      const [first, ...rest] = name.trim().split(/\s+/);
      q.setContact((c) => ({ ...c, name: name.trim(), location: location.trim() }));
      q.setResult((x) => ({ ...(x || {}), first, last: rest.join(' ') }));
      track('simple_details_saved', { market: q.market, intent: q.intent, city: Boolean(location.trim()) });
      setState('saved');
    } catch {
      setState('error');
    }
  };
  return (
    <form onSubmit={save} className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4" aria-label="Your name and city">
      <p className="font-extrabold text-zinc-950">{haveName ? 'Which city will you run it in?' : 'Who should we address it to?'}</p>
      <p className="mt-0.5 text-sm text-zinc-600">{haveName ? 'For your delivery cost.' : 'Your name, and the city for your delivery cost.'}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {haveName ? null : <input className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="First and last name" aria-label="Your name" />}
        <input className={input} value={location} onChange={(e) => setLocation(e.target.value)} autoComplete="address-level2" placeholder={M.cityPlaceholder} aria-label="City and province or state" />
      </div>
      <button type="submit" disabled={state === 'saving'} className="mt-3 rounded-xl border-2 border-zinc-900 px-5 py-2.5 text-sm font-extrabold text-zinc-950 hover:bg-zinc-900 hover:text-white disabled:opacity-60">
        {state === 'saving' ? 'Saving…' : 'Save'}
      </button>
      {state === 'error' ? <p role="alert" className="mt-2 text-sm font-semibold text-red-700">That did not save. Our team will ask on the call instead.</p> : null}
    </form>
  );
}

/** The simple form, then its code step, then its thank-you: the same three in the hero, the pop-up and the page section. */
function SimpleFlow({ where, innerRef }) {
  const q = useQuote();
  if (q.status === 'done') return <SimpleThanks where={where} />;
  if (q.status === 'code') return <PhoneCode where={where} />;
  return <SimpleForm where={where} innerRef={innerRef} />;
}

/**
 * After the simple form (Vlad, 21 Oct 2026): the call comes first, with its times. "Skip the call for now" shows the
 * 6-minute walkthrough instead ("before you go"), and both roads point down the page. Every choice is told to the OS
 * (a CRM note and tag) and to GA4, so the founder sees who booked, who skipped and who watched.
 */
function SimpleThanks({ where }) {
  const q = useQuote();
  const r = q.result || {};
  const headRef = useRef(null);
  const fallback = useMemo(() => {
    const p = new URLSearchParams();
    if (r.first) p.set('first_name', r.first);
    if (r.last) p.set('last_name', r.last);
    if (r.email) p.set('email', r.email);
    if (r.phone) p.set('phone', r.phone);
    return `${CALL_URL}?${p.toString()}`;
  }, [r.first, r.last, r.email, r.phone]);
  // a long form just left the screen: the thank-you starts at the top of what the visitor sees
  useEffect(() => {
    // the pop-up's own thank-you is already on screen; the copies behind it must not pull the page down to themselves
    if (q.open && where !== 'modal') return;
    headRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }, [where]); // eslint-disable-line react-hooks/exhaustive-deps
  const more = () => q.learnMore(q.booking ? 'after_booking' : q.callSkipped ? 'after_skip' : 'thanks');
  const picker = <TimePicker leadId={r.id} calendar="discovery" fallbackUrl={fallback} market={q.market} intent={q.intent} booked={q.booking} onBooked={q.setBooking} walkthrough={{ where: 'after_booking', onMore: more }} />;
  return (
    <div className="scroll-mt-20 text-left" role="status" ref={headRef}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full text-white" style={{ backgroundColor: RED }}>
        <Check className="h-7 w-7" strokeWidth={3} />
      </div>
      <h3 className="mt-4 text-2xl font-extrabold leading-tight text-zinc-950" style={{ fontFamily: 'var(--font-display), Inter, system-ui, sans-serif' }}>
        Thank you{r.first ? `, ${r.first}` : ''}. {q.booking ? 'Your call is booked.' : 'Your request is in.'}
      </h3>
      <p className="mt-2 text-[16px] leading-relaxed text-zinc-700">{q.booking ? 'We’ll come to the call with your price and build options ready.' : 'Your price and builder link are on their way by text and email. Our team gets back to you within one business day for anything else.'}</p>
      <SimpleDetails />

      {q.booking ? (
        <div className="mt-5">{picker}</div>
      ) : q.callSkipped ? (
        <div className="mt-5">
          <Walkthrough leadId={r.id} market={q.market} intent={q.intent} where="after_skip" eyebrow="Before you go" title="Watch the full 6-minute walkthrough" text="Every part of the Coffee Bike up close, from the espresso machine to the batteries. Or scroll down and learn more about the Coffee Bike." onMore={more} />
          <button type="button" onClick={() => q.setCallSkipped(false)} className="mt-3 text-sm font-bold text-zinc-700 underline underline-offset-2">
            Changed your mind? Pick a time for the call
          </button>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border-2 border-zinc-900 p-4">
          <p className="flex items-center gap-2 font-extrabold text-zinc-950"><Calendar className="h-5 w-5 flex-none" aria-hidden /> Next: pick a time to review your build with our specialist</p>
          <p className="mt-1 text-sm text-zinc-600">A 15-minute video call. Most owners planned their Coffee Bike build with us. Nothing to type again: just pick the time.</p>
          <div className="mt-3">{picker}</div>
          <button type="button" onClick={q.skipCall} className="mt-3 w-full rounded-xl border-2 border-zinc-200 px-4 py-3 text-center text-sm font-bold text-zinc-700 hover:border-zinc-400">
            Skip the call for now
          </button>
        </div>
      )}

      {packHere(q) ? <PackReady q={q} /> : null}
      <div className="mt-5 grid gap-2.5">
        <a href={SPEC_SHEET} target="_blank" rel="noopener" onClick={() => track('spec_sheet', { where: 'thanks', market: q.market, intent: q.intent })} className="flex items-center gap-3 rounded-xl border-2 border-zinc-200 px-4 py-3.5 font-bold text-zinc-900 hover:border-zinc-400">
          <FileText className="h-5 w-5 flex-none" /> Specs and health inquiry package (PDF)
        </a>
      </div>
    </div>
  );
}

/** The pop-up every price button opens: full screen on phones, a centred card on larger screens. */
export function QuoteModal() {
  const q = useQuote();
  useEffect(() => {
    if (!q.open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && q.setOpen(false);
    window.addEventListener('keydown', onKey);
    track('quote_open', { market: q.market, intent: q.intent, step: STEP_KEYS[q.step], next_step: q.wantsCall ? 'call' : 'quote' });
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.open]);
  if (!q.open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-stretch justify-center bg-black/60 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={q.wantsCall ? 'Book your 15-minute call' : 'Get in touch'} onClick={(e) => e.target === e.currentTarget && q.setOpen(false)}>
      <div className="relative flex max-h-full w-full flex-col overflow-y-auto bg-white px-5 pb-8 pt-4 sm:max-h-[92vh] sm:max-w-[520px] sm:rounded-2xl sm:px-7 sm:pb-7" style={{ paddingTop: 'max(16px, env(safe-area-inset-top))' }}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: RED }}>{q.wantsCall ? 'Book your 15-minute call' : q.variant === 'simple' ? 'Your price' : 'Almost done'}</span>
          <button type="button" onClick={() => q.setOpen(false)} aria-label="Close" className="-mr-2 rounded-full p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900">
            <X className="h-6 w-6" />
          </button>
        </div>
        <QuoteFlow where="modal" />
      </div>
    </div>
  );
}

/**
 * Hero entry. Paid Google visitors get the one-screen form here (21 Oct 2026); everyone else the first question as
 * tiles. Until the page knows which (the first client render), both are in the HTML and the layout's inline script
 * plus globals.css (cbw-steps / cbw-simple) show the right one before the first paint, so nothing swaps in view.
 */
export function HeroQuestion() {
  const q = useQuote();
  // the same two slots whichever way it goes, so the form that stays is never unmounted and remounted when the page
  // decides (its ref feeds the finish bar's "is the form on screen" check)
  return (
    <>
      {q.variant !== 'steps' ? (
        <div className="cbw-simple rounded-2xl bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)] sm:p-6">
          <SimpleFlow where="hero" innerRef={q.heroSimpleRef} />
        </div>
      ) : null}
      {q.variant !== 'simple' ? (
        <div className="cbw-steps"><QuestionTiles /></div>
      ) : null}
    </>
  );
}

/** The first question right under the headline; answering opens the rest in the pop-up. */
export function QuestionTiles({ where = 'hero', intro = true }) {
  const q = useQuote();
  if (q.status === 'done') {
    return <div className="rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-900">Thank you. Your request is in: our team member will be in touch within 1 business day or sooner.</div>;
  }
  if (q.step > 0) {
    return (
      <button type="button" onClick={() => q.openQuote(`${where}_resume`)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 text-lg font-extrabold text-white shadow-sm hover:brightness-110 sm:w-auto" style={{ backgroundColor: RED }}>
        Continue to your {q.wantsCall ? 'call' : 'request'} · step {q.step + 1} of 5 <ArrowRight className="h-5 w-5" />
      </button>
    );
  }
  return (
    <div>
      {intro ? <p className="hidden text-[15px] leading-snug text-zinc-800 sm:block">See your custom build options and prices, the full specs PDF and the financing link. Fill in the quick step-by-step form below to get in touch.</p> : null}
      <p className={`${intro ? 'sm:mt-2.5 ' : ''}text-[16px] font-extrabold leading-snug text-zinc-950`}>{QUESTIONS.use.title}</p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        {QUESTIONS.use.options.slice(0, 4).map((o) => (
          <button
            key={o.v}
            type="button"
            onClick={() => {
              q.answer('use', o.v);
              q.openQuote(`${where}_question`);
            }}
            className="flex min-h-[64px] items-center justify-between gap-2 rounded-xl border-2 border-zinc-300 bg-white px-3 py-2.5 text-left text-[14px] font-bold leading-snug text-zinc-950 transition hover:border-[#E31E24] focus:outline-none focus-visible:ring-4 focus-visible:ring-red-200 sm:px-4 sm:text-[15px]"
          >
            {o.short ?? o.t}
            <ArrowRight className="h-4 w-4 flex-none" style={{ color: RED }} />
          </button>
        ))}
      </div>
      {/* phones: the first question comes before this line, so it is on the first screen (10 Nov 2026) */}
      {intro ? <p className="mt-2.5 flex gap-2 text-[14px] font-semibold leading-snug text-zinc-800 sm:hidden"><Check className="mt-0.5 h-4 w-4 flex-none" style={{ color: RED }} aria-hidden />Custom branding, no franchise or any other obligations</p> : null}
      {intro ? <p className="mt-2 text-[14px] font-semibold leading-snug text-zinc-800 sm:hidden">You get your custom build options and prices, the full specs PDF and the financing link.</p> : null}
      <p className="mt-2 text-[13px] text-zinc-600">About a minute. No payment, no obligation. Email, SMS and WhatsApp messages are sent right away, and our team member will be in touch within 1 business day or sooner.</p>
    </div>
  );
}

/**
 * The Meta landing page /start/plan (Vlad, 7 Dec 2026, after Astra's second review): the page asks for the Coffee Bike
 * Starter Pack, an introduction and NOT a total. Three fields and one question; the texted code stays. It posts as the
 * one-screen form does (form "simple": the OS asks nothing more of it); the chosen next step, the build picked on the
 * page and what the visitor did there travel in `build` through the provider's `extra`.
 */
export const PLAN_NEXT = [
  { v: 'call', t: 'A short call about the build' },
  { v: 'reply', t: 'I will reply with a question' },
  { v: 'review', t: 'I will review the pack first' },
];

export const PLAN_WHY = [
  { v: 'dream', t: 'Something I have planned or dreamt about starting for quite some time' },
  { v: 'owner', t: 'I am already an entrepreneur and business owner, and I am looking to expand' },
  { v: 'curious', t: 'I was just scrolling and noticed something unique. I would like a little extra info' },
];
// Vlad, 10 Dec 2026: the question is how they would pay, so Meta can learn from the people with savings or good
// credit. "Not sure yet" is a lead like any other; only the Meta event is withheld (here and in the OS, which matches
// these words: no full stop inside an answer, and the financing answer starts "With financing").
export const PLAN_FIT = [
  { v: 'savings', t: 'With savings I have set aside' },
  { v: 'financing', t: 'With financing, and my credit is in good shape' },
  { v: 'unsure', t: 'Not sure yet' },
];
export const PLAN_BUDGET = { us: 'An average build with shipping comes to about US$19,000', ca: 'An average build, including sales tax and shipping, comes to about CA$27,000' };

/** A question with full-width answers, one under another (the long answers do not fit side by side on a phone). */
function Stack({ name, options, value, onPick }) {
  return (
    <div className="mt-2 grid gap-2" role="radiogroup" aria-label={name}>
      {options.map((o) => {
        const on = value === o.v;
        return (
          <button key={o.v} type="button" role="radio" aria-checked={on} onClick={() => onPick(o.v)} className={`flex min-h-[46px] items-center gap-2.5 rounded-[10px] border-2 px-3 py-2 text-left text-[14px] font-bold leading-snug ${on ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-300 bg-white text-zinc-900'}`}>
            <span className={`flex h-5 w-5 flex-none items-center justify-center rounded-full border-2 ${on ? 'border-white' : 'border-zinc-400'}`}>{on ? <span className="h-2.5 w-2.5 rounded-full bg-white" /> : null}</span>
            {o.t}
          </button>
        );
      })}
    </div>
  );
}

function PlanForm({ next, onNext, more = {}, onMore, innerRef }) {
  const q = useQuote();
  const M = MARKETS[q.market];
  const [tried, setTried] = useState(false);
  const [blurred, setBlurred] = useState({});
  const startedRef = useRef(false);
  const touch = (what) => {
    q.begin();
    if (startedRef.current) return;
    startedRef.current = true;
    track('plan_form_start', { first: what, market: q.market, intent: q.intent });
  };
  const errs = {
    name: q.contact.name.trim().length < 2 ? 'Please enter your first name.' : '',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q.contact.email.trim()) ? '' : 'Please enter a valid email.',
    phone: phoneProblem(q.contact.phone),
    // Vlad, 9 Dec 2026: "we are missing location section. I want to know their location"
    location: q.contact.location.trim().length < 2 ? 'Tell us the city where you want to run it.' : '',
  };
  const asked = !!next && !!more.why && !!more.fit;
  const ok = !errs.name && !errs.email && !errs.phone && !errs.location && asked;
  const show = (k) => (tried || blurred[k]) && errs[k];
  const set = (k) => (e) => {
    touch(k);
    q.setTypedIn('simple');
    q.setContact((c) => ({ ...c, [k]: e.target.value }));
  };
  const blur = (k) => () => setBlurred((b) => ({ ...b, [k]: true }));
  const suggestion = emailFix(q.contact.email);
  const onSubmit = (e) => {
    e.preventDefault();
    setTried(true);
    if (q.status === 'sending') return;
    if (!ok) {
      track('plan_form_incomplete', { missing: !more.why ? 'why' : !more.fit ? 'fit' : !next ? 'next' : errs.name ? 'name' : errs.email ? 'email' : errs.phone ? 'phone' : 'location', market: q.market, intent: q.intent });
      return;
    }
    q.submit('simple');
  };
  return (
    <form ref={innerRef} noValidate onSubmit={onSubmit} className="rounded-2xl bg-white p-4 text-left text-zinc-950 sm:p-5" aria-label="Get the Coffee Bike Starter Pack" data-contact="">
      <p className="text-[15px] font-bold leading-snug">Where should we send your pack?</p>
      <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
        <Field label="First name" error={show('name')} data-field="name">
          <input className={input} value={q.contact.name} onChange={set('name')} onBlur={blur('name')} autoComplete="given-name" placeholder="Your first name" />
        </Field>
        <Field label="Email" hint="Your pack goes here." error={show('email')} data-field="email">
          <input className={input} type="email" inputMode="email" value={q.contact.email} onChange={set('email')} onBlur={blur('email')} autoComplete="email" placeholder="you@example.com" />
          {suggestion ? (
            <button type="button" onClick={() => q.setContact((c) => ({ ...c, email: suggestion }))} className="mt-1 text-sm font-semibold text-zinc-700 underline underline-offset-2">
              Did you mean {suggestion}?
            </button>
          ) : null}
        </Field>
        <Field label="Mobile number" hint="Any format works. We text a 4-digit code to confirm it." error={show('phone')} data-field="phone">
          <input className={input} type="tel" inputMode="tel" value={q.contact.phone} onChange={set('phone')} onBlur={blur('phone')} autoComplete="tel" placeholder={M.phonePlaceholder} />
        </Field>
        <Field label="City and province or state" hint="Where you plan to run it." error={show('location')} data-field="location">
          <input className={input} value={q.contact.location} onChange={set('location')} onBlur={blur('location')} autoComplete="address-level2" placeholder={M.cityPlaceholder} />
        </Field>
      </div>
      {/* people never see this field; bots fill it */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input name="cbw_check" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" value={q.contact.hp} onChange={(e) => q.setContact((c) => ({ ...c, hp: e.target.value }))} />
        </label>
      </div>
      <p className="mt-5 text-[15px] font-bold leading-snug">What is the Coffee Bike for you?</p>
      <Stack name="What is the Coffee Bike for you?" options={PLAN_WHY} value={more.why} onPick={(v) => { touch('why'); onMore?.((m) => ({ ...m, why: v })); }} />
      <p className="mt-5 text-[15px] font-bold leading-snug">{PLAN_BUDGET[q.market]}. How would you pay for it?</p>
      <Stack name="How would you pay for it?" options={PLAN_FIT} value={more.fit} onPick={(v) => { touch('fit'); onMore?.((m) => ({ ...m, fit: v })); }} />
      <p className="mt-5 text-[15px] font-bold leading-snug">After you receive the pack, which next step would you like?</p>
      <Stack name="After you receive the pack, which next step would you like?" options={PLAN_NEXT} value={next} onPick={(v) => { touch('next'); onNext(v); }} />
      {tried && !ok ? <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{!asked && !errs.name && !errs.email && !errs.phone && !errs.location ? 'Please answer the three questions above.' : 'Please check your name, email, mobile number and city, then send again.'}</p> : null}
      {q.status === 'error' && q.lastForm === 'simple' ? <div className="mt-3"><SendError /></div> : null}
      <div className="mt-4 grid gap-2.5">
        <SendButton label="Send my Starter Pack" />
        <Consent />
      </div>
    </form>
  );
}

function PlanThanks({ next }) {
  const q = useQuote();
  const r = q.result || {};
  const headRef = useRef(null);
  const fallback = useMemo(() => {
    const p = new URLSearchParams();
    if (r.first) p.set('first_name', r.first);
    if (r.email) p.set('email', r.email);
    if (r.phone) p.set('phone', r.phone);
    return `${CALL_URL}?${p.toString()}`;
  }, [r.first, r.email, r.phone]);
  useEffect(() => {
    headRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }, []);
  return (
    <div className="scroll-mt-20 rounded-2xl bg-white p-4 text-left text-zinc-950 sm:p-6" role="status" ref={headRef}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full text-white" style={{ backgroundColor: RED }}>
        <Check className="h-7 w-7" strokeWidth={3} />
      </div>
      <h3 className="mt-4 text-2xl font-extrabold leading-tight" style={{ fontFamily: 'var(--font-display), Inter, system-ui, sans-serif' }}>
        Thanks for your interest{r.first ? `, ${r.first}` : ''}.
      </h3>
      <p className="mt-2 text-[16px] leading-relaxed text-zinc-700">Your Starter Pack was emailed to you{r.email ? ` at ${r.email}` : ''}. Please check your spam folder: it comes from <strong>coffeebike@vladvik.com</strong>. You will also receive a text and a WhatsApp message.</p>
      {next === 'call' || q.booking ? (
        <div className="mt-5 rounded-xl border-2 border-zinc-900 p-4">
          {q.booking ? null : <p className="flex items-center gap-2 font-extrabold"><Calendar className="h-5 w-5 flex-none" aria-hidden /> You asked for a short call about the build. Choose a time that suits you.</p>}
          <div className={q.booking ? '' : 'mt-3'}><TimePicker leadId={r.id} calendar="discovery" fallbackUrl={fallback} market={q.market} intent={q.intent} booked={q.booking} onBooked={q.setBooking} /></div>
        </div>
      ) : null}
    </div>
  );
}

/** The plan page's form, the texted code and the thank-you (the pack first, the call only if wanted). */
export function PlanFlow({ next, onNext, more, onMore, innerRef }) {
  const q = useQuote();
  if (q.status === 'done') return <PlanThanks next={next} />;
  if (q.status === 'code') return <div className="rounded-2xl bg-white p-4 text-zinc-950 sm:p-6"><PhoneCode where="plan" /></div>;
  return <PlanForm next={next} onNext={onNext} more={more} onMore={onMore} innerRef={innerRef} />;
}


// ---------------------------------------------------------------------------------------------------------------
// The three business pages (/start/cafes, /start/food, /start/events; Vlad, 11 Dec 2026): one form for both
// countries. Taps first (what they run, country, when), contact second, then the texted code and a call with Vlad.
// "Not operating yet" is a lead like any other; only the Meta event is withheld (here and in the OS, which matches
// the words "They run: Not operating yet").
export const BIZ_WHEN = [
  { v: 'march', t: 'By March' },
  { v: 'spring', t: 'This spring' },
  { v: 'later', t: 'Summer or later' },
  { v: 'exploring', t: 'Just exploring' },
];
// Vlad, 11 Dec 2026: Canada gets the Canadian Starter Pack; the USA and "Other" get the US one
export const BIZ_COUNTRY = [
  { v: 'ca', t: 'Canada' },
  { v: 'us', t: 'USA' },
  { v: 'other', t: 'Other' },
];
// Vlad, 11 Dec 2026: "do you currently own and/or manage a business"; yes opens Instagram / website, no opens "share your idea"
export const BIZ_RUNS = [
  { v: 'own', t: 'Yes, I own it' },
  { v: 'manage', t: 'Yes, I manage it' },
  { v: 'no', t: 'Not yet' },
];
export const BIZ_DECIDES = [
  { v: 'me', t: 'I decide' },
  { v: 'team', t: 'Me, with a partner or team' },
  { v: 'other', t: 'Someone else decides' },
];

/** The small box that opens under an answer (his words: "little window opens up"). */
function Opened({ children }) {
  return <div className="mt-2.5 rounded-xl border-2 border-zinc-900 bg-zinc-50 p-3.5">{children}</div>;
}

function BizForm({ biz, onBiz, innerRef }) {
  const q = useQuote();
  const M = MARKETS[q.market];
  const [tried, setTried] = useState(false);
  const [blurred, setBlurred] = useState({});
  const startedRef = useRef(false);
  const seenRef = useRef(1);
  const touch = (what) => {
    q.begin();
    if (startedRef.current) return;
    startedRef.current = true;
    track('biz_form_start', { first: what, market: q.market, intent: q.intent });
  };
  const runs = biz.runs === 'own' || biz.runs === 'manage';
  const errs = {
    site: runs && (biz.site || '').trim().length < 3 ? 'Please add your Instagram or website, so we can match your branding.' : '',
    location: q.contact.location.trim().length < 2 ? 'Please enter your city.' : '',
    name: q.contact.name.trim().length < 2 ? 'Please enter your first name.' : '',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q.contact.email.trim()) ? '' : 'Please enter a valid email.',
    phone: phoneProblem(q.contact.phone),
  };
  // one question at a time: the next one shows when the one before it is answered
  const step = !biz.runs ? 1 : !biz.decides ? 2 : !biz.country ? 3 : !biz.when ? 4 : 5;
  useEffect(() => {
    if (step > seenRef.current) { seenRef.current = step; track('biz_form_step', { step, market: q.market, intent: q.intent }); }
  }, [step, q.market, q.intent]);
  const ok = step === 5 && !errs.site && !errs.location && !errs.name && !errs.email && !errs.phone;
  const show = (k) => (tried || blurred[k]) && errs[k];
  const set = (k) => (e) => {
    touch(k);
    q.setTypedIn('simple');
    q.setContact((c) => ({ ...c, [k]: e.target.value }));
  };
  const setB = (k) => (e) => { touch(k); onBiz((b) => ({ ...b, [k]: e.target.value })); };
  const blur = (k) => () => setBlurred((b) => ({ ...b, [k]: true }));
  const pick = (k, v) => { touch(k); onBiz((b) => ({ ...b, [k]: v })); };
  const suggestion = emailFix(q.contact.email);
  const onSubmit = (e) => {
    e.preventDefault();
    setTried(true);
    if (q.status === 'sending') return;
    if (!ok) {
      track('biz_form_incomplete', { missing: step < 5 ? `question ${step}` : errs.site ? 'site' : errs.location ? 'city' : errs.name ? 'name' : errs.email ? 'email' : 'phone', market: q.market, intent: q.intent });
      return;
    }
    q.submit('simple');
  };
  const label = 'text-[15.5px] font-extrabold leading-snug';
  const Q = ({ n, children }) => (
    <p className={`${n > 1 ? 'mt-6 ' : ''}${label}`}><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900 align-[1px] text-[12.5px] font-extrabold text-white">{n}</span>{children}</p>
  );
  return (
    <form ref={innerRef} noValidate onSubmit={onSubmit} className="rounded-2xl bg-white p-4 text-left text-zinc-950 sm:p-5" aria-label="Get your free custom mockup and Starter Pack" data-contact="">
      <div className="mb-4 flex items-center gap-2" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => <span key={n} className="h-1.5 flex-1 rounded-full" style={{ backgroundColor: n <= step ? RED : '#e4e4e7' }} />)}
      </div>
      <Q n={1}>Do you currently own or manage a business?</Q>
      <Pills name="Do you currently own or manage a business?" options={BIZ_RUNS} value={biz.runs} onPick={(v) => pick('runs', v)} />
      {runs ? (
        <Opened>
          <Field label="Your Instagram or website" hint="Our designer takes your logo and colours from it for the mockup." error={show('site')} data-field="site">
            <input className={input} value={biz.site || ''} onChange={setB('site')} onBlur={blur('site')} autoComplete="url" autoCapitalize="none" placeholder="@yourbusiness or yourbusiness.com" maxLength={120} />
          </Field>
        </Opened>
      ) : null}
      {biz.runs === 'no' ? (
        <Opened>
          <Field label="Share your idea for your future business" hint="A line or two is enough. Have a name in mind? Add it, and we put it on your mockup." data-field="idea">
            <textarea className={`${input} min-h-[84px] resize-y`} value={biz.idea || ''} onChange={setB('idea')} placeholder="What you would serve, and where" maxLength={400} />
          </Field>
        </Opened>
      ) : null}
      {step >= 2 ? (
        <>
          <Q n={2}>Who decides on a purchase like this?</Q>
          <Pills name="Who decides on a purchase like this?" options={BIZ_DECIDES} value={biz.decides} onPick={(v) => pick('decides', v)} />
        </>
      ) : null}
      {step >= 3 ? (
        <>
          <Q n={3}>Where will you use it?</Q>
          <Pills name="Where will you use it?" options={BIZ_COUNTRY} value={biz.country} onPick={(v) => pick('country', v)} />
          {biz.country ? (
            <Opened>
              <Field label={biz.country === 'ca' ? 'Your city and province' : biz.country === 'other' ? 'Your city and country' : 'Your city and state'} hint="For your shipping cost." error={show('location')} data-field="location">
                <input className={input} value={q.contact.location} onChange={set('location')} onBlur={blur('location')} autoComplete="address-level2" placeholder={biz.country === 'other' ? 'e.g. London, UK' : M.cityPlaceholder} />
              </Field>
            </Opened>
          ) : null}
        </>
      ) : null}
      {step >= 4 ? (
        <>
          <Q n={4}>When would you like it ready?</Q>
          <Pills name="When would you like it ready?" options={BIZ_WHEN} value={biz.when} onPick={(v) => pick('when', v)} />
        </>
      ) : null}
      {step >= 5 ? (
        <>
          <Q n={5}>Where should we send your mockup and Starter Pack?</Q>
          <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
            <Field label="First name" error={show('name')} data-field="name">
              <input className={input} value={q.contact.name} onChange={set('name')} onBlur={blur('name')} autoComplete="given-name" placeholder="Your first name" />
            </Field>
            <Field label="Email" hint="Your Starter Pack and your mockup go here." error={show('email')} data-field="email">
              <input className={input} type="email" inputMode="email" value={q.contact.email} onChange={set('email')} onBlur={blur('email')} autoComplete="email" placeholder="you@yourbusiness.com" />
              {suggestion ? (
                <button type="button" onClick={() => q.setContact((c) => ({ ...c, email: suggestion }))} className="mt-1 text-sm font-semibold text-zinc-700 underline underline-offset-2">
                  Did you mean {suggestion}?
                </button>
              ) : null}
            </Field>
            <Field label="Mobile number" hint={biz.country === 'other' ? 'Start with + and your country code. We text a 4-digit code to confirm it.' : 'Any format works. We text a 4-digit code to confirm it.'} error={show('phone')} data-field="phone">
              <input className={input} type="tel" inputMode="tel" value={q.contact.phone} onChange={set('phone')} onBlur={blur('phone')} autoComplete="tel" placeholder={biz.country === 'other' ? '+44 7700 900123' : M.phonePlaceholder} />
            </Field>
          </div>
          {/* people never see this field; bots fill it */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Leave this empty
              <input name="cbw_check" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" value={q.contact.hp} onChange={(e) => q.setContact((c) => ({ ...c, hp: e.target.value }))} />
            </label>
          </div>
          {tried && !ok ? <p role="alert" className="mt-3 text-sm font-semibold text-red-700">Please check the boxes marked in red, then send again.</p> : null}
          {q.status === 'error' && q.lastForm === 'simple' ? <div className="mt-3"><SendError /></div> : null}
          <div className="mt-4 grid gap-2.5">
            <SendButton label="Get my free Starter Pack + mockup" />
            <Consent />
          </div>
        </>
      ) : (
        <p className="mt-5 text-[13px] text-zinc-500">Question {step} of 5 · about a minute · free</p>
      )}
    </form>
  );
}

function BizThanks() {
  const q = useQuote();
  const r = q.result || {};
  const headRef = useRef(null);
  const fallback = useMemo(() => {
    const p = new URLSearchParams();
    if (r.first) p.set('first_name', r.first);
    if (r.email) p.set('email', r.email);
    if (r.phone) p.set('phone', r.phone);
    return `${CALL_URL}?${p.toString()}`;
  }, [r.first, r.email, r.phone]);
  useEffect(() => {
    headRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }, []);
  return (
    <div className="scroll-mt-20 rounded-2xl bg-white p-4 text-left text-zinc-950 sm:p-6" role="status" ref={headRef}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full text-white" style={{ backgroundColor: RED }}>
        <Check className="h-7 w-7" strokeWidth={3} />
      </div>
      <h3 className="mt-4 text-2xl font-extrabold leading-tight" style={{ fontFamily: 'var(--font-display), Inter, system-ui, sans-serif' }}>
        Thanks{r.first ? `, ${r.first}` : ''}. Your mockup is on our designer’s desk.
      </h3>
      <ul className="mt-3 grid gap-2 text-[16px] leading-relaxed text-zinc-700">
        <li className="flex items-start gap-2"><Check className="mt-1 h-[18px] w-[18px] flex-none" strokeWidth={3.5} style={{ color: RED }} aria-hidden /><span><b>Your Starter Pack</b> is on its way{r.email ? ` to ${r.email}` : ''}: the full price list, the walkthrough video, owner stories and more. Check spam if you do not see it.</span></li>
        <li className="flex items-start gap-2"><Check className="mt-1 h-[18px] w-[18px] flex-none" strokeWidth={3.5} style={{ color: RED }} aria-hidden /><span><b>Your custom mockup</b> follows by email, with your branding on a Coffee Bike. Have a logo file? Reply to our email with it.</span></li>
      </ul>
      <div className="mt-5 rounded-xl border-2 border-zinc-900 p-4">
        {q.booking ? null : <p className="flex items-center gap-2 font-extrabold"><Calendar className="h-5 w-5 flex-none" aria-hidden /> Want to talk it through with Vlad, our founder? Pick a time.</p>}
        <div className={q.booking ? '' : 'mt-3'}><TimePicker leadId={r.id} calendar="discovery" fallbackUrl={fallback} market={q.market} intent={q.intent} booked={q.booking} onBooked={q.setBooking} /></div>
      </div>
    </div>
  );
}

/** The business pages' form, the texted code and the thank-you with the founder's calendar. */
export function BizFlow({ biz, onBiz, innerRef }) {
  const q = useQuote();
  if (q.status === 'done') return <BizThanks />;
  if (q.status === 'code') return <div className="rounded-2xl bg-white p-4 text-zinc-950 sm:p-6"><PhoneCode where="biz" /></div>;
  return <BizForm biz={biz} onBiz={onBiz} innerRef={innerRef} />;
}
