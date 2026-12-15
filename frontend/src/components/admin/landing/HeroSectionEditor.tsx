import React from 'react';
import type { HeroSectionContent } from '../../../types/landing';
import { LinkFields, SectionCardHeader, TextAreaField, TextField } from './LandingFieldPrimitives';
import { LandingImageField } from './LandingImageField';

interface HeroSectionEditorProps {
  value: HeroSectionContent;
  onChange: (next: HeroSectionContent) => void;
}

export const HeroSectionEditor: React.FC<HeroSectionEditorProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-6">
      <SectionCardHeader
        title="Hero Section"
        description="Primary landing banner, headline, value proposition, and role entry CTAs."
        visible={value.visible}
        onToggleVisible={(visible) => onChange({ ...value, visible })}
      />

      <LandingImageField
        label="Hero Background Image"
        value={value.backgroundImageUrl}
        onChange={(backgroundImageUrl) => onChange({ ...value, backgroundImageUrl })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Background Image Alt Text"
          value={value.backgroundImageAlt}
          maxLength={200}
          onChange={(backgroundImageAlt) => onChange({ ...value, backgroundImageAlt })}
        />
        <TextField
          label="Heading Lead"
          value={value.headingLead}
          maxLength={200}
          onChange={(headingLead) => onChange({ ...value, headingLead })}
        />
      </div>

      <TextField
        label="Heading Highlighted Text"
        value={value.headingHighlight}
        maxLength={200}
        onChange={(headingHighlight) => onChange({ ...value, headingHighlight })}
      />

      <TextAreaField
        label="Hero Description"
        value={value.description}
        rows={4}
        maxLength={1200}
        onChange={(description) => onChange({ ...value, description })}
      />

      <LinkFields
        title="Primary CTA Button"
        link={value.primaryCta}
        onChange={(primaryCta) => onChange({ ...value, primaryCta })}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3 p-4 rounded-2xl border border-[#E8DDD7] bg-white">
          <TextField
            label="Sponsor Prompt Text"
            value={value.sponsorPrompt}
            maxLength={200}
            onChange={(sponsorPrompt) => onChange({ ...value, sponsorPrompt })}
          />
          <LinkFields
            title="Sponsor CTA"
            link={value.sponsorCta}
            onChange={(sponsorCta) => onChange({ ...value, sponsorCta })}
          />
        </div>

        <div className="space-y-3 p-4 rounded-2xl border border-[#E8DDD7] bg-white">
          <TextField
            label="Exhibitor Prompt Text"
            value={value.exhibitorPrompt}
            maxLength={200}
            onChange={(exhibitorPrompt) => onChange({ ...value, exhibitorPrompt })}
          />
          <LinkFields
            title="Exhibitor CTA"
            link={value.exhibitorCta}
            onChange={(exhibitorCta) => onChange({ ...value, exhibitorCta })}
          />
        </div>
      </div>
    </div>
  );
};
