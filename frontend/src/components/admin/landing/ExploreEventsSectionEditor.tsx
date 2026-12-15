import React from 'react';
import { Info } from 'lucide-react';
import type { ExploreEventsSectionContent } from '../../../types/landing';
import { SectionCardHeader, TextAreaField, TextField } from './LandingFieldPrimitives';

interface ExploreEventsSectionEditorProps {
  value: ExploreEventsSectionContent;
  onChange: (next: ExploreEventsSectionContent) => void;
}

export const ExploreEventsSectionEditor: React.FC<ExploreEventsSectionEditorProps> = ({
  value,
  onChange,
}) => {
  return (
    <div className="space-y-6">
      <SectionCardHeader
        title="Explore Community Events"
        description="Copy and empty-state messaging surrounding the live publicized events feed."
        visible={value.visible}
        onToggleVisible={(visible) => onChange({ ...value, visible })}
      />

      <div className="p-3.5 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] flex items-start gap-2.5 text-xs text-[#756366]">
        <Info className="w-4 h-4 text-[#63474D] shrink-0 mt-0.5" />
        <span>
          Individual event cards inside this section continue loading live from organizer-publicized events. Only the surrounding heading, search placeholder, and empty state are managed here.
        </span>
      </div>

      <TextField
        label="Section Heading"
        value={value.heading}
        maxLength={160}
        onChange={(heading) => onChange({ ...value, heading })}
      />

      <TextAreaField
        label="Section Subtitle"
        value={value.subtitle}
        rows={2}
        maxLength={500}
        onChange={(subtitle) => onChange({ ...value, subtitle })}
      />

      <TextField
        label="Search Input Placeholder"
        value={value.searchPlaceholder}
        maxLength={120}
        onChange={(searchPlaceholder) => onChange({ ...value, searchPlaceholder })}
      />

      <TextField
        label="Empty State Title"
        value={value.emptyTitle}
        maxLength={160}
        onChange={(emptyTitle) => onChange({ ...value, emptyTitle })}
      />

      <TextAreaField
        label="Empty State Description"
        value={value.emptyDescription}
        rows={3}
        maxLength={500}
        onChange={(emptyDescription) => onChange({ ...value, emptyDescription })}
      />
    </div>
  );
};
