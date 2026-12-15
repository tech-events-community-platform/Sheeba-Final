import React from 'react';
import type { FooterSectionContent } from '../../../types/landing';
import { SectionCardHeader, TextField } from './LandingFieldPrimitives';
import { isSafeDestinationUrl, isValidEmailAddress } from './landingEditorUtils';

interface FooterSectionEditorProps {
  value: FooterSectionContent;
  onChange: (next: FooterSectionContent) => void;
}

export const FooterSectionEditor: React.FC<FooterSectionEditorProps> = ({ value, onChange }) => {
  const emailInvalid = !isValidEmailAddress(value.contactEmail);

  const updateSocial = (field: keyof FooterSectionContent['socialLinks'], url: string) => {
    onChange({
      ...value,
      socialLinks: {
        ...value.socialLinks,
        [field]: url,
      },
    });
  };

  return (
    <div className="space-y-6">
      <SectionCardHeader
        title="Footer Section"
        description="Public landing page copyright notice, location, contact email, and social profiles."
        visible={value.visible}
        onToggleVisible={(visible) => onChange({ ...value, visible })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Copyright Text"
          value={value.copyrightText}
          maxLength={120}
          onChange={(copyrightText) => onChange({ ...value, copyrightText })}
        />
        <TextField
          label="Contact Email"
          type="email"
          value={value.contactEmail}
          error={emailInvalid ? 'Please enter a valid email address.' : null}
          onChange={(contactEmail) => onChange({ ...value, contactEmail })}
        />
      </div>

      <TextField
        label="Rights & Location Text"
        value={value.locationText}
        maxLength={200}
        onChange={(locationText) => onChange({ ...value, locationText })}
      />

      <div className="p-4 rounded-2xl border border-[#E8DDD7] bg-white space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#63474D]">Social Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <TextField
            label="LinkedIn URL"
            value={value.socialLinks.linkedinUrl}
            maxLength={500}
            error={
              !isSafeDestinationUrl(value.socialLinks.linkedinUrl)
                ? 'Must be a valid HTTPS URL or /path.'
                : null
            }
            onChange={(url) => updateSocial('linkedinUrl', url)}
          />
          <TextField
            label="X (Twitter) URL"
            value={value.socialLinks.xUrl}
            maxLength={500}
            error={
              !isSafeDestinationUrl(value.socialLinks.xUrl)
                ? 'Must be a valid HTTPS URL or /path.'
                : null
            }
            onChange={(url) => updateSocial('xUrl', url)}
          />
          <TextField
            label="TikTok URL"
            value={value.socialLinks.tiktokUrl}
            maxLength={500}
            error={
              !isSafeDestinationUrl(value.socialLinks.tiktokUrl)
                ? 'Must be a valid HTTPS URL or /path.'
                : null
            }
            onChange={(url) => updateSocial('tiktokUrl', url)}
          />
        </div>
      </div>
    </div>
  );
};
