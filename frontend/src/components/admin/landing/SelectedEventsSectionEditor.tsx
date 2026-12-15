import React, { useState } from 'react';
import { Image as ImageIcon, Pencil, Plus } from 'lucide-react';
import type { SelectedEventItem, SelectedEventsSectionContent } from '../../../types/landing';
import {
  RepeatableItemControls,
  SectionCardHeader,
  TextAreaField,
  TextField,
} from './LandingFieldPrimitives';
import { SelectedEventCardModal } from './SelectedEventCardModal';
import { createUniqueId, isSafeLandingImageUrl, moveArrayItem } from './landingEditorUtils';

interface SelectedEventsSectionEditorProps {
  value: SelectedEventsSectionContent;
  onChange: (next: SelectedEventsSectionContent) => void;
}

type ModalState =
  | { mode: 'add'; initialItem: SelectedEventItem; editingIndex: null }
  | { mode: 'edit'; initialItem: SelectedEventItem; editingIndex: number }
  | null;

export const SelectedEventsSectionEditor: React.FC<SelectedEventsSectionEditorProps> = ({
  value,
  onChange,
}) => {
  const [modalState, setModalState] = useState<ModalState>(null);

  const openAddModal = () => {
    if (value.items.length >= 12) return;
    const id = createUniqueId(
      'event',
      value.items.map((i) => i.id)
    );
    setModalState({
      mode: 'add',
      editingIndex: null,
      initialItem: {
        id,
        imageUrl: '/mint.webp',
        images: ['/mint.webp'],
        category: 'COMMUNITY & SOCIAL IMPACT',
        title: 'New Highlighted Event',
        description: 'Describe the event milestone, partners, and verified turnout.',
        imagePosition: 'object-center',
      },
    });
  };

  const openEditModal = (index: number) => {
    const target = value.items[index];
    if (!target) return;
    setModalState({
      mode: 'edit',
      editingIndex: index,
      initialItem: structuredClone(target),
    });
  };

  const handleSaveModalItem = (savedItem: SelectedEventItem) => {
    if (!modalState) return;
    if (modalState.mode === 'add') {
      if (value.items.length >= 12) return;
      onChange({ ...value, items: [...value.items, savedItem] });
    } else {
      const items = value.items.map((item, idx) =>
        idx === modalState.editingIndex ? savedItem : item
      );
      onChange({ ...value, items });
    }
    setModalState(null);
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
        title="Selected Events Portfolio"
        description="Curated portfolio cards and lightbox gallery showcased on the landing page."
        visible={value.visible}
        onToggleVisible={(visible) => onChange({ ...value, visible })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Section Heading"
          value={value.heading}
          maxLength={160}
          onChange={(heading) => onChange({ ...value, heading })}
        />
        <TextField
          label="View Photo Overlay Label"
          value={value.viewPhotoLabel}
          maxLength={60}
          onChange={(viewPhotoLabel) => onChange({ ...value, viewPhotoLabel })}
        />
      </div>

      <TextAreaField
        label="Section Subtitle"
        value={value.subtitle}
        rows={2}
        maxLength={500}
        onChange={(subtitle) => onChange({ ...value, subtitle })}
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-serif font-bold text-[#2D1F23]">
            Portfolio Items ({value.items.length}/12)
          </h3>
          <button
            type="button"
            onClick={openAddModal}
            disabled={value.items.length >= 12}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event Card</span>
          </button>
        </div>

        <div className="space-y-3">
          {value.items.map((item, index) => {
            const validThumb = isSafeLandingImageUrl(item.imageUrl);
            return (
              <div
                key={`${item.id}-${index}`}
                className="p-4 rounded-2xl border border-[#E8DDD7] bg-[#FAF7F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="w-20 h-16 rounded-xl border border-[#E8DDD7] bg-white overflow-hidden flex items-center justify-center shrink-0">
                    {validThumb ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title || item.id}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-[#AA767C]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-[#E8DDD7] text-[#63474D]">
                        {item.category || 'Uncategorized'}
                      </span>
                      <span className="text-[10px] font-mono text-[#756366]">
                        #{index + 1} · {item.id}
                      </span>
                      <span className="text-[10px] text-[#756366]">
                        {item.images.length} {item.images.length === 1 ? 'photo' : 'photos'}
                      </span>
                    </div>

                    <h4 className="font-serif text-sm font-bold text-[#2D1F23] truncate">
                      {item.title || 'Untitled Event'}
                    </h4>
                    <p className="text-xs text-[#756366] line-clamp-2">{item.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(index)}
                    aria-label={`Edit event ${index + 1}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8DDD7] bg-white hover:bg-[#F4EFEB] text-[#63474D] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <RepeatableItemControls
                    index={index}
                    total={value.items.length}
                    minItems={1}
                    itemLabel="event"
                    onMoveUp={() => reorderItem(index, -1)}
                    onMoveDown={() => reorderItem(index, 1)}
                    onRemove={() => removeItem(index)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {modalState && (
        <SelectedEventCardModal
          key={`${modalState.mode}-${modalState.editingIndex ?? 'new'}-${modalState.initialItem.id}`}
          isOpen={true}
          mode={modalState.mode}
          initialItem={modalState.initialItem}
          existingItems={value.items}
          editingIndex={modalState.editingIndex}
          onCancel={() => setModalState(null)}
          onSave={handleSaveModalItem}
        />
      )}
    </div>
  );
};
