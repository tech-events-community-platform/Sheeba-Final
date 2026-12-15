import React from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Trash2 } from 'lucide-react';
import type { LandingLink } from '../../../types/landing';
import { isSafeDestinationUrl } from './landingEditorUtils';

interface SectionCardHeaderProps {
  title: string;
  description: string;
  visible: boolean;
  onToggleVisible: (visible: boolean) => void;
}

export const SectionCardHeader: React.FC<SectionCardHeaderProps> = ({
  title,
  description,
  visible,
  onToggleVisible,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8DDD7]">
    <div>
      <h2 className="font-serif text-xl font-bold text-[#2D1F23]">{title}</h2>
      <p className="text-xs text-[#756366] mt-0.5">{description}</p>
    </div>
    <button
      type="button"
      onClick={() => onToggleVisible(!visible)}
      aria-pressed={visible}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer shrink-0 ${
        visible
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
          : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
      }`}
    >
      {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
      <span>{visible ? 'Section Visible' : 'Section Hidden'}</span>
    </button>
  </div>
);

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  helperText?: string;
  error?: string | null;
  type?: 'text' | 'email';
}

export const TextField: React.FC<TextFieldProps> = ({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  helperText,
  error,
  type = 'text',
}) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between gap-2">
      <label className="block text-xs font-bold text-[#2D1F23]">{label}</label>
      {maxLength !== undefined && (
        <span className="text-[10px] text-[#756366]">
          {value.length}/{maxLength}
        </span>
      )}
    </div>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      className={`w-full px-3.5 py-2 bg-[#FAF7F5] border rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] ${
        error ? 'border-red-300' : 'border-[#E8DDD7]'
      }`}
    />
    {error ? (
      <p className="text-[11px] text-red-600">{error}</p>
    ) : helperText ? (
      <p className="text-[10px] text-[#756366]">{helperText}</p>
    ) : null}
  </div>
);

interface TextAreaFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
}

export const TextAreaField: React.FC<TextAreaFieldProps> = ({
  label,
  value,
  onChange,
  rows = 3,
  maxLength,
  placeholder,
}) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between gap-2">
      <label className="block text-xs font-bold text-[#2D1F23]">{label}</label>
      {maxLength !== undefined && (
        <span className="text-[10px] text-[#756366]">
          {value.length}/{maxLength}
        </span>
      )}
    </div>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      maxLength={maxLength}
      placeholder={placeholder}
      className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
    />
  </div>
);

interface LinkFieldsProps {
  title: string;
  link: LandingLink;
  onChange: (next: LandingLink) => void;
}

export const LinkFields: React.FC<LinkFieldsProps> = ({ title, link, onChange }) => {
  const urlValid = isSafeDestinationUrl(link.url);
  return (
    <div className="p-3.5 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] space-y-2.5">
      <p className="text-xs font-bold text-[#63474D]">{title}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <TextField
          label="Button Label"
          value={link.label}
          maxLength={100}
          onChange={(label) => onChange({ ...link, label })}
        />
        <TextField
          label="Destination URL"
          value={link.url}
          maxLength={500}
          placeholder="/register, #contact, or https://..."
          error={
            !urlValid
              ? 'Must be /relative path, #section anchor, or HTTPS URL without spaces/backslashes.'
              : null
          }
          onChange={(url) => onChange({ ...link, url })}
        />
      </div>
    </div>
  );
};

interface RepeatableItemControlsProps {
  index: number;
  total: number;
  minItems?: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  itemLabel?: string;
}

export const RepeatableItemControls: React.FC<RepeatableItemControlsProps> = ({
  index,
  total,
  minItems = 1,
  onMoveUp,
  onMoveDown,
  onRemove,
  itemLabel = 'item',
}) => (
  <div className="flex items-center gap-1">
    <button
      type="button"
      onClick={onMoveUp}
      disabled={index === 0}
      title={`Move ${itemLabel} up`}
      aria-label={`Move ${itemLabel} ${index + 1} up`}
      className="p-1.5 rounded-lg border border-[#E8DDD7] bg-white text-[#63474D] hover:bg-[#FAF7F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
    >
      <ArrowUp className="w-3.5 h-3.5" />
    </button>
    <button
      type="button"
      onClick={onMoveDown}
      disabled={index >= total - 1}
      title={`Move ${itemLabel} down`}
      aria-label={`Move ${itemLabel} ${index + 1} down`}
      className="p-1.5 rounded-lg border border-[#E8DDD7] bg-white text-[#63474D] hover:bg-[#FAF7F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
    >
      <ArrowDown className="w-3.5 h-3.5" />
    </button>
    <button
      type="button"
      onClick={onRemove}
      disabled={total <= minItems}
      title={total <= minItems ? `At least ${minItems} ${itemLabel} required` : `Remove ${itemLabel}`}
      aria-label={`Remove ${itemLabel} ${index + 1}`}
      className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  </div>
);
