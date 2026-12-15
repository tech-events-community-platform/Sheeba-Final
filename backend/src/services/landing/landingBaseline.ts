import { LandingPageContent } from '../../types/landing.types';

export const DEFAULT_LANDING_PAGE_KEY = 'home';

export const DEFAULT_LANDING_CONTENT: LandingPageContent = {
  schemaVersion: 1,
  hero: {
    visible: true,
    backgroundImageUrl: '/hero-bg.webp',
    backgroundImageAlt: 'Ethiopian Community Ecosystem',
    headingLead: "Event infrastructure built for Ethiopia's",
    headingHighlight: 'event & community ecosystem.',
    description:
      'Sheeba turns every attendance that matters into lasting proof. Attendees collect verified credentials of everywhere they show up. Organizers publish events with simple registration links, instant QR door check-in, and verifiable badges. Sponsors discover impactful upcoming gatherings to back with transparent, verified data.',
    primaryCta: {
      label: 'Register',
      url: '/register',
    },
    sponsorPrompt: 'Looking to sponsor premier gatherings?',
    sponsorCta: {
      label: 'Are you a sponsor?',
      url: '/sponsor/auth',
    },
    exhibitorPrompt: 'Showcase your brand and explore event booth opportunities.',
    exhibitorCta: {
      label: 'Sign in as an exhibitor',
      url: '/exhibitor/auth',
    },
  },
  trustedBy: {
    visible: true,
    heading: 'Trusted by',
    slides: [
      {
        id: 'stride-mint',
        posterUrl: '/stride-poster.webp',
        title: 'STRIDE Ethiopia 2.0 Summit (Hosted by MInT)',
        description:
          "Ethiopia's Ministry of Innovation and Technology (MInT) chose Sheeba for official event infrastructure and live QR door check-ins at STRIDE 2.0.",
      },
    ],
  },
  selectedEvents: {
    visible: true,
    heading: "Events We've Brought to Life",
    subtitle:
      'From institutional milestones to community initiatives and emerging technology, we help bring meaningful events to life through thoughtful organization and execution.',
    viewPhotoLabel: 'View Photo',
    items: [
      {
        id: 'mint',
        imageUrl: '/mint.webp',
        images: ['/mint.webp'],
        category: 'INSTITUTIONAL EVENTS',
        title: 'MInT',
        description:
          'Organizing the celebration of MInT’s 50 year milestone, bringing people together to mark five decades of achievement.',
        imagePosition: 'object-[center_42%]',
      },
      {
        id: 'is-hub-vision-vertex',
        imageUrl: '/hackathon.webp',
        images: ['/hackathon.webp'],
        category: 'TECHNOLOGY & INNOVATION',
        title: 'IS Hub × Vision Vertex',
        description:
          'A hackathon bringing university students together to design and build innovative agentic AI solutions.',
        imagePosition: 'object-center',
      },
      {
        id: 'her-space',
        imageUrl: '/entena.webp',
        images: ['/entena.webp'],
        category: 'COMMUNITY & SOCIAL IMPACT',
        title: 'Her Space',
        description:
          'A monthly fundraising social gathering initiative supporting homeless children and women.',
        imagePosition: 'object-[center_65%]',
      },
    ],
  },
  roleSpotlight: {
    visible: true,
    badgeText: 'FOUR-SIDED ECOSYSTEM',
    heading: 'How Sheeba Powers Every Role',
    subtitle:
      'A unified platform connecting attendees, organizers, sponsors, and exhibitors through trusted event experiences.',
    roles: {
      attendees: {
        visible: true,
        badgeLabel: 'For Attendees',
        title: 'Verifiable Proof of Attendance & Digital Badges',
        description:
          'Every time you attend a gathering that matters, your participation is recorded as verifiable attendance history. No more digging through inbox clutter for paper tickets or lost confirmation emails. Attendees carry a digital pass wallet and earn official participation badges (from Attended and Participant to Speaker and Winner) recognized by organizations and peers across Ethiopia.',
        imageUrl: '/landing-attendee.webp',
        imageAlt: 'Attendees collecting verified digital credentials',
        ctas: [
          {
            label: 'Create your attendee profile',
            url: '/register',
          },
        ],
      },
      organizers: {
        visible: true,
        badgeLabel: 'For Organizers',
        title: 'Effortless Door Check-In & Sponsor Pitching',
        description:
          'Organizing events should never be bottlenecked by manual spreadsheets or long entrance queues. Sheeba equips organizers with instant registration links, camera-based QR door scanners that verify tickets in under half a second, and automated badge issuance. Furthermore, organizers can pitch upcoming, uncreated events on the marketplace to secure funding from sponsors before opening doors.',
        imageUrl: '/landing-organizers.webp',
        imageAlt: 'Organizers managing door check-in and attendee lists',
        ctas: [
          {
            label: 'Start hosting with Sheeba',
            url: '/register',
          },
        ],
      },
      sponsors: {
        visible: true,
        badgeLabel: 'For Sponsors',
        title: 'Marketplace Discovery & Transparent Turnout Metrics',
        description:
          'Fund premier community organizers and get your products, goods, and services directly promoted to engaged audiences. Through the Sheeba Marketplace, corporate sponsors discover upcoming gatherings, back organizers with financial sponsorship, and secure tangible brand promotion including dedicated product booths, on-stage spotlights, live product demos, and official co-branding. Track every pledge transparently in Deals and Pledges, coordinate custom deliverables, and receive verifiable post-event turnout proof backed by real door scans.',
        imageUrl: '/landing-sponsor.webp',
        imageAlt: 'Sponsors promoting products and discovering upcoming event pitches',
        ctas: [
          {
            label: 'Explore sponsor marketplace',
            url: '/sponsor/auth',
          },
        ],
      },
      exhibitors: {
        visible: true,
        badgeLabel: 'For Exhibitors',
        title: 'Put Your Product on the Exhibition Floor',
        description:
          "Take center stage at Ethiopia's most influential gatherings. Connect face-to-face with attendees, demo software, and turn physical foot traffic into lasting business partnerships. Exhibiting gives your company a dedicated physical booth footprint at live conferences, summits, and hackathons with pre-verified attendees eager to test solutions and meet founders.",
        imageUrl: '/landing-exhibitor.webp',
        imageAlt: 'Exhibitors showcasing products and live demos at tech booths',
        ctas: [
          {
            label: 'Explore Exhibitor Opportunities',
            url: '/exhibitors',
          },
          {
            label: 'Exhibitor Portal Login',
            url: '/exhibitor/auth',
          },
        ],
      },
    },
  },
  howItWorks: {
    visible: true,
    heading: 'How Sheeba Works Step by Step',
    subtitle:
      'A seamless three-phase lifecycle connecting organizers, attendees, and sponsors through verified attendance.',
    steps: [
      {
        step: '01',
        title: 'Publish or Pitch',
        subtitle: 'Create & Discover',
        description:
          'Organizers publish live events or pitch upcoming concepts to verified sponsors. Attendees register in one click to get digital passes.',
        screenHeader: 'sheeba.et/events/create',
        badgeText: 'Registration & Pitch',
      },
      {
        step: '02',
        title: 'Scan at the Door',
        subtitle: 'Instant Door Check-In',
        description:
          'Attendees present dynamic QR passes at venue entry. Staff verify tickets in under 0.5 seconds with any camera phone. Zero duplicate entries.',
        screenHeader: 'sheeba.et/organizer/scanner',
        badgeText: 'Dynamic QR Scanner',
      },
      {
        step: '03',
        title: 'Proof & Pledges',
        subtitle: 'Verified Badges & Reports',
        description:
          'Attendees automatically receive digital badges in their public profile. Organizers and sponsors access QR-verified attendance reports.',
        screenHeader: 'sheeba.et/app/record',
        badgeText: 'Verified Badges',
      },
    ],
  },
  simulator: {
    visible: true,
    heading: 'Your sample ticket and badge',
    subtitle: 'Simulate a live ticket and badge to see what your dashboard looks like.',
    namePlaceholder: 'Write your name',
    rolePlaceholder: 'Write your profession',
    buttonLabel: 'Simulate',
    simulatingLabel: 'Simulating...',
    readyTitle: 'Interactive Preview Ready',
    readyDescription:
      "Enter your name and profession above, then click 'Simulate' to reveal your compact ticket pass and verified badge dashboard.",
    sampleEventName: 'Sheeba Annual Summit 2026',
    sampleEventDate: 'Saturday, Nov 14, 2026 • 09:00 AM',
    sampleEventVenue: 'Millennium Hall, Addis Ababa',
    badgeImageUrl: '/badges/attended-badge.webp',
  },
  exploreEvents: {
    visible: true,
    heading: 'Upcoming Events',
    subtitle:
      'Explore verified gatherings, workshops, and summits publicized on Sheeba. Register in seconds and claim your verifiable attendance pass.',
    searchPlaceholder: 'Search events, cities, topics...',
    emptyTitle: 'No Upcoming Publicized Events Right Now',
    emptyDescription:
      'There are no events publicized on the landing page yet. When organizers enable "Publicize in Sheeba", their upcoming events will appear right here.',
  },
  contact: {
    visible: true,
    headingLead: 'Have questions?',
    headingHighlight: "We'd love to hear from you.",
    subtitle:
      'Whether you are organizing a gathering, sponsoring an event, or exploring verifiable badges—our team in Addis Ababa is ready to help.',
    cardTitle: 'Direct Communication',
    cardDescription:
      'Messages are sent directly to the Sheeba team. You will receive a personal response to your question.',
    emailLabel: 'Official Team Email',
    teamEmail: 'sheebanet.events@gmail.com',
    responseTitle: 'Response Guarantee',
    responseDescription: 'We reply within 24 to 48 business hours.',
    locationTitle: 'Addis Ababa, Ethiopia',
    locationDescription: 'Serving Ethiopian event organizers and attendees.',
    submitLabel: 'Send Message',
  },
  faq: {
    visible: true,
    heading: 'Frequently Asked Questions',
    subtitle: 'Everything you need to know about discovering, attending, and hosting events on Sheeba.',
    items: [
      {
        id: 'what-is-sheeba',
        question: 'What is Sheeba?',
        answer:
          'Sheeba is an all-in-one event platform built in Ethiopia. It helps people discover gatherings, workshops, and hackathons, while giving organizers tools to manage registrations, scan tickets at the door, and issue verified participation badges.',
      },
      {
        id: 'how-do-i-get-ticket',
        question: 'How do I get my ticket after registering?',
        answer:
          'As soon as you register for an event, your digital ticket pass is created with a unique QR code. You can access and show your ticket on your phone anytime from your account or the event confirmation page.',
      },
      {
        id: 'how-checkin-works',
        question: 'How does check-in work at the venue entrance?',
        answer:
          'Just open your digital ticket on your phone and show the QR code at the entrance. The organizer scans it in less than a second to confirm your entry—no paper tickets or waiting in long lines.',
      },
      {
        id: 'can-anyone-host',
        question: 'Can anyone host an event on Sheeba?',
        answer:
          'Yes! Anyone can sign up as an organizer to host community meetups, workshops, hackathons, or national summits. You can create registration links, track attendee counts, and scan guests at the door.',
      },
      {
        id: 'what-are-badges',
        question: 'What are verified participation badges?',
        answer:
          'When your ticket is scanned at the event door, Sheeba automatically issues an official digital badge confirming you attended. You can view and share these badges on your profile as proof of your participation.',
      },
      {
        id: 'sponsorships-and-booths',
        question: 'How do sponsorships and exhibition booths work?',
        answer:
          'Companies can discover upcoming events looking for corporate backing, partner with organizers, or reserve physical booth spaces on the exhibition floor to demo products directly to attendees.',
      },
      {
        id: 'is-sheeba-free',
        question: 'Is Sheeba free to use?',
        answer:
          'Yes! Browsing publicized events, creating an account, and registering for free community events is completely free. Organizers can also host free community meetups at no platform charge.',
      },
    ],
  },
  footer: {
    visible: true,
    copyrightText: '© 2026 Sheeba.',
    locationText: 'All rights reserved. Addis Ababa, Ethiopia.',
    contactEmail: 'sheebanet.events@gmail.com',
    socialLinks: {
      linkedinUrl: 'https://linkedin.com',
      xUrl: 'https://x.com',
      tiktokUrl: 'https://tiktok.com',
    },
  },
};
