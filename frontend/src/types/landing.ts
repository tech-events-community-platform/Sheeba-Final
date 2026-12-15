export interface LandingLink {
  label: string;
  url: string;
}

export interface HeroSectionContent {
  visible: boolean;
  backgroundImageUrl: string;
  backgroundImageAlt: string;
  headingLead: string;
  headingHighlight: string;
  description: string;
  primaryCta: LandingLink;
  sponsorPrompt: string;
  sponsorCta: LandingLink;
  exhibitorPrompt: string;
  exhibitorCta: LandingLink;
}

export interface TrustedBySlide {
  id: string;
  posterUrl: string;
  title: string;
  description: string;
}

export interface TrustedBySectionContent {
  visible: boolean;
  heading: string;
  slides: TrustedBySlide[];
}

export interface SelectedEventItem {
  id: string;
  imageUrl: string;
  images: string[];
  category: string;
  title: string;
  description: string;
  imagePosition?: string;
}

export interface SelectedEventsSectionContent {
  visible: boolean;
  heading: string;
  subtitle: string;
  viewPhotoLabel: string;
  items: SelectedEventItem[];
}

export interface RoleSpotlightItem {
  visible: boolean;
  badgeLabel: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  ctas: LandingLink[];
}

export interface RoleSpotlightSectionContent {
  visible: boolean;
  badgeText: string;
  heading: string;
  subtitle: string;
  roles: {
    attendees: RoleSpotlightItem;
    organizers: RoleSpotlightItem;
    sponsors: RoleSpotlightItem;
    exhibitors: RoleSpotlightItem;
  };
}

export interface HowItWorksStep {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  screenHeader: string;
  badgeText: string;
}

export interface HowItWorksSectionContent {
  visible: boolean;
  heading: string;
  subtitle: string;
  steps: HowItWorksStep[];
}

export interface SimulatorSectionContent {
  visible: boolean;
  heading: string;
  subtitle: string;
  namePlaceholder: string;
  rolePlaceholder: string;
  buttonLabel: string;
  simulatingLabel: string;
  readyTitle: string;
  readyDescription: string;
  sampleEventName: string;
  sampleEventDate: string;
  sampleEventVenue: string;
  badgeImageUrl: string;
}

export interface ExploreEventsSectionContent {
  visible: boolean;
  heading: string;
  subtitle: string;
  searchPlaceholder: string;
  emptyTitle: string;
  emptyDescription: string;
}

export interface ContactSectionContent {
  visible: boolean;
  headingLead: string;
  headingHighlight: string;
  subtitle: string;
  cardTitle: string;
  cardDescription: string;
  emailLabel: string;
  teamEmail: string;
  responseTitle: string;
  responseDescription: string;
  locationTitle: string;
  locationDescription: string;
  submitLabel: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqSectionContent {
  visible: boolean;
  heading: string;
  subtitle: string;
  items: FaqItem[];
}

export interface FooterSocialLinks {
  linkedinUrl: string;
  xUrl: string;
  tiktokUrl: string;
}

export interface FooterSectionContent {
  visible: boolean;
  copyrightText: string;
  locationText: string;
  contactEmail: string;
  socialLinks: FooterSocialLinks;
}

export interface LandingPageContent {
  schemaVersion: 1;
  hero: HeroSectionContent;
  trustedBy: TrustedBySectionContent;
  selectedEvents: SelectedEventsSectionContent;
  roleSpotlight: RoleSpotlightSectionContent;
  howItWorks: HowItWorksSectionContent;
  simulator: SimulatorSectionContent;
  exploreEvents: ExploreEventsSectionContent;
  contact: ContactSectionContent;
  faq: FaqSectionContent;
  footer: FooterSectionContent;
}

export type LandingVersionAction = 'baseline' | 'publish' | 'restore_baseline' | 'rollback';

export interface LandingAdminState {
  pageKey: string;
  draftContent: LandingPageContent;
  publishedContent: LandingPageContent;
  baselineContent: LandingPageContent;
  publishedVersionNumber: number;
  hasUnpublishedChanges: boolean;
  draftUpdatedBy: string | null;
  draftUpdatedAt: string;
  publishedBy: string | null;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
  draftUpdatedByName: string | null;
  draftUpdatedByEmail: string | null;
  publishedByName: string | null;
  publishedByEmail: string | null;
}

export interface LandingPageVersionRecord {
  id: string;
  pageKey: string;
  versionNumber: number;
  actionType: LandingVersionAction;
  content: LandingPageContent;
  changeSummary: string | null;
  createdBy: string | null;
  createdByName: string | null;
  createdByEmail: string | null;
  createdAt: string;
}

export interface LandingVersionsResponse {
  versions: LandingPageVersionRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SaveLandingDraftPayload {
  content: LandingPageContent;
  expectedUpdatedAt?: string;
}

export interface PublishLandingPayload {
  changeSummary?: string;
  expectedUpdatedAt?: string;
}

export interface RestoreOriginalLandingPayload {
  changeSummary?: string;
  expectedUpdatedAt?: string;
}

export interface RestoreLandingVersionPayload {
  expectedUpdatedAt?: string;
}
