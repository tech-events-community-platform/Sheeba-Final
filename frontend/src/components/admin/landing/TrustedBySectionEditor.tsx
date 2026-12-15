import React from 'react';
import { Plus } from 'lucide-react';
import type { TrustedBySectionContent, TrustedBySlide } from '../../../types/landing';
import {
  RepeatableItemControls,
  SectionCardHeader,
  TextAreaField,
  TextField,
} from './LandingFieldPrimitives';
import { LandingImageField } from './LandingImageField';
import { createUniqueId, moveArrayItem } from './landingEditorUtils';

interface TrustedBySectionEditorProps {
  value: TrustedBySectionContent;
  onChange: (next: TrustedBySectionContent) => void;
}

export const TrustedBySectionEditor: React.FC<TrustedBySectionEditorProps> = ({ value, onChange }) => {
  const updateSlide = (index: number, patch: Partial<TrustedBySlide>) => {
    const slides = value.slides.map((slide, idx) => (idx === index ? { ...slide, ...patch } : slide));
    onChange({ ...value, slides });
  };

  const addSlide = () => {
    if (value.slides.length >= 12) return;
    const id = createUniqueId(
      'slide',
      value.slides.map((s) => s.id)
    );
    const nextSlide: TrustedBySlide = {
      id,
      posterUrl: '/stride-poster.webp',
      title: 'New Milestone Highlight',
      description: 'Describe the partner organization or summit milestone.',
    };
    onChange({ ...value, slides: [...value.slides, nextSlide] });
  };

  const removeSlide = (index: number) => {
    if (value.slides.length <= 1) return;
    onChange({ ...value, slides: value.slides.filter((_, idx) => idx !== index) });
  };

  const reorderSlide = (index: number, direction: -1 | 1) => {
    onChange({ ...value, slides: moveArrayItem(value.slides, index, direction) });
  };

  return (
    <div className="space-y-6">
      <SectionCardHeader
        title="Trusted By Section"
        description="Institutional showcase carousel below the Hero banner."
        visible={value.visible}
        onToggleVisible={(visible) => onChange({ ...value, visible })}
      />

      <TextField
        label="Section Heading"
        value={value.heading}
        maxLength={120}
        onChange={(heading) => onChange({ ...value, heading })}
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-serif font-bold text-[#2D1F23]">
            Slides ({value.slides.length}/12)
          </h3>
          <button
            type="button"
            onClick={addSlide}
            disabled={value.slides.length >= 12}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Slide</span>
          </button>
        </div>

        <div className="space-y-4">
          {value.slides.map((slide, index) => (
            <div
              key={`${slide.id}-${index}`}
              className="p-4 rounded-2xl border border-[#E8DDD7] bg-white space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#63474D]">Slide {index + 1}</span>
                <RepeatableItemControls
                  index={index}
                  total={value.slides.length}
                  minItems={1}
                  itemLabel="slide"
                  onMoveUp={() => reorderSlide(index, -1)}
                  onMoveDown={() => reorderSlide(index, 1)}
                  onRemove={() => removeSlide(index)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                  label="Slide ID (Unique)"
                  value={slide.id}
                  maxLength={80}
                  onChange={(id) => updateSlide(index, { id })}
                />
                <TextField
                  label="Slide Title"
                  value={slide.title}
                  maxLength={200}
                  onChange={(title) => updateSlide(index, { title })}
                />
              </div>

              <LandingImageField
                label="Slide Poster Image"
                value={slide.posterUrl}
                onChange={(posterUrl) => updateSlide(index, { posterUrl })}
              />

              <TextAreaField
                label="Slide Description"
                value={slide.description}
                rows={3}
                maxLength={600}
                onChange={(description) => updateSlide(index, { description })}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
