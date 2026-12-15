import React, { useEffect, useState } from 'react';
import { AlertCircle, Plus, X } from 'lucide-react';
import type { SelectedEventItem } from '../../../types/landing';
import {
  RepeatableItemControls,
  TextAreaField,
  TextField,
} from './LandingFieldPrimitives';
import { LandingImageField } from './LandingImageField';
import { moveArrayItem, validateSelectedEventItem } from './landingEditorUtils';

interface SelectedEventCardModalProps {
  isOpen: boolean;
  mode: 'add' | 'edit';
  initialItem: SelectedEventItem;
  existingItems: SelectedEventItem[];
  editingIndex: number | null;
  onCancel: () => void;
  onSave: (item: SelectedEventItem) => void;
}

export const SelectedEventCardModal: React.FC<SelectedEventCardModalProps> = ({
  isOpen,
  mode,
  initialItem,
  existingItems,
  editingIndex,
  onCancel,
  onSave,
}) => {
  const [draftItem, setDraftItem] = useState<SelectedEventItem>(() =>
    structuredClone(initialItem)
  );
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const updateField = (patch: Partial<SelectedEventItem>) => {
    setDraftItem((prev) => ({ ...prev, ...patch }));
    if (errors.length > 0) setErrors([]);
  };

  const addGalleryImage = () => {
    if (draftItem.images.length >= 10) return;
    updateField({
      images: [...draftItem.images, draftItem.imageUrl.trim() || '/mint.webp'],
    });
  };

  const updateGalleryImage = (imgIndex: number, url: string) => {
    const images = draftItem.images.map((img, idx) => (idx === imgIndex ? url : img));
    updateField({ images });
  };

  const removeGalleryImage = (imgIndex: number) => {
    if (draftItem.images.length <= 1) return;
    updateField({
      images: draftItem.images.filter((_, idx) => idx !== imgIndex),
    });
  };

  const reorderGalleryImage = (imgIndex: number, direction: -1 | 1) => {
    updateField({ images: moveArrayItem(draftItem.images, imgIndex, direction) });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateSelectedEventItem(
      draftItem,
      existingItems,
      mode === 'edit' ? editingIndex : null
    );
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      ...draftItem,
      id: draftItem.id.trim(),
      category: draftItem.category.trim(),
      title: draftItem.title.trim(),
      description: draftItem.description.trim(),
      imageUrl: draftItem.imageUrl.trim(),
      images: draftItem.images.map((img) => img.trim()),
      imagePosition: draftItem.imagePosition?.trim() || undefined,
    });
  };

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'add' ? 'Add Selected Event Card' : 'Edit Selected Event Card'}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-[#E8DDD7]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#E8DDD7] bg-[#FAF7F5] shrink-0">
          <div>
            <h3 className="font-serif font-bold text-lg text-[#2D1F23]">
              {mode === 'add' ? 'Add Selected Event Card' : 'Edit Selected Event Card'}
            </h3>
            <p className="text-[11px] text-[#756366] mt-0.5">
              Changes apply to your local draft when saved.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 text-[#756366] hover:text-[#2D1F23] rounded-lg hover:bg-[#F4EFEB] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {errors.length > 0 && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Please fix the following before saving:</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {errors.map((err, idx) => (
                  <li key={`${err}-${idx}`}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              label="Unique ID"
              value={draftItem.id}
              maxLength={80}
              onChange={(id) => updateField({ id })}
            />
            <TextField
              label="Category Label"
              value={draftItem.category}
              maxLength={100}
              onChange={(category) => updateField({ category })}
            />
            <TextField
              label="Image Crop / Position Class"
              value={draftItem.imagePosition || ''}
              maxLength={60}
              placeholder="object-center or object-[center_42%]"
              onChange={(imagePosition) =>
                updateField({ imagePosition: imagePosition || undefined })
              }
            />
          </div>

          <TextField
            label="Event Title"
            value={draftItem.title}
            maxLength={140}
            onChange={(title) => updateField({ title })}
          />

          <TextAreaField
            label="Description"
            value={draftItem.description}
            rows={3}
            maxLength={500}
            onChange={(description) => updateField({ description })}
          />

          <LandingImageField
            label="Card Cover Image"
            value={draftItem.imageUrl}
            onChange={(imageUrl) => updateField({ imageUrl })}
          />

          <div className="space-y-3 pt-2 border-t border-[#E8DDD7]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#2D1F23]">
                Lightbox Gallery Images ({draftItem.images.length}/10)
              </span>
              <button
                type="button"
                onClick={addGalleryImage}
                disabled={draftItem.images.length >= 10}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF7F5] border border-[#E8DDD7] text-[#63474D] text-[11px] font-bold hover:bg-[#F4EFEB] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Photo</span>
              </button>
            </div>

            {draftItem.images.map((imgUrl, imgIndex) => (
              <div key={`modal-gallery-${imgIndex}`} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#756366]">
                    Gallery Image {imgIndex + 1}
                  </span>
                  <RepeatableItemControls
                    index={imgIndex}
                    total={draftItem.images.length}
                    minItems={1}
                    itemLabel="photo"
                    onMoveUp={() => reorderGalleryImage(imgIndex, -1)}
                    onMoveDown={() => reorderGalleryImage(imgIndex, 1)}
                    onRemove={() => removeGalleryImage(imgIndex)}
                  />
                </div>
                <LandingImageField
                  label={`Photo ${imgIndex + 1}`}
                  value={imgUrl}
                  onChange={(url) => updateGalleryImage(imgIndex, url)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-[#E8DDD7] bg-[#FAF7F5] flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#E8DDD7] bg-white text-xs font-bold text-[#756366] hover:text-[#2D1F23] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] cursor-pointer"
          >
            {mode === 'add' ? 'Add Event Card' : 'Save Card Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
