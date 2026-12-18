import type { Metadata } from 'next';
import { Stationery } from '@/components/Contact';
import { Screen } from '@/components/sections';

export const metadata: Metadata = { title: 'Contact', description: 'How to reach Rahman Nurudin: email, phone, GitHub, LinkedIn and CV.' };

export default function Contact() {
  return (
    <Screen section="contact" title="Contact" status="line open">
      <Stationery />
    </Screen>
  );
}
