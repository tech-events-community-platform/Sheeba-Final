import React, { useState } from 'react';
import { Eye, EyeOff, Plus } from 'lucide-react';
import type {
  LandingLink,
  RoleSpotlightItem,
  RoleSpotlightSectionContent,
} from '../../../types/landing';
import {
  LinkFields,
  RepeatableItemControls,
  SectionCardHeader,
  TextAreaField,
  TextField,
} from './LandingFieldPrimitives';
import { LandingImageField } from './LandingImageField';
import { moveArrayItem } from './landingEditorUtils';

type RoleKey = keyof RoleSpotlightSectionContent['roles'];

const ROLE_TABS: Array<{ key: RoleKey; label: string }> = [
  { key: 'attendees', label: 'Attendees' },
  { key: 'organizers', label: 'Organizers' },
  { key: 'sponsors', label: 'Sponsors' },
  { key: 'exhibitors', label: 'Exhibitors' },
];

interface RoleSpotlightSectionEditorProps {
  value: RoleSpotlightSectionContent;
  onChange: (next: RoleSpotlightSectionContent) => void;
}

export const RoleSpotlightSectionEditor: React.FC<RoleSpotlightSectionEditorProps> = ({
  value,
  onChange,
}) => {
  const [activeRole, setActiveRole] = useState<RoleKey>('attendees');
  const currentRole = value.roles[activeRole];

  const updateRole = (patch: Partial<RoleSpotlightItem>) => {
    onChange({
      ...value,
      roles: {
        ...value.roles,
        [activeRole]: { ...currentRole, ...patch },
      },
    });
  };

  const updateCta = (index: number, nextLink: LandingLink) => {
    const ctas = currentRole.ctas.map((cta, idx) => (idx === index ? nextLink : cta));
    updateRole({ ctas });
  };

  const addCta = () => {
    if (currentRole.ctas.length >= 4) return;
    updateRole({ ctas: [...currentRole.ctas, { label: 'Learn more', url: '/register' }] });
  };

  const removeCta = (index: number) => {
    if (currentRole.ctas.length <= 1) return;
    updateRole({ ctas: currentRole.ctas.filter((_, idx) => idx !== index) });
  };

  const reorderCta = (index: number, direction: -1 | 1) => {
    updateRole({ ctas: moveArrayItem(currentRole.ctas, index, direction) });
  };

  return (
    <div className="space-y-6">
      <SectionCardHeader
        title="Role Spotlight Section"
        description="Four-sided ecosystem feature panels for attendees, organizers, sponsors, and exhibitors."
        visible={value.visible}
        onToggleVisible={(visible) => onChange({ ...value, visible })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Section Badge Pill"
          value={value.badgeText}
          maxLength={80}
          onChange={(badgeText) => onChange({ ...value, badgeText })}
        />
        <TextField
          label="Section Heading"
          value={value.heading}
          maxLength={160}
          onChange={(heading) => onChange({ ...value, heading })}
        />
      </div>

      <TextAreaField
        label="Section Subtitle"
        value={value.subtitle}
        rows={2}
        maxLength={500}
        onChange={(subtitle) => onChange({ ...value, subtitle })}
      />

      {/* Role Sub-Tabs */}
      <div className="space-y-4 pt-2 border-t border-[#E8DDD7]">
        <div className="flex flex-wrap gap-2">
          {ROLE_TABS.map((tab) => {
            const roleItem = value.roles[tab.key];
            const isSelected = activeRole === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveRole(tab.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#63474D] text-white border-[#63474D]'
                    : 'bg-[#FAF7F5] text-[#2D1F23] border-[#E8DDD7] hover:bg-[#F4EFEB]'
                }`}
              >
                <span>{tab.label}</span>
                {!roleItem.visible && (
                  <span className="px-1.5 py-0.5 rounded bg-black/15 text-[10px]">Hidden</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-[#E8DDD7] bg-white space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif text-base font-bold text-[#2D1F23] capitalize">
              {activeRole} Panel
            </h3>
            <button
              type="button"
              onClick={() => updateRole({ visible: !currentRole.visible })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                currentRole.visible
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-stone-100 text-stone-700 border-stone-200'
              }`}
            >
              {currentRole.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{currentRole.visible ? 'Panel Visible' : 'Panel Hidden'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Role Badge Label"
              value={currentRole.badgeLabel}
              maxLength={80}
              onChange={(badgeLabel) => updateRole({ badgeLabel })}
            />
            <TextField
              label="Panel Heading"
              value={currentRole.title}
              maxLength={160}
              onChange={(title) => updateRole({ title })}
            />
          </div>

          <TextAreaField
            label="Panel Description"
            value={currentRole.description}
            rows={4}
            maxLength={1500}
            onChange={(description) => updateRole({ description })}
          />

          <LandingImageField
            label="Panel Image"
            value={currentRole.imageUrl}
            onChange={(imageUrl) => updateRole({ imageUrl })}
          />

          <TextField
            label="Image Alt Text"
            value={currentRole.imageAlt}
            maxLength={200}
            onChange={(imageAlt) => updateRole({ imageAlt })}
          />

          <div className="space-y-3 pt-2 border-t border-[#E8DDD7]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#2D1F23]">
                Call-to-Action Links ({currentRole.ctas.length}/4)
              </span>
              <button
                type="button"
                onClick={addCta}
                disabled={currentRole.ctas.length >= 4}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#63474D] text-white text-[11px] font-bold hover:bg-[#523a3f] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add CTA</span>
              </button>
            </div>

            {currentRole.ctas.map((cta, idx) => (
              <div key={`${activeRole}-cta-${idx}`} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#756366]">CTA {idx + 1}</span>
                  <RepeatableItemControls
                    index={idx}
                    total={currentRole.ctas.length}
                    minItems={1}
                    itemLabel="CTA"
                    onMoveUp={() => reorderCta(idx, -1)}
                    onMoveDown={() => reorderCta(idx, 1)}
                    onRemove={() => removeCta(idx)}
                  />
                </div>
                <LinkFields
                  title={`CTA ${idx + 1}`}
                  link={cta}
                  onChange={(nextLink) => updateCta(idx, nextLink)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
