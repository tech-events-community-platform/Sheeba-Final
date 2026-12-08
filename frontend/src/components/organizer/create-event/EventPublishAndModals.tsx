import React from 'react';
import { Globe, Sparkles, UploadCloud, X } from 'lucide-react';
import { Button } from '../../ui/Button';

interface EventPublishSectionProps {
  isPublicized: boolean;
  setIsPublicized: (v: boolean) => void;
  isSubmitting: boolean;
  isLimitReached: boolean;
}

export const EventPublishSection: React.FC<EventPublishSectionProps> = ({ isPublicized, setIsPublicized, isSubmitting, isLimitReached }) => (
  <>
    <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E8DDD7] shadow-2xs space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2"><Globe className="w-4 h-4 text-[#2A7B5F]" />4. Publicize in Sheeba (Landing Page Discovery)</h3>
          <p className="text-xs text-[#756366] leading-relaxed max-w-lg">
            Turn this toggle on to feature your event under the <strong>Upcoming Events</strong> showcase on Sheeba's landing page. Attendees can discover and register in one click. Your private share link remains live simultaneously.
          </p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1 select-none">
          <input type="checkbox" checked={isPublicized} onChange={(e) => setIsPublicized(e.target.checked)} className="sr-only peer" />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2A7B5F]" />
        </label>
      </div>
      {isPublicized ? (
        <div className="p-3.5 bg-[#EAF4EF] border border-[#2A7B5F]/20 rounded-2xl flex items-center gap-2.5 text-xs text-[#2A7B5F] animate-fade-in font-medium">
          <Sparkles className="w-4 h-4 shrink-0" /><span>Publicized: Upon publishing, this event will be featured in Sheeba Landing Page's Upcoming Events section.</span>
        </div>
      ) : (
        <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl text-xs text-[#756366]">
          <span>Private link: This event will NOT appear in the Landing Page discovery feed. Only people with your direct registration link can sign up.</span>
        </div>
      )}
    </div>

    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-100">
      <span className="text-xs text-[#756366]">
        {isPublicized ? '✨ Ready to publish and showcase on Sheeba Landing Page.' : '🔒 Ready to publish as direct link only.'}
      </span>
      <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} disabled={isSubmitting || isLimitReached} title={isLimitReached ? 'You have reached your event creation limit.' : undefined} className="text-xs sm:text-sm font-semibold px-6 py-2.5 shadow-xs cursor-pointer w-full sm:w-auto">
        {isLimitReached ? 'Event Limit Reached' : 'Publish Event & Generate Share Link'}
      </Button>
    </div>
  </>
);

interface CloudinaryModalProps {
  open: boolean;
  onClose: () => void;
  tempCloudName: string;
  setTempCloudName: (v: string) => void;
  tempUploadPreset: string;
  setTempUploadPreset: (v: string) => void;
  onUsePasteUrl: () => void;
  onSave: () => void;
}

export const CloudinaryConfigModal: React.FC<CloudinaryModalProps> = ({
  open, onClose, tempCloudName, setTempCloudName, tempUploadPreset, setTempUploadPreset, onUsePasteUrl, onSave,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#E8DDD7] shadow-xl space-y-4 animate-fade-in">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center"><UploadCloud className="w-4 h-4" /></div>
            <h3 className="font-serif font-bold text-base text-[#2D1F23]">Connect Cloudinary</h3>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <p className="text-xs text-[#756366] leading-relaxed">
          To upload banner images directly from your PC, enter your Cloudinary <strong>Cloud Name</strong> and <strong>Unsigned Upload Preset</strong>. (Or switch to "Paste URL" if you prefer using image links).
        </p>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Cloud Name *</label>
            <input type="text" placeholder="e.g. dxxxxxx" value={tempCloudName} onChange={(e) => setTempCloudName(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Upload Preset (Unsigned) *</label>
            <input type="text" placeholder="e.g. sheeba_event_posters" value={tempUploadPreset} onChange={(e) => setTempUploadPreset(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onUsePasteUrl}>Use Paste URL</Button>
          <Button type="button" variant="primary" size="sm" onClick={onSave}>Save & Choose Image</Button>
        </div>
      </div>
    </div>
  );
};
