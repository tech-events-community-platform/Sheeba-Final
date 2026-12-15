import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Trash2, UploadCloud, X } from 'lucide-react';
import { uploadToCloudinary } from '../../../utils/cloudinary';
import {
  isSafeLandingImageUrl,
  processLandingImageFileUpload,
  type LandingImageUploaderFn,
} from './landingEditorUtils';

interface LandingImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  helperText?: string;
  uploader?: LandingImageUploaderFn;
}

export const LandingImageField: React.FC<LandingImageFieldProps> = ({
  label,
  value,
  onChange,
  helperText,
  uploader = uploadToCloudinary,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  const isUrlValid = !value.trim() ? false : isSafeLandingImageUrl(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);
    try {
      const secureUrl = await processLandingImageFileUpload(file, uploader);
      setPreviewFailed(false);
      onChange(secureUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to upload landing image.';
      setUploadError(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUrlInputChange = (next: string) => {
    setUploadError(null);
    setPreviewFailed(false);
    onChange(next);
  };

  return (
    <div className="space-y-2 p-3.5 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7]">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold text-[#2D1F23]">{label}</label>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#63474D] text-white text-[11px] font-bold hover:bg-[#523a3f] disabled:opacity-50 cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>{isUploading ? 'Uploading...' : value ? 'Replace Image' : 'Upload Image'}</span>
          </button>
          {value && (
            <button
              type="button"
              disabled={isUploading}
              onClick={() => {
                setUploadError(null);
                setPreviewFailed(false);
                onChange('');
              }}
              title="Remove image URL"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-red-200 bg-white text-red-600 text-[11px] font-bold hover:bg-red-50 disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-full sm:w-28 h-20 rounded-xl border border-[#E8DDD7] bg-white overflow-hidden flex items-center justify-center shrink-0">
          {value && isUrlValid && !previewFailed ? (
            <img
              src={value}
              alt={label}
              onError={() => setPreviewFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-[#756366] text-[10px] gap-1 px-2 text-center">
              <ImageIcon className="w-4 h-4 text-[#AA767C]" />
              <span>{value && previewFailed ? 'Preview N/A' : 'No preview'}</span>
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-1.5">
          <input
            type="text"
            value={value}
            onChange={(e) => handleUrlInputChange(e.target.value)}
            placeholder="/asset-name.webp or https://res.cloudinary.com/..."
            maxLength={1000}
            className={`w-full px-3 py-2 bg-white border rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] ${
              !isUrlValid ? 'border-red-300' : 'border-[#E8DDD7]'
            }`}
          />

          {!isUrlValid && (
            <p className="text-[11px] text-red-600">
              Enter a relative asset path (/image.webp) or HTTPS URL. Local data URLs are not accepted.
            </p>
          )}

          {uploadError && (
            <div className="p-2 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-700 flex items-center justify-between gap-2">
              <span>{uploadError}</span>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                className="text-red-500 hover:text-red-700 cursor-pointer shrink-0"
                aria-label="Dismiss upload error"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <p className="text-[10px] text-[#756366]">
            {helperText || 'Uploads securely to sheeba_landing_assets (JPG, PNG, WebP up to 5MB).'}
          </p>
        </div>
      </div>
    </div>
  );
};
