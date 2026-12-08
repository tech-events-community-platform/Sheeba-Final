import React from 'react';
import { Image, UploadCloud, X } from 'lucide-react';
import { Button } from '../../ui/Button';

interface EditEventPosterSectionProps {
  bannerSource: 'upload' | 'url';
  setBannerSource: (v: 'upload' | 'url') => void;
  posterImageUrl: string;
  onUrlChange: (url: string) => void;
  isUploadingBanner: boolean;
  bannerUploadError: string | null;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const EditEventPosterSection: React.FC<EditEventPosterSectionProps> = ({
  bannerSource, setBannerSource, posterImageUrl, onUrlChange, isUploadingBanner,
  bannerUploadError, fileInputRef, onFileUpload,
}) => (
  <div className="space-y-3 p-4 bg-[#FAF7F5] rounded-2xl border border-gray-200/70">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <label className="block text-xs font-bold text-[#2D1F23] flex items-center gap-1.5"><Image className="w-4 h-4 text-[#63474D]" /> Poster / Banner Image</label>
      <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-gray-200">
        <button type="button" onClick={() => setBannerSource('upload')} className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${bannerSource === 'upload' ? 'bg-[#63474D] text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900'}`}>Upload from PC</button>
        <button type="button" onClick={() => setBannerSource('url')} className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${bannerSource === 'url' ? 'bg-[#63474D] text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900'}`}>Paste Image URL</button>
      </div>
    </div>

    {bannerSource === 'upload' ? (
      <div className="space-y-2">
        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/jpg" className="hidden" onChange={onFileUpload} />
        <div onClick={() => !isUploadingBanner && fileInputRef.current?.click()} className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-colors ${isUploadingBanner ? 'border-[#63474D] bg-[#63474D]/5' : 'border-gray-300 hover:border-[#63474D] bg-white'}`}>
          {isUploadingBanner ? (
            <div className="flex flex-col items-center gap-2 py-2"><div className="w-5 h-5 border-2 border-[#63474D] border-t-transparent rounded-full animate-spin" /><span className="text-xs font-bold text-[#63474D]">Uploading to Cloudinary...</span></div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 py-2">
              <div className="p-2.5 bg-[#63474D]/10 rounded-full text-[#63474D]"><UploadCloud className="w-5 h-5" /></div>
              <p className="text-xs font-bold text-[#2D1F23]">Click to upload new poster from your PC</p>
              <p className="text-[10px] text-[#756366]">Supports WebP, PNG, JPG (Max 10MB)</p>
            </div>
          )}
        </div>
        {bannerUploadError && <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-xl flex items-center justify-between"><span>{bannerUploadError}</span></div>}
      </div>
    ) : (
      <div className="space-y-1">
        <input type="url" value={posterImageUrl} onChange={(e) => onUrlChange(e.target.value)} placeholder="https://images.unsplash.com/..." className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
      </div>
    )}

    {posterImageUrl && (
      <div className="space-y-1.5 pt-1">
        <span className="text-[11px] font-bold text-[#756366] uppercase tracking-wider block">Poster Live Preview (Wholly visible)</span>
        <div className="w-full h-44 sm:h-52 bg-white rounded-2xl border border-gray-200 p-2 flex items-center justify-center overflow-hidden">
          <img src={posterImageUrl} alt="Event Poster Preview" className="w-full h-full object-contain rounded-xl" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
        </div>
      </div>
    )}
  </div>
);

interface CloudinaryFallbackModalProps {
  open: boolean;
  onClose: () => void;
  tempCloudName: string;
  setTempCloudName: (v: string) => void;
  tempUploadPreset: string;
  setTempUploadPreset: (v: string) => void;
  onSave: () => void;
}

export const CloudinaryFallbackModal: React.FC<CloudinaryFallbackModalProps> = ({
  open, onClose, tempCloudName, setTempCloudName, tempUploadPreset, setTempUploadPreset, onSave,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-60 overflow-y-auto flex items-center justify-center p-4 bg-black/70 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-bold text-base text-[#2D1F23]">Cloudinary Setup</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <p className="text-xs text-[#756366]">Enter your Cloudinary <strong>Cloud Name</strong> and <strong>Unsigned Upload Preset</strong> to upload directly from your PC.</p>
        <div className="space-y-3">
          <div><label className="block text-xs font-bold text-[#2D1F23] mb-1">Cloud Name *</label><input type="text" value={tempCloudName} onChange={(e) => setTempCloudName(e.target.value)} placeholder="e.g. dxyz123" className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs" /></div>
          <div><label className="block text-xs font-bold text-[#2D1F23] mb-1">Upload Preset (Unsigned) *</label><input type="text" value={tempUploadPreset} onChange={(e) => setTempUploadPreset(e.target.value)} placeholder="e.g. sheeba_unsigned" className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs" /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={onSave}>Save Settings</Button>
        </div>
      </div>
    </div>
  );
};
