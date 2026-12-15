import React from 'react';
import { Plus } from 'lucide-react';
import type { FaqItem, FaqSectionContent } from '../../../types/landing';
import {
  RepeatableItemControls,
  SectionCardHeader,
  TextAreaField,
  TextField,
} from './LandingFieldPrimitives';
import { createUniqueId, moveArrayItem } from './landingEditorUtils';

interface FaqSectionEditorProps {
  value: FaqSectionContent;
  onChange: (next: FaqSectionContent) => void;
}

export const FaqSectionEditor: React.FC<FaqSectionEditorProps> = ({ value, onChange }) => {
  const updateItem = (index: number, patch: Partial<FaqItem>) => {
    const items = value.items.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
    onChange({ ...value, items });
  };

  const addItem = () => {
    if (value.items.length >= 30) return;
    const id = createUniqueId(
      'faq',
      value.items.map((i) => i.id)
    );
    const nextItem: FaqItem = {
      id,
      question: 'New frequently asked question?',
      answer: 'Provide a clear answer for visitors.',
    };
    onChange({ ...value, items: [...value.items, nextItem] });
  };

  const removeItem = (index: number) => {
    if (value.items.length <= 1) return;
    onChange({ ...value, items: value.items.filter((_, idx) => idx !== index) });
  };

  const reorderItem = (index: number, direction: -1 | 1) => {
    onChange({ ...value, items: moveArrayItem(value.items, index, direction) });
  };

  return (
    <div className="space-y-6">
      <SectionCardHeader
        title="Frequently Asked Questions"
        description="Accordion questions and answers displayed near the bottom of the landing page."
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

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-serif font-bold text-[#2D1F23]">
            Questions ({value.items.length}/30)
          </h3>
          <button
            type="button"
            onClick={addItem}
            disabled={value.items.length >= 30}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>

        <div className="space-y-4">
          {value.items.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="p-4 rounded-2xl border border-[#E8DDD7] bg-white space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#63474D]">FAQ {index + 1}</span>
                <RepeatableItemControls
                  index={index}
                  total={value.items.length}
                  minItems={1}
                  itemLabel="FAQ item"
                  onMoveUp={() => reorderItem(index, -1)}
                  onMoveDown={() => reorderItem(index, 1)}
                  onRemove={() => removeItem(index)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <TextField
                  label="Unique ID"
                  value={item.id}
                  maxLength={80}
                  onChange={(id) => updateItem(index, { id })}
                />
                <div className="sm:col-span-2">
                  <TextField
                    label="Question"
                    value={item.question}
                    maxLength={300}
                    onChange={(question) => updateItem(index, { question })}
                  />
                </div>
              </div>

              <TextAreaField
                label="Answer"
                value={item.answer}
                rows={3}
                maxLength={2000}
                onChange={(answer) => updateItem(index, { answer })}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
