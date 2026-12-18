import type { Metadata } from 'next';
import { Screen } from '@/components/sections';
import { WorkMenu } from '@/components/Work';
import { projects } from '@/content/projects';

export const metadata: Metadata = { title: 'Work', description: 'What Rahman has built at work and on his own, and the jobs he’s had.' };

export default function Work() {
  return (
    <Screen section="work" title="Work" lede="My projects and the jobs I’ve had. Pick a file." status={`${projects.length} files · ↑ ↓ to choose`}>
      <WorkMenu />
    </Screen>
  );
}
