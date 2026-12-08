import React from 'react';
import { UploadCloud, X } from 'lucide-react';

interface PosterUploadFieldProps {
  bannerSource: 'upload' | 'url';
  setBannerSource: (v: 'upload' | 'url') => void;
  posterImageUrl: string;
  onChangeUrl: (url: string) => void;
  isUploadingBanner: boolean;
  bannerUploadError: string | null;
  setBannerUploadError: (v: string | null) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const PosterUploadField: React.FC<PosterUploadFieldProps> = ({
  bannerSource, setBannerSource, posterImageUrl, onChangeUrl, isUploadingBanner,
  bannerUploadError, setBannerUploadError, fileInputRef, onFileUpload,
}) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <label className="block text-xs font-bold text-[#2D1F23]">Poster / Banner</label>
      <div className="flex items-center gap-1 bg-[#FAF7F5] p-1 rounded-xl border border-[#E8DDD7]">
        <button type="button" onClick={() => setBannerSource('upload')} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${bannerSource === 'upload' ? 'bg-[#63474D] text-white shadow-2xs' : 'text-[#756366] hover:text-[#2D1F23]'}`}>Upload from PC</button>
        <button type="button" onClick={() => setBannerSource('url')} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${bannerSource === 'url' ? 'bg-[#63474D] text-white shadow-2xs' : 'text-[#756366] hover:text-[#2D1F23]'}`}>Paste URL</button>
      </div>
    </div>

    {bannerSource === 'upload' ? (
      <div className="space-y-2">
        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={onFileUpload} className="hidden" />
        <div
          onClick={() => !isUploadingBanner && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${isUploadingBanner ? 'border-[#AA767C] bg-[#FAF7F5] opacity-75 cursor-wait' : 'border-[#E8DDD7] bg-[#FAF7F5] hover:border-[#63474D] hover:bg-[#F5ECE8]/50'}`}
        >
          {isUploadingBanner ? (
            <div className="flex flex-col items-center justify-center space-y-2 py-2">
              <div className="w-6 h-6 border-2 border-[#63474D] border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-bold text-[#63474D]">Uploading to Cloudinary...</span>
              <span className="text-[10px] text-[#756366]">Optimizing image and generating secure URL</span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-2 py-1">
              <div className="w-10 h-10 rounded-full bg-[#63474D]/10 text-[#63474D] flex items-center justify-center"><UploadCloud className="w-5 h-5" /></div>
              <div>
                <span className="text-xs font-bold text-[#63474D] block">Click to upload poster from your PC</span>
                <span className="text-[10px] text-[#756366] block mt-0.5">PNG, JPG, or WEBP up to 10MB</span>
              </div>
            </div>
          )}
        </div>

        {bannerUploadError && (
          <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center justify-between">
            <span>{bannerUploadError}</span>
            <button type="button" onClick={() => setBannerUploadError(null)} className="text-red-400 hover:text-red-600 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
          </div>
        )}

        {posterImageUrl && (
          <div className="flex items-center justify-between text-[11px] text-[#756366] px-1">
            <span className="truncate max-w-xs">Current: <strong className="text-[#2D1F23]">{posterImageUrl.substring(0, 45)}...</strong></span>
            <button type="button" onClick={() => fileInputRef.current?.click()} className="text-[#63474D] font-bold hover:underline cursor-pointer">Change Image</button>
          </div>
        )}
      </div>
    ) : (
      <div className="space-y-1">
        <input type="url" placeholder="https://images.unsplash.com/... or Cloudinary URL" value={posterImageUrl} onChange={(e) => onChangeUrl(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        <p className="text-[10px] text-[#756366]">Paste an image link from Unsplash, Cloudinary, or any CDN.</p>
      </div>
    )}
  </div>
);
