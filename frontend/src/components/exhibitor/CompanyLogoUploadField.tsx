import React from 'react';
import { CheckCircle2, Image, Loader2, Upload, X } from 'lucide-react';

interface CompanyLogoUploadFieldProps {
  companyLogo: string;
  isUploading: boolean;
  uploadError: string | null;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  variant?: 'compact' | 'settings';
}

export const CompanyLogoUploadField: React.FC<CompanyLogoUploadFieldProps> = ({
  companyLogo,
  isUploading,
  uploadError,
  onUpload,
  onRemove,
  variant = 'compact',
}) => {
  const isSettings = variant === 'settings';

  return (
    <div>
      <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 flex items-center gap-1.5">
        {isSettings && <Image className="w-3.5 h-3.5 text-[#63474D]" />}
        <span>Company Logo</span>
        {!isSettings && <span className="text-red-500 font-bold">*</span>}
        <span className={`text-gray-400 font-normal ${isSettings ? 'lowercase' : ''}`}>
          (PNG, JPG, WebP up to 5MB)
        </span>
      </label>

      {companyLogo ? (
        isSettings ? (
          <div className="flex items-center gap-3.5 p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl">
            <img
              src={companyLogo}
              alt="Company Logo Preview"
              onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              className="w-14 h-14 object-contain rounded-xl border border-[#E8DDD7] bg-white p-1 shadow-2xs shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#2D1F23] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /><span>Company Logo Attached</span>
              </p>
              <div className="mt-2 flex items-center gap-2">
                <label className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#63474D] bg-white border border-[#E8DDD7] rounded-lg hover:bg-stone-50 cursor-pointer transition-colors shadow-2xs">
                  {isUploading ? <Loader2 className="w-3 h-3 animate-spin text-[#63474D]" /> : <Upload className="w-3 h-3" />}
                  <span>{isUploading ? 'Uploading...' : 'Change Logo'}</span>
                  <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" className="hidden" disabled={isUploading} onChange={onUpload} />
                </label>
                <button type="button" onClick={onRemove} className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer transition-colors shadow-2xs">
                  <X className="w-3 h-3" /><span>Remove</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 p-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl">
            <img src={companyLogo} alt="Company Logo" className="w-10 h-10 rounded-xl object-contain bg-white border border-[#E8DDD7] p-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-[#2D1F23] flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" /><span className="truncate">Logo uploaded successfully</span>
              </p>
            </div>
            <button type="button" onClick={onRemove} className="p-1 text-[#756366] hover:text-red-600 transition-colors cursor-pointer" title="Remove logo">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )
      ) : (
        <div className="space-y-1.5">
          <label className={`flex items-center justify-center gap-2 ${isSettings ? 'p-4 rounded-2xl' : 'p-2.5 rounded-xl'} bg-[#FAF7F5] hover:bg-[#F2ECE9] border border-dashed border-[#E8DDD7] cursor-pointer transition-all`}>
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin text-[#63474D]" /> : <Upload className={`w-4 h-4 ${isSettings ? 'text-gray-500' : 'text-[#756366]'}`} />}
            <span className={`text-xs font-medium ${isSettings ? 'text-gray-600' : 'text-[#756366]'}`}>
              {isUploading ? 'Uploading logo to Cloudinary...' : isSettings ? 'Click to upload company logo from your computer' : 'Upload company logo *'}
            </span>
            <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" className="hidden" disabled={isUploading} onChange={onUpload} />
          </label>
          {uploadError && <p className="text-[11px] text-red-600">{uploadError}</p>}
        </div>
      )}
    </div>
  );
};
