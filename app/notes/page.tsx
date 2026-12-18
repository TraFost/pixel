import type { Metadata } from 'next';
import { NotesDesk } from '@/components/Notes';
import { Screen } from '@/components/sections';
import { notes } from '@/content/notes';

export const metadata: Metadata = { title: 'Notes', description: 'Notes on things Rahman has been figuring out: speech recognition, agents, small language models, and how this room was built.' };

export default function Notes() {
  return (
    <Screen section="notes" title="Notes" lede="Short technical notes, one per disk. Pick one to read it." status={`${notes.length} disks`}>
      <NotesDesk />
    </Screen>
  );
}
