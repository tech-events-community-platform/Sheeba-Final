import React, { useState } from 'react';
import { CheckCircle2, Loader2, Upload, X } from 'lucide-react';
import { uploadToCloudinary } from '../../../utils/cloudinary';

interface VendorLogoFieldProps {
  logoUrl?: string;
  onChangeUrl: (url: string) => void;
  uploadedText?: string;
  allowChangeButton?: boolean;
}

export const VendorLogoField: React.FC<VendorLogoFieldProps> = ({
  logoUrl,
  onChangeUrl,
  uploadedText = 'Logo uploaded to Cloudinary',
  allowChangeButton = false,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Logo file size must not exceed 5MB.');
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const url = await uploadToCloudinary(file, { folder: 'sheeba_exhibitor_logos' });
      onChangeUrl(url);
    } catch (err: any) {
      setError(err.message || 'Failed to upload vendor logo.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <label className="block text-xs font-bold text-[#2D1F23] mb-1">
        Company / Vendor Logo <span className="text-gray-400 font-normal">(PNG, JPG, WebP up to 5MB)</span>
      </label>
      {logoUrl ? (
        <div className="flex items-center gap-3 p-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl">
          <img src={logoUrl} alt="Vendor Logo" className="w-10 h-10 rounded-xl object-contain bg-white border border-[#E8DDD7] p-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold text-[#2D1F23] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">{uploadedText}</span>
            </p>
          </div>
          {allowChangeButton && (
            <label className="text-[11px] text-[#63474D] font-bold hover:underline cursor-pointer flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-black/5 transition-colors">
              {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#63474D]" /> : <span>Change</span>}
              <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" className="hidden" disabled={isUploading} onChange={handleUpload} />
            </label>
          )}
          <button type="button" onClick={() => onChangeUrl('')} className="p-1 text-[#756366] hover:text-red-600 transition-colors cursor-pointer" title="Remove logo">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          <label className="flex items-center justify-center gap-2 p-2.5 bg-[#FAF7F5] hover:bg-[#F2ECE9] border border-dashed border-[#E8DDD7] rounded-xl cursor-pointer transition-all">
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin text-[#63474D]" /> : <Upload className="w-4 h-4 text-[#756366]" />}
            <span className="text-xs font-medium text-[#756366]">{isUploading ? 'Uploading logo to Cloudinary...' : 'Upload Vendor Logo'}</span>
            <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" className="hidden" disabled={isUploading} onChange={handleUpload} />
          </label>
          {error && <p className="text-[11px] text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
};
