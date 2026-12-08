import { PackPage } from '../../PlanPage';

// The Starter Pack itself: where the pack email, text and WhatsApp message send people. Never indexed.
export const metadata = {
  title: 'Your Coffee Bike Starter Pack | Coffee Bike World',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <PackPage market="ca" />;
}
