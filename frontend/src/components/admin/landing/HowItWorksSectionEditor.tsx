import React from 'react';
import { Plus } from 'lucide-react';
import type { HowItWorksSectionContent, HowItWorksStep } from '../../../types/landing';
import {
  RepeatableItemControls,
  SectionCardHeader,
  TextAreaField,
  TextField,
} from './LandingFieldPrimitives';
import { moveArrayItem } from './landingEditorUtils';

interface HowItWorksSectionEditorProps {
  value: HowItWorksSectionContent;
  onChange: (next: HowItWorksSectionContent) => void;
}

export const HowItWorksSectionEditor: React.FC<HowItWorksSectionEditorProps> = ({
  value,
  onChange,
}) => {
  const updateStep = (index: number, patch: Partial<HowItWorksStep>) => {
    const steps = value.steps.map((step, idx) => (idx === index ? { ...step, ...patch } : step));
    onChange({ ...value, steps });
  };

  const addStep = () => {
    if (value.steps.length >= 6) return;
    const nextNum = String(value.steps.length + 1).padStart(2, '0');
    const nextStep: HowItWorksStep = {
      step: nextNum,
      title: 'New Workflow Step',
      subtitle: 'Step Subtitle',
      description: 'Describe what happens in this phase.',
      screenHeader: 'sheeba.et/app',
      badgeText: 'Workflow Step',
    };
    onChange({ ...value, steps: [...value.steps, nextStep] });
  };

  const removeStep = (index: number) => {
    if (value.steps.length <= 1) return;
    onChange({ ...value, steps: value.steps.filter((_, idx) => idx !== index) });
  };

  const reorderStep = (index: number, direction: -1 | 1) => {
    onChange({ ...value, steps: moveArrayItem(value.steps, index, direction) });
  };

  return (
    <div className="space-y-6">
      <SectionCardHeader
        title="How It Works Section"
        description="Step-by-step monitor workflow cards shown mid-page."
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
        maxLength={500}
        onChange={(subtitle) => onChange({ ...value, subtitle })}
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-serif font-bold text-[#2D1F23]">
            Workflow Steps ({value.steps.length}/6)
          </h3>
          <button
            type="button"
            onClick={addStep}
            disabled={value.steps.length >= 6}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Step</span>
          </button>
        </div>

        <div className="space-y-4">
          {value.steps.map((step, index) => (
            <div
              key={`how-step-${index}`}
              className="p-4 rounded-2xl border border-[#E8DDD7] bg-white space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#63474D]">
                  Step {index + 1}: {step.title}
                </span>
                <RepeatableItemControls
                  index={index}
                  total={value.steps.length}
                  minItems={1}
                  itemLabel="step"
                  onMoveUp={() => reorderStep(index, -1)}
                  onMoveDown={() => reorderStep(index, 1)}
                  onRemove={() => removeStep(index)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <TextField
                  label="Step Number"
                  value={step.step}
                  maxLength={10}
                  onChange={(stepNum) => updateStep(index, { step: stepNum })}
                />
                <TextField
                  label="Step Title"
                  value={step.title}
                  maxLength={100}
                  onChange={(title) => updateStep(index, { title })}
                />
                <TextField
                  label="Step Subtitle"
                  value={step.subtitle}
                  maxLength={120}
                  onChange={(subtitle) => updateStep(index, { subtitle })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                  label="Monitor Screen URL Bar"
                  value={step.screenHeader}
                  maxLength={120}
                  onChange={(screenHeader) => updateStep(index, { screenHeader })}
                />
                <TextField
                  label="Badge Label"
                  value={step.badgeText}
                  maxLength={80}
                  onChange={(badgeText) => updateStep(index, { badgeText })}
                />
              </div>

              <TextAreaField
                label="Step Description"
                value={step.description}
                rows={3}
                maxLength={500}
                onChange={(description) => updateStep(index, { description })}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
