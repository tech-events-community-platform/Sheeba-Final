import React from 'react';
import { AlertCircle, CheckCircle2, FileText, X } from 'lucide-react';
import type { Event } from '../../types/event';
import { Button } from '../ui/Button';
import { useEditEventForm } from './edit-event/useEditEventForm';
import { EditEventBasicFields } from './edit-event/EditEventBasicFields';
import { EditEventSettingsFields } from './edit-event/EditEventSettingsFields';
import { CloudinaryFallbackModal, EditEventPosterSection } from './edit-event/EditEventPosterSection';

interface EditEventModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onEventUpdated: (updatedEvent: Event) => void;
}

export const EditEventModal: React.FC<EditEventModalProps> = ({ event, isOpen, onClose, onEventUpdated }) => {
  const s = useEditEventForm(event, isOpen, onClose, onEventUpdated);
  if (!isOpen || !event) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-3xl w-full p-5 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 max-h-[92vh] flex flex-col">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-gray-100 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-[#63474D]/10 text-[#63474D] rounded-xl"><FileText className="w-5 h-5" /></span>
              <h2 className="font-serif font-bold text-lg sm:text-xl text-[#2D1F23]">Edit Form (Event Details & Poster)</h2>
            </div>
            <p className="text-xs text-[#756366] mt-0.5">Updates made here immediately reflect on your public generated shareable link.</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <form id="edit-event-form" onSubmit={s.handleSubmit} className="flex-1 overflow-y-auto pr-1.5 space-y-5">
          <EditEventBasicFields formData={s.formData} setFormData={s.setFormData} />
          <EditEventSettingsFields
            formData={s.formData} setFormData={s.setFormData} paymentMethods={s.paymentMethods}
            onAddPaymentMethod={s.handleAddPaymentMethod} onRemovePaymentMethod={s.handleRemovePaymentMethod} onUpdatePaymentMethod={s.handleUpdatePaymentMethod}
          />
          <EditEventPosterSection
            bannerSource={s.bannerSource} setBannerSource={s.setBannerSource} posterImageUrl={s.formData.posterImageUrl}
            onUrlChange={(url) => s.setFormData({ ...s.formData, posterImageUrl: url })} isUploadingBanner={s.isUploadingBanner}
            bannerUploadError={s.bannerUploadError} fileInputRef={s.fileInputRef} onFileUpload={s.handleFileUpload}
          />
        </form>

        <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          {s.errorMsg ? (
            <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2 flex-1 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" /><span>{s.errorMsg}</span>
            </div>
          ) : s.successMsg ? (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 flex-1 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" /><span>{s.successMsg}</span>
            </div>
          ) : <div className="hidden sm:block flex-1" />}

          <div className="flex items-center justify-end gap-3 shrink-0">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={s.isSubmitting} className="cursor-pointer">Cancel</Button>
            <Button type="submit" form="edit-event-form" variant="primary" size="sm" disabled={s.isSubmitting} className="px-6 cursor-pointer">
              {s.isSubmitting ? <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Updating...</span></span> : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>

      <CloudinaryFallbackModal
        open={s.showCloudinaryConfig} onClose={() => s.setShowCloudinaryConfig(false)}
        tempCloudName={s.tempCloudName} setTempCloudName={s.setTempCloudName}
        tempUploadPreset={s.tempUploadPreset} setTempUploadPreset={s.setTempUploadPreset} onSave={s.handleSaveCloudinaryConfig}
      />
    </div>
  );
};
