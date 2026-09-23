import type { Metadata } from 'next';
import { DemoPortal } from '@/components/demo-portal';
export const metadata: Metadata = { title: 'Demo Portal' };
export default function PortalPage() {
  return <DemoPortal />;
}
