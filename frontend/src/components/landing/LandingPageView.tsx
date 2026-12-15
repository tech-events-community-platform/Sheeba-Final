import React from 'react';
import type { LandingPageContent } from '../../types/landing';
import Hero from '../sections/Hero';
import { StrideMilestoneCard } from '../sections/StrideMilestoneCard';
import { SelectedEventsSection } from '../sections/SelectedEventsSection';
import { RoleSpotlightSection } from '../sections/RoleSpotlightSection';
import { HowItWorksSection } from '../sections/HowItWorksSection';
import { LiveTicketSimulatorSection } from '../sections/LiveTicketSimulatorSection';
import { EventDiscoverySection } from '../events/EventDiscoverySection';
import { ContactUsSection } from '../sections/ContactUsSection';
import { FAQSection } from '../sections/FAQSection';
import { Footer } from '../layout/Footer';
import FadeIn from '../FadeIn';

interface LandingPageViewProps {
  content: LandingPageContent;
  showFooter?: boolean;
  previewMode?: boolean;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({
  content,
  showFooter = false,
  previewMode = false,
}) => {
  return (
    <div
      className={`space-y-24 sm:space-y-28 pb-24 overflow-hidden ${
        content.hero.visible ? '' : 'pt-28 sm:pt-32'
      }`}
    >
      {/* 1. HERO SECTION */}
      {content.hero.visible && <Hero content={content.hero} />}

      {/* TRUSTED BY NATIONAL SUMMIT CAROUSEL */}
      {content.trustedBy.visible && (
        <section
          className={`max-w-6xl mx-auto px-4 sm:px-6 relative z-20 ${
            content.hero.visible ? '-mt-6 sm:-mt-8' : ''
          }`}
        >
          <FadeIn direction="up">
            <StrideMilestoneCard content={content.trustedBy} />
          </FadeIn>
        </section>
      )}

      {/* SELECTED EVENTS PORTFOLIO */}
      {content.selectedEvents.visible && <SelectedEventsSection content={content.selectedEvents} />}

      {/* 2. ROLE SPOTLIGHT (FEATURES SECTION - SCREENSHOT 1 ALTERNATING LAYOUT) */}
      {content.roleSpotlight.visible && <RoleSpotlightSection content={content.roleSpotlight} />}

      {/* 3. HOW IT WORKS (SCREENSHOT 2 PC MONITOR STANDS FLOW) */}
      {content.howItWorks.visible && <HowItWorksSection content={content.howItWorks} />}

      {/* 4. LIVE TICKET & BADGE DASHBOARD SIMULATOR */}
      {content.simulator.visible && <LiveTicketSimulatorSection content={content.simulator} />}

      {/* 5. EXPLORE COMMUNITY EVENTS (PUBLICIZED IN SHEEBA) */}
      {content.exploreEvents.visible && (
        <section id="explore-events" className="max-w-6xl mx-auto px-4 sm:px-6">
          <FadeIn direction="up">
            <EventDiscoverySection
              limit={6}
              content={content.exploreEvents}
              disableNavigation={previewMode}
            />
          </FadeIn>
        </section>
      )}

      {/* 6. CONTACT US SECTION (BREVO-POWERED INBOX DISPATCH) */}
      {content.contact.visible && <ContactUsSection id="contact" content={content.contact} />}

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      {content.faq.visible && <FAQSection content={content.faq} />}

      {/* 8. OPTIONAL INLINE FOOTER FOR ADMIN DRAFT PREVIEW */}
      {showFooter && content.footer.visible && <Footer content={content.footer} />}
    </div>
  );
};
