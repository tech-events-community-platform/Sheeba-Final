import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import type { SponsorPreferences } from '../../../types/matching';
import {
  AVAILABLE_OBJECTIVES,
  COMMON_INTERESTS,
  COMMON_SKILLS,
  EVENT_TYPES,
  togglePreferenceArrayItem,
} from './useSponsorRecommendations';

interface TunePreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  tuningPrefs: SponsorPreferences;
  setTuningPrefs: React.Dispatch<React.SetStateAction<SponsorPreferences>>;
  savingPrefs: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const TunePreferencesModal: React.FC<TunePreferencesModalProps> = ({
  isOpen,
  onClose,
  tuningPrefs,
  setTuningPrefs,
  savingPrefs,
  onSubmit,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Customize Sponsorship Preferences" maxWidth="lg">
    <form onSubmit={onSubmit} className="space-y-5 text-xs">
      <p className="text-gray-500 leading-relaxed font-light">
        Set your target participant demographics, preferred event formats, and core sponsorship objectives. Our AI model will tune your Top 10 recommendations based on these preferences.
      </p>

      <div className="space-y-2">
        <label className="font-semibold text-gray-700 block">Primary Sponsorship Objectives</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {AVAILABLE_OBJECTIVES.map((obj) => {
            const Icon = obj.icon;
            const isSelected = tuningPrefs.sponsorshipObjectives.includes(obj.id);
            return (
              <button
                type="button"
                key={obj.id}
                onClick={() =>
                  setTuningPrefs((prev) => ({
                    ...prev,
                    sponsorshipObjectives: togglePreferenceArrayItem(prev.sponsorshipObjectives, obj.id),
                  }))
                }
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-[#63474D] bg-[#63474D]/5 text-[#63474D] font-semibold'
                    : 'border-[#E8DDD7] bg-white text-gray-600 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-[#FFA686]" />
                <span className="text-xs leading-snug">{obj.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label className="font-semibold text-gray-700 block">Target Event Topics & Domains</label>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_INTERESTS.map((interest) => {
            const isSelected = tuningPrefs.targetInterests.includes(interest);
            return (
              <button
                type="button"
                key={interest}
                onClick={() =>
                  setTuningPrefs((prev) => ({
                    ...prev,
                    targetInterests: togglePreferenceArrayItem(prev.targetInterests, interest),
                  }))
                }
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-[#63474D] text-white shadow-xs'
                    : 'bg-white text-gray-600 border border-[#E8DDD7] hover:border-gray-400'
                }`}
              >
                {interest}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label className="font-semibold text-gray-700 block">Target Attendee Roles & Skillsets</label>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_SKILLS.map((skill) => {
            const isSelected = tuningPrefs.targetSkills.includes(skill);
            return (
              <button
                type="button"
                key={skill}
                onClick={() =>
                  setTuningPrefs((prev) => ({
                    ...prev,
                    targetSkills: togglePreferenceArrayItem(prev.targetSkills, skill),
                  }))
                }
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-[#2A7B5F] text-white shadow-xs'
                    : 'bg-white text-gray-600 border border-[#E8DDD7] hover:border-gray-400'
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label className="font-semibold text-gray-700 block">Preferred Event Formats</label>
        <div className="flex flex-wrap gap-1.5">
          {EVENT_TYPES.map((type) => {
            const isSelected = (tuningPrefs.preferredEventTypes || []).includes(type);
            return (
              <button
                type="button"
                key={type}
                onClick={() =>
                  setTuningPrefs((prev) => ({
                    ...prev,
                    preferredEventTypes: togglePreferenceArrayItem(
                      prev.preferredEventTypes || [],
                      type
                    ),
                  }))
                }
                className={`px-3 py-1.5 rounded-full text-xs capitalize font-medium transition-all ${
                  isSelected
                    ? 'bg-[#63474D] text-white'
                    : 'bg-white text-gray-600 border border-[#E8DDD7]'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E8DDD7]">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={savingPrefs}
          icon={savingPrefs ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : undefined}
        >
          {savingPrefs ? 'Saving...' : 'Save & Refresh Recommendations'}
        </Button>
      </div>
    </form>
  </Modal>
);
