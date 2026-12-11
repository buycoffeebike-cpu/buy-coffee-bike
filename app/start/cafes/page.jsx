import BizPage from '../BizPage';

// A Meta landing page for existing businesses, USA and Canada on one page (Vlad, 11 Dec 2026). Never indexed.
export const metadata = {
  title: 'A Coffee Bike for cafés and roasters | Coffee Bike World',
  description: 'Serve your own coffee at markets, offices and booked events. A complete mobile coffee shop in your branding.',
  robots: { index: false, follow: true },
  alternates: { canonical: 'https://coffeebike.ca/buy-a-mobile-coffee-bike/start/cafes' },
};

export default function Page() {
  return <BizPage cat="cafes" />;
}
