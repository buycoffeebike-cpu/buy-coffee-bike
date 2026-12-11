import BizPage from '../BizPage';

// A Meta landing page for existing businesses, USA and Canada on one page (Vlad, 11 Dec 2026). Never indexed.
export const metadata = {
  title: 'A Coffee Bike for hotels, venues and event companies | Coffee Bike World',
  description: 'Serve coffee in your branding in guest spaces, at client events and on brand campaigns.',
  robots: { index: false, follow: true },
  alternates: { canonical: 'https://coffeebike.ca/buy-a-mobile-coffee-bike/start/events' },
};

export default function Page() {
  return <BizPage cat="events" />;
}
