import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { STUDIO_TOOLS } from '@/shared/data/constants';
import SoraFlashcards from '@/features/studio/components/sora-flashcards';
import AtlasCitations from '@/features/studio/components/atlas-citations';
import NovaPlanner from '@/features/studio/components/nova-planner';

export default function StudioView() {
  const { state } = useLibrary();
  const ag = STUDIO_TOOLS.find((a) => a.id === state.activeAgentId) || STUDIO_TOOLS[0];

  return (
    <div
      id="view-agent"
      className="scroll-smooth-area flex flex-col h-full px-5 py-5 sm:px-9 sm:py-7 overflow-y-auto pb-28"
    >
      {ag.id === 'sora' && <SoraFlashcards agent={ag} />}
      {ag.id === 'atlas' && <AtlasCitations agent={ag} />}
      {ag.id === 'nova' && <NovaPlanner agent={ag} />}
    </div>
  );
}
