import React from 'react';
import { AdmissionsPricingSection } from '../../components/organizer/create-event/AdmissionsPricingSection';
import { CreateEventSuccessView } from '../../components/organizer/create-event/CreateEventSuccessView';
import { EventCoreDetailsSection } from '../../components/organizer/create-event/EventCoreDetailsSection';
import { EventLogisticsToggles } from '../../components/organizer/create-event/EventLogisticsToggles';
import { CloudinaryConfigModal, EventPublishSection } from '../../components/organizer/create-event/EventPublishAndModals';
import { EventQuestionsBuilderSection } from '../../components/organizer/create-event/EventQuestionsBuilderSection';
import { useCreateEvent } from '../../components/organizer/create-event/useCreateEvent';

export const CreateEventPage: React.FC = () => {
  const c = useCreateEvent();

  if (c.createdEvent) {
    return <CreateEventSuccessView createdEvent={c.createdEvent} copiedLink={c.copiedLink} onCopyShareLink={c.handleCopyShareLink} />;
  }

  return (
    <div className="w-full space-y-8 pb-20">
      <div className="space-y-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">Create Event</h1>
        <p className="text-xs text-[#756366]">Define event details, registration questions, and capacity. The system generates a shareable registration link.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        <form onSubmit={c.handleSubmit} className="lg:col-span-7 xl:col-span-7 space-y-8 max-w-xl">
          <EventCoreDetailsSection
            isLimitReached={c.isLimitReached} subscription={c.subscription} submitError={c.submitError} setSubmitError={c.setSubmitError}
            formData={c.formData} setFormData={c.setFormData} selectedTypeOption={c.selectedTypeOption} customTypeInput={c.customTypeInput}
            onTypeChange={c.handleTypeChange} onCustomTypeChange={c.handleCustomTypeChange} errors={c.errors}
            bannerSource={c.bannerSource} setBannerSource={c.setBannerSource} isUploadingBanner={c.isUploadingBanner}
            bannerUploadError={c.bannerUploadError} setBannerUploadError={c.setBannerUploadError} fileInputRef={c.fileInputRef} onFileUpload={c.handleFileUpload}
          />

          <AdmissionsPricingSection
            isPaid={c.formData.isPaid} setIsPaid={(v) => c.setFormData((p) => ({ ...p, isPaid: v }))}
            ticketPrice={c.formData.ticketPrice} setTicketPrice={(v) => c.setFormData((p) => ({ ...p, ticketPrice: v }))}
            paymentMethods={c.paymentMethods} onAddPaymentMethod={c.handleAddPaymentMethod}
            onUpdatePaymentMethod={c.handleUpdatePaymentMethod} onRemovePaymentMethod={c.handleRemovePaymentMethod} errors={c.errors}
          >
            <EventLogisticsToggles
              requiresApproval={c.formData.requiresApproval} setRequiresApproval={(v) => c.setFormData((p) => ({ ...p, requiresApproval: v }))}
              requiresScanners={c.requiresScanners} setRequiresScanners={c.setRequiresScanners} scannerEmails={c.scannerEmails}
              onAddScannerEmail={c.handleAddScannerEmail} onUpdateScannerEmail={c.handleUpdateScannerEmail}
              onRemoveScannerEmail={c.handleRemoveScannerEmail} requestExhibitors={c.requestExhibitors} setRequestExhibitors={c.setRequestExhibitors}
            />
          </AdmissionsPricingSection>

          <EventQuestionsBuilderSection
            includeDefaultQuestions={c.includeDefaultQuestions} onToggleDefaultQuestions={c.handleToggleDefaultQuestions}
            questions={c.questions} onAddQuestion={c.handleAddQuestion} onRemoveQuestion={c.handleRemoveQuestion}
            onTextChange={c.handleQuestionTextChange} onTypeChange={c.handleQuestionTypeChange} onRequiredChange={c.handleQuestionRequiredChange}
            onAddOption={c.handleAddOption} onOptionChange={c.handleOptionChange} onRemoveOption={c.handleRemoveOption}
          />

          <EventPublishSection
            isPublicized={c.formData.isPublicized} setIsPublicized={(v) => c.setFormData((p) => ({ ...p, isPublicized: v }))}
            isSubmitting={c.isSubmitting} isLimitReached={c.isLimitReached}
          />
        </form>

        <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-20 space-y-2">
          {c.formData.posterImageUrl ? (
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#756366] uppercase tracking-wider block">Poster Preview</span>
              <div className="w-full max-w-sm rounded-2xl shadow-md bg-[#FAF7F5] border border-gray-200/80 p-2 flex items-center justify-center overflow-hidden max-h-[480px]">
                <img src={c.formData.posterImageUrl} alt="Poster preview" className="w-full h-auto max-h-[460px] object-contain rounded-xl" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <CloudinaryConfigModal
        open={c.showCloudinaryConfigModal} onClose={() => c.setShowCloudinaryConfigModal(false)}
        tempCloudName={c.tempCloudName} setTempCloudName={c.setTempCloudName}
        tempUploadPreset={c.tempUploadPreset} setTempUploadPreset={c.setTempUploadPreset}
        onUsePasteUrl={() => { c.setShowCloudinaryConfigModal(false); c.setBannerSource('url'); }}
        onSave={c.handleSaveCloudinaryConfig}
      />
    </div>
  );
};
