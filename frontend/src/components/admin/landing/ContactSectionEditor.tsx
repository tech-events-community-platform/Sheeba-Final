import React from 'react';
import type { ContactSectionContent } from '../../../types/landing';
import { SectionCardHeader, TextAreaField, TextField } from './LandingFieldPrimitives';
import { isValidEmailAddress } from './landingEditorUtils';

interface ContactSectionEditorProps {
  value: ContactSectionContent;
  onChange: (next: ContactSectionContent) => void;
}

export const ContactSectionEditor: React.FC<ContactSectionEditorProps> = ({ value, onChange }) => {
  const emailInvalid = !isValidEmailAddress(value.teamEmail);

  return (
    <div className="space-y-6">
      <SectionCardHeader
        title="Contact Us Section"
        description="Headings, official team email, SLA guarantee, and location copy shown alongside the contact form."
        visible={value.visible}
        onToggleVisible={(visible) => onChange({ ...value, visible })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Heading Lead"
          value={value.headingLead}
          maxLength={140}
          onChange={(headingLead) => onChange({ ...value, headingLead })}
        />
        <TextField
          label="Heading Highlight"
          value={value.headingHighlight}
          maxLength={140}
          onChange={(headingHighlight) => onChange({ ...value, headingHighlight })}
        />
      </div>

      <TextAreaField
        label="Section Subtitle"
        value={value.subtitle}
        rows={2}
        maxLength={500}
        onChange={(subtitle) => onChange({ ...value, subtitle })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Info Card Title"
          value={value.cardTitle}
          maxLength={120}
          onChange={(cardTitle) => onChange({ ...value, cardTitle })}
        />
        <TextField
          label="Submit Button Label"
          value={value.submitLabel}
          maxLength={60}
          onChange={(submitLabel) => onChange({ ...value, submitLabel })}
        />
      </div>

      <TextAreaField
        label="Info Card Description"
        value={value.cardDescription}
        rows={2}
        maxLength={400}
        onChange={(cardDescription) => onChange({ ...value, cardDescription })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Email Box Label"
          value={value.emailLabel}
          maxLength={100}
          onChange={(emailLabel) => onChange({ ...value, emailLabel })}
        />
        <TextField
          label="Official Team Email"
          type="email"
          value={value.teamEmail}
          error={emailInvalid ? 'Please enter a valid email address.' : null}
          onChange={(teamEmail) => onChange({ ...value, teamEmail })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Response Guarantee Title"
          value={value.responseTitle}
          maxLength={100}
          onChange={(responseTitle) => onChange({ ...value, responseTitle })}
        />
        <TextField
          label="Response Guarantee Text"
          value={value.responseDescription}
          maxLength={250}
          onChange={(responseDescription) => onChange({ ...value, responseDescription })}
        />
        <TextField
          label="Location Title"
          value={value.locationTitle}
          maxLength={120}
          onChange={(locationTitle) => onChange({ ...value, locationTitle })}
        />
        <TextField
          label="Location Description"
          value={value.locationDescription}
          maxLength={250}
          onChange={(locationDescription) => onChange({ ...value, locationDescription })}
        />
      </div>
    </div>
  );
};
