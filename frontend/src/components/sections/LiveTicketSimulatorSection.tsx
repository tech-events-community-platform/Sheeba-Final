import React, { useState } from 'react';
import { Briefcase, RefreshCw, Ticket, User, Zap } from 'lucide-react';
import { DEFAULT_LANDING_CONTENT } from '../../config/landingDefaults';
import type { SimulatorSectionContent } from '../../types/landing';
import FadeIn from '../FadeIn';
import { SimulatorTicketPreview } from './SimulatorTicketPreview';
import { SimulatorDashboardPreview } from './SimulatorDashboardPreview';

interface LiveTicketSimulatorSectionProps {
  content?: SimulatorSectionContent;
}

export const LiveTicketSimulatorSection: React.FC<LiveTicketSimulatorSectionProps> = ({
  content = DEFAULT_LANDING_CONTENT.simulator,
}) => {
  const [attendeeName, setAttendeeName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [hasSimulated, setHasSimulated] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  const canSimulate = attendeeName.trim().length > 0 && jobTitle.trim().length > 0;
  const eventName = content.sampleEventName;
  const eventDate = content.sampleEventDate;
  const eventVenue = content.sampleEventVenue;

  const cleanName = attendeeName.trim();
  const passCode = `SHB-${(cleanName.replace(/\s+/g, '').slice(0, 3) || 'USR').toUpperCase()}-8921`;
  const qrTokenPayload = `SHEEBA_PASS:${passCode}:${cleanName || 'Attendee'}:${eventName}`;

  const handleSimulate = () => {
    if (!canSimulate) return;
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      setHasSimulated(true);
    }, 350);
  };

  return (
    <section id="simulator" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 scroll-mt-28">
      <FadeIn direction="up">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2D1F23] tracking-tight">
            {content.heading}
          </h2>
          <p className="text-sm sm:text-base text-[#2D1F23] leading-relaxed font-medium">
            {content.subtitle}
          </p>
        </div>
      </FadeIn>

      <FadeIn direction="up">
        <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-full p-2 sm:p-2.5 border border-[#AA767C]/30 shadow-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSimulate();
            }}
            className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3"
          >
            <div className="w-full sm:flex-1 relative">
              <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-[#63474D]">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={attendeeName}
                onChange={(e) => setAttendeeName(e.target.value)}
                placeholder={content.namePlaceholder}
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-gray-200 rounded-xl sm:rounded-full text-xs sm:text-sm font-semibold text-[#2D1F23] placeholder:text-gray-400 placeholder:font-normal focus:border-[#63474D] focus:bg-white outline-none transition-all"
              />
            </div>

            <div className="w-full sm:flex-1 relative">
              <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-[#63474D]">
                <Briefcase className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder={content.rolePlaceholder}
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-gray-200 rounded-xl sm:rounded-full text-xs sm:text-sm font-semibold text-[#2D1F23] placeholder:text-gray-400 placeholder:font-normal focus:border-[#63474D] focus:bg-white outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={!canSimulate || isSimulating}
              className="w-full sm:w-auto px-7 py-2.5 bg-[#63474D] hover:bg-[#523a3f] text-white text-xs sm:text-sm font-bold rounded-xl sm:rounded-full shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isSimulating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#FFA686]" />
                  <span>{content.simulatingLabel}</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-[#FFA686]" />
                  <span>{content.buttonLabel}</span>
                </>
              )}
            </button>
          </form>
        </div>
      </FadeIn>

      {!hasSimulated ? (
        <FadeIn direction="up">
          <div className="max-w-2xl mx-auto text-center py-12 px-6 rounded-3xl border-2 border-dashed border-[#AA767C]/30 bg-white/40 backdrop-blur-xs space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#63474D]/10 flex items-center justify-center text-[#63474D]">
              <Ticket className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#2D1F23]">{content.readyTitle}</h3>
            <p className="text-xs sm:text-sm text-[#2D1F23]/80 font-medium max-w-md mx-auto">
              {content.readyDescription}
            </p>
          </div>
        </FadeIn>
      ) : (
        <FadeIn direction="up">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
            <SimulatorTicketPreview
              eventName={eventName}
              eventDate={eventDate}
              eventVenue={eventVenue}
              attendeeName={attendeeName}
              jobTitle={jobTitle}
              passCode={passCode}
              qrTokenPayload={qrTokenPayload}
            />
            <SimulatorDashboardPreview
              eventName={eventName}
              attendeeName={attendeeName}
              jobTitle={jobTitle}
              passCode={passCode}
              badgeImageUrl={content.badgeImageUrl}
            />
          </div>
        </FadeIn>
      )}
    </section>
  );
};
