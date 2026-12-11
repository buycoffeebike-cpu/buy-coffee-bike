import BizPage from '../BizPage';

// A Meta landing page for existing businesses, USA and Canada on one page (Vlad, 11 Dec 2026). Never indexed.
export const metadata = {
  title: 'A Coffee Bike for food businesses | Coffee Bike World',
  description: 'Bring espresso drinks to your catering jobs, markets and service stops, from one complete mobile station.',
  robots: { index: false, follow: true },
  alternates: { canonical: 'https://coffeebike.ca/buy-a-mobile-coffee-bike/start/food' },
};

export default function Page() {
  return <BizPage cat="food" />;
}
