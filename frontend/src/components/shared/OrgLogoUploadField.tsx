import React from 'react';
import { CheckCircle2, Loader2, Upload, X } from 'lucide-react';

interface OrgLogoUploadFieldProps {
  label: string;
  altText: string;
  logoUrl: string;
  isUploading: boolean;
  uploadError: string | null;
  showVerifiedBadge?: boolean;
  onRemove: () => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const OrgLogoUploadField: React.FC<OrgLogoUploadFieldProps> = ({
  label,
  altText,
  logoUrl,
  isUploading,
  uploadError,
  showVerifiedBadge = false,
  onRemove,
  onUpload,
}) => (
  <div>
    <label className="block text-xs font-semibold text-[#2D1F23] mb-1">{label}</label>
    {logoUrl ? (
      <div className={`flex items-center gap-3 ${showVerifiedBadge ? 'p-2' : 'p-2.5'} bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl`}>
        <img
          src={logoUrl}
          alt={altText}
          className="w-10 h-10 rounded-full object-cover border border-[#E8DDD7]"
        />
        {showVerifiedBadge ? (
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[#2D1F23] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>Logo uploaded</span>
            </p>
          </div>
        ) : (
          <span className="text-xs text-[#2D1F23] font-medium flex-1">Logo uploaded</span>
        )}
        <button
          type="button"
          onClick={onRemove}
          className="p-1 text-[#756366] hover:text-red-600 transition-colors cursor-pointer"
          title="Remove logo"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    ) : (
      <label className="flex items-center justify-center gap-2 p-3 bg-[#FAF7F5] hover:bg-[#F2ECE9] border border-dashed border-[#E8DDD7] rounded-xl cursor-pointer transition-all">
        {isUploading ? <Loader2 className="w-4 h-4 animate-spin text-[#63474D]" /> : <Upload className="w-4 h-4 text-[#756366]" />}
        <span className="text-xs font-medium text-[#756366]">
          {isUploading ? 'Uploading logo to Cloudinary...' : 'Click to upload logo from computer'}
        </span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="hidden"
          disabled={isUploading}
          onChange={onUpload}
        />
      </label>
    )}
    {uploadError && <p className="text-[11px] text-red-600 mt-1">{uploadError}</p>}
  </div>
);
