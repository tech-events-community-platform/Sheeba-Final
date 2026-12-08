import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Mail, Sparkles } from 'lucide-react';
import { PosterUploadField } from './PosterUploadField';

interface EventCoreDetailsSectionProps {
  isLimitReached: boolean;
  subscription: any | null;
  submitError: string | null;
  setSubmitError: (v: string | null) => void;
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  selectedTypeOption: string;
  customTypeInput: string;
  onTypeChange: (v: string) => void;
  onCustomTypeChange: (v: string) => void;
  errors: Record<string, string>;
  bannerSource: 'upload' | 'url';
  setBannerSource: (v: 'upload' | 'url') => void;
  isUploadingBanner: boolean;
  bannerUploadError: string | null;
  setBannerUploadError: (v: string | null) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const EventCoreDetailsSection: React.FC<EventCoreDetailsSectionProps> = ({
  isLimitReached, subscription, submitError, setSubmitError, formData, setFormData,
  selectedTypeOption, customTypeInput, onTypeChange, onCustomTypeChange, errors,
  bannerSource, setBannerSource, isUploadingBanner, bannerUploadError, setBannerUploadError,
  fileInputRef, onFileUpload,
}) => (
  <>
    {isLimitReached && (
      <div className="p-4 bg-amber-50/90 border-2 border-amber-300 rounded-2xl space-y-3 animate-fade-in text-[#5A3825]">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs leading-relaxed">
            <p className="font-bold text-amber-900 text-sm">Event Creation Limit Reached</p>
            <p className="text-[#3E2519] font-medium">You have reached your event creation limit. Please contact Sheeba to upgrade your plan or purchase additional event credits.</p>
            <p className="text-[#756366]">If you believe this is a mistake, please contact the administrators.</p>
          </div>
        </div>
        <div className="pt-1 flex flex-wrap items-center gap-2">
          <Link to="/contact?category=Plan%20Upgrade&subject=Upgrade%20Event%20Creation%20Limit" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#63474D] text-white rounded-xl text-xs font-semibold hover:bg-[#523a3f] transition-colors shadow-xs">
            <Mail className="w-3.5 h-3.5" />Contact Sheeba Administrators
          </Link>
          <Link to="/organizer" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E8DDD7] text-[#63474D] rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors">Back to Dashboard</Link>
        </div>
      </div>
    )}

    {!isLimitReached && subscription && (
      <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl flex items-center justify-between text-xs text-[#63474D]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#FFA686]" />
          <span>Plan: <strong className="text-[#2D1F23]">{subscription.plan_name || subscription.planName}</strong></span>
          <span className="text-[#AA767C]">•</span>
          <span><strong>{subscription.events_used ?? subscription.eventsUsed ?? 0}</strong> of <strong>{subscription.max_events ?? subscription.maxEvents ?? 1}</strong> events created</span>
        </div>
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-green-100 text-green-800">
          {subscription.remaining_events ?? (Number(subscription.max_events || 1) - Number(subscription.events_used || 0))} credit(s) left
        </span>
      </div>
    )}

    {submitError && (
      <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-2.5 text-xs text-red-600 animate-fade-in">
        <span className="font-bold shrink-0">⚠️ Notice:</span>
        <span className="flex-1 leading-relaxed">{submitError}</span>
        <button type="button" onClick={() => setSubmitError(null)} className="text-red-400 hover:text-red-700 cursor-pointer ml-auto font-bold">✕</button>
      </div>
    )}

    <div className="space-y-4">
      <h2 className="font-serif font-bold text-base text-[#2D1F23]">1. Event Information</h2>
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Event Title *</label>
        <input type="text" placeholder="e.g. Ethiopia Rust & Systems Engineering Workshop" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        {errors.title && <p className="text-[11px] text-red-600 mt-1">{errors.title}</p>}
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap items-start gap-4">
        <div className="w-full sm:w-auto">
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Event Type *</label>
          <select value={selectedTypeOption} onChange={(e) => onTypeChange(e.target.value)} className="w-full sm:w-48 px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] cursor-pointer">
            <option value="meetup">Meetup</option><option value="workshop">Workshop</option><option value="hackathon">Hackathon</option><option value="summit">Summit</option><option value="other">Other (Write your own...)</option>
          </select>
        </div>
        {selectedTypeOption === 'other' && (
          <div className="w-full sm:flex-1 sm:min-w-[200px] animate-fade-in">
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Specify Event Type *</label>
            <input type="text" placeholder="e.g. Conference, Panel, Bootcamp..." value={customTypeInput} onChange={(e) => onCustomTypeChange(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            {errors.customType && <p className="text-[11px] text-red-600 mt-1">{errors.customType}</p>}
          </div>
        )}
        <div className="w-full sm:w-auto">
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Date *</label>
          <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full sm:w-48 px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
          {errors.date && <p className="text-[11px] text-red-600 mt-1">{errors.date}</p>}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-4">
        <div className="w-full sm:w-auto">
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Start Time</label>
          <input type="text" placeholder="09:00 AM" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} className="w-full sm:w-36 px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
        <div className="w-full sm:w-auto">
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">End Time</label>
          <input type="text" placeholder="05:00 PM" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} className="w-full sm:w-36 px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
      </div>

      <PosterUploadField
        bannerSource={bannerSource} setBannerSource={setBannerSource} posterImageUrl={formData.posterImageUrl}
        onChangeUrl={(url) => setFormData({ ...formData, posterImageUrl: url })} isUploadingBanner={isUploadingBanner}
        bannerUploadError={bannerUploadError} setBannerUploadError={setBannerUploadError}
        fileInputRef={fileInputRef} onFileUpload={onFileUpload}
      />

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Location & Venue *</label>
        <input type="text" placeholder="e.g. Bole Innovation Hub, 4th Floor, Addis Ababa" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        {errors.location && <p className="text-[11px] text-red-600 mt-1">{errors.location}</p>}
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Capacity Limit *</label>
        <input type="text" inputMode="numeric" placeholder="e.g. 100" value={formData.capacity === 0 ? '' : formData.capacity} onChange={(e) => { const val = e.target.value.replace(/[^0-9]/g, ''); setFormData({ ...formData, capacity: val === '' ? 0 : parseInt(val, 10) }); }} className="w-full sm:w-36 px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        <p className="text-[10px] text-[#756366] mt-1">Registration automatically closes when capacity is reached.</p>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Description *</label>
        <textarea rows={7} placeholder="Describe agenda, prerequisites, and what attendees will learn..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] resize-y min-h-[160px]" />
        {errors.description && <p className="text-[11px] text-red-600 mt-1">{errors.description}</p>}
      </div>
    </div>
  </>
);
