
import React from 'react';
import FadeIn from '../FadeIn';
import { Award, Users, CalendarCheck, ArrowRight, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEFAULT_LANDING_CONTENT } from '../../config/landingDefaults';
import type { LandingLink, RoleSpotlightItem, RoleSpotlightSectionContent } from '../../types/landing';

interface RoleSpotlightSectionProps {
  content?: RoleSpotlightSectionContent;
}

const isExternal = (url: string) => /^https?:\/\//i.test(url);

const renderLink = (link: LandingLink, className: string, showArrow = true) => {
  const inner = (
    <>
      <span>{link.label}</span>
      {showArrow && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
    </>
  );

  return isExternal(link.url) ? (
    <a key={`${link.label}-${link.url}`} href={link.url} target="_blank" rel="noopener noreferrer" className={className}>
      {inner}
    </a>
  ) : (
    <Link key={`${link.label}-${link.url}`} to={link.url} className={className}>
      {inner}
    </Link>
  );
};

export const RoleSpotlightSection: React.FC<RoleSpotlightSectionProps> = ({
  content = DEFAULT_LANDING_CONTENT.roleSpotlight,
}) => {
  const roleRows: Array<{
    key: string;
    id?: string;
    item: RoleSpotlightItem;
    icon: React.ReactNode;
    pillClass: string;
    imageFirst: boolean;
    buttonMode: 'inline' | 'buttons';
  }> = [
    {
      key: 'attendees',
      item: content.roles.attendees,
      icon: <Users className="w-3.5 h-3.5" />,
      pillClass: 'bg-[#FFA686]/20 text-[#63474D]',
      imageFirst: false,
      buttonMode: 'inline' as const,
    },
    {
      key: 'organizers',
      item: content.roles.organizers,
      icon: <CalendarCheck className="w-3.5 h-3.5" />,
      pillClass: 'bg-[#63474D]/10 text-[#63474D]',
      imageFirst: true,
      buttonMode: 'inline' as const,
    },
    {
      key: 'sponsors',
      item: content.roles.sponsors,
      icon: <Award className="w-3.5 h-3.5" />,
      pillClass: 'bg-[#FFA686]/20 text-[#63474D]',
      imageFirst: false,
      buttonMode: 'inline' as const,
    },
    {
      key: 'exhibitors',
      id: 'exhibitors',
      item: content.roles.exhibitors,
      icon: <Store className="w-3.5 h-3.5" />,
      pillClass: 'bg-[#63474D]/10 text-[#63474D]',
      imageFirst: true,
      buttonMode: 'buttons' as const,
    },
  ].filter((row) => row.item.visible);

  if (roleRows.length === 0) return null;

  return (
    <section
      id="features"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 lg:space-y-20 scroll-mt-28"
    >
      {/* Section Header */}
      <FadeIn direction="up">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#63474D]/10 text-[#63474D] text-xs font-bold uppercase tracking-wider">
            <span>{content.badgeText}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2D1F23] tracking-tight">
            {content.heading}
          </h2>

          <p className="text-sm sm:text-base text-[#2D1F23] leading-relaxed font-medium">
            {content.subtitle}
          </p>
        </div>
      </FadeIn>

      {/* Alternating Layout */}
      <div className="space-y-16 lg:space-y-24">
        {roleRows.map((row) => {
          const textBlock = (
            <FadeIn direction={row.imageFirst ? 'left' : 'right'} className={row.imageFirst ? 'order-1 md:order-2' : undefined}>
              <div className="space-y-4">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${row.pillClass} text-xs font-bold uppercase tracking-wider`}>
                  {row.icon}
                  <span>{row.item.badgeLabel}</span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1F23]">
                  {row.item.title}
                </h3>

                <p className="text-sm sm:text-base text-[#2D1F23] leading-relaxed font-medium">
                  {row.item.description}
                </p>

                {row.buttonMode === 'inline' ? (
                  <div className="pt-2 flex flex-wrap gap-4">
                    {row.item.ctas.map((cta) =>
                      renderLink(
                        cta,
                        'inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#63474D] hover:text-[#4E373C] group'
                      )
                    )}
                  </div>
                ) : (
                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    {row.item.ctas.map((cta, idx) =>
                      idx === 0
                        ? renderLink(
                            cta,
                            'inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#63474D] hover:bg-[#4E373C] text-white font-bold text-xs sm:text-sm shadow-md transition-all group',
                            true
                          )
                        : renderLink(
                            cta,
                            'inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-gray-50 border border-[#E8DDD7] text-[#2D1F23] font-bold text-xs sm:text-sm transition-all',
                            false
                          )
                    )}
                  </div>
                )}
              </div>
            </FadeIn>
          );

          const imageBlock = (
            <FadeIn direction={row.imageFirst ? 'right' : 'left'} className={row.imageFirst ? 'order-2 md:order-1' : undefined}>
              <div className={`flex justify-center ${row.imageFirst ? 'md:justify-start' : 'md:justify-end'}`}>
                <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-gray-200/80 shadow-lg hover:shadow-2xl transition-all duration-300 max-w-lg w-full bg-white">
                  <img
                    src={row.item.imageUrl}
                    alt={row.item.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </FadeIn>
          );

          return (
            <div
              key={row.key}
              id={row.id}
              className={`grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16 items-center ${row.id ? 'scroll-mt-28' : ''}`}
            >
              {row.imageFirst ? (
                <>
                  {imageBlock}
                  {textBlock}
                </>
              ) : (
                <>
                  {textBlock}
                  {imageBlock}
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
