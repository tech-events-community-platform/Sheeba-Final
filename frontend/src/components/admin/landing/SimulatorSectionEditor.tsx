import React from 'react';
import type { SimulatorSectionContent } from '../../../types/landing';
import { SectionCardHeader, TextAreaField, TextField } from './LandingFieldPrimitives';
import { LandingImageField } from './LandingImageField';

interface SimulatorSectionEditorProps {
  value: SimulatorSectionContent;
  onChange: (next: SimulatorSectionContent) => void;
}

export const SimulatorSectionEditor: React.FC<SimulatorSectionEditorProps> = ({
  value,
  onChange,
}) => {
  return (
    <div className="space-y-6">
      <SectionCardHeader
        title="Live Ticket & Badge Simulator"
        description="Interactive pass and badge simulation widget labels and sample event details."
        visible={value.visible}
        onToggleVisible={(visible) => onChange({ ...value, visible })}
      />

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
        maxLength={400}
        onChange={(subtitle) => onChange({ ...value, subtitle })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Name Input Placeholder"
          value={value.namePlaceholder}
          maxLength={100}
          onChange={(namePlaceholder) => onChange({ ...value, namePlaceholder })}
        />
        <TextField
          label="Role / Profession Placeholder"
          value={value.rolePlaceholder}
          maxLength={100}
          onChange={(rolePlaceholder) => onChange({ ...value, rolePlaceholder })}
        />
        <TextField
          label="Simulate Button Label"
          value={value.buttonLabel}
          maxLength={60}
          onChange={(buttonLabel) => onChange({ ...value, buttonLabel })}
        />
        <TextField
          label="Simulating State Label"
          value={value.simulatingLabel}
          maxLength={60}
          onChange={(simulatingLabel) => onChange({ ...value, simulatingLabel })}
        />
      </div>

      <div className="p-4 rounded-2xl border border-[#E8DDD7] bg-white space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#63474D]">
          Initial Empty Ready Card
        </h3>
        <TextField
          label="Ready Card Title"
          value={value.readyTitle}
          maxLength={120}
          onChange={(readyTitle) => onChange({ ...value, readyTitle })}
        />
        <TextAreaField
          label="Ready Card Description"
          value={value.readyDescription}
          rows={2}
          maxLength={400}
          onChange={(readyDescription) => onChange({ ...value, readyDescription })}
        />
      </div>

      <div className="p-4 rounded-2xl border border-[#E8DDD7] bg-white space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#63474D]">
          Sample Pass &amp; Badge Preview Data
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <TextField
            label="Sample Event Name"
            value={value.sampleEventName}
            maxLength={160}
            onChange={(sampleEventName) => onChange({ ...value, sampleEventName })}
          />
          <TextField
            label="Sample Event Date"
            value={value.sampleEventDate}
            maxLength={120}
            onChange={(sampleEventDate) => onChange({ ...value, sampleEventDate })}
          />
          <TextField
            label="Sample Event Venue"
            value={value.sampleEventVenue}
            maxLength={160}
            onChange={(sampleEventVenue) => onChange({ ...value, sampleEventVenue })}
          />
        </div>
        <LandingImageField
          label="Sample Badge Artwork"
          value={value.badgeImageUrl}
          onChange={(badgeImageUrl) => onChange({ ...value, badgeImageUrl })}
        />
      </div>
    </div>
  );
};
