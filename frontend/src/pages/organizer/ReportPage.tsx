import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { Event } from '../../types/event';
import type { SponsorReportData, IReportSectionItem } from '../../types/attendance';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ReviewsSection } from '../../components/reviews/ReviewsSection';
import { reportNarrativeUpdateFormSchema, validateForm } from '../../schemas';
import {
  BarChart3,
  FileSpreadsheet,
  FileText,
  Edit3,
  X,
  Printer,
  ShieldCheck,
  CheckCircle2,
  Target,
  Users,
  TrendingUp,
  Quote,
  Compass,
  PlusCircle,
  AlertCircle,
  RotateCcw,
  Save,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
} from 'lucide-react';


const renderInlineMarkdown = (line: string) => {
  const parts = line.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-[#2D1F23]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

const getTotalOrganizationsCount = (reportData?: SponsorReportData | null) =>
  reportData?.totalOrganizationsCount ?? reportData?.topOrganizations?.length ?? 0;

const getTotalBadgeRecords = (reportData?: SponsorReportData | null) => {
  if (!reportData) return 0;
  if (typeof reportData.totalBadgeRecords === 'number') return reportData.totalBadgeRecords;
  const bd = reportData.badgeDistribution;
  return (bd?.attended || 0) + (bd?.participant || 0) + (bd?.winner || 0) + (bd?.speaker || 0);
};

const getUniqueBadgeHolders = (reportData?: SponsorReportData | null) => {
  if (!reportData) return 0;
  if (typeof reportData.uniqueBadgeHolders === 'number') return reportData.uniqueBadgeHolders;
  return Math.min(reportData.totalAttended || 0, getTotalBadgeRecords(reportData));
};

const normalizeStandardSectionTitles = (items: IReportSectionItem[]): IReportSectionItem[] =>
  items.map((item) => {
    const key = item.key || item.id;
    if (key === 'sec-voice') {
      return { ...item, title: 'Participant Experience & Feedback' };
    }
    if (key === 'sec-ai-analysis') {
      return { ...item, title: 'Audience Insights & Analysis' };
    }
    return item;
  });

const getEffectiveNarrativeSource = (
  reportData?: SponsorReportData | null
): 'ai' | 'deterministic' | 'organizer_edited' => {
  if (!reportData) return 'deterministic';
  if (reportData.narrativeSource) return reportData.narrativeSource;
  if (reportData.aiNarrative?._meta?.source) return reportData.aiNarrative._meta.source;
  if (reportData.isCustomized) return 'organizer_edited';
  return 'deterministic';
};

const renderTelemetryPill = (label = 'Verified Telemetry') => (
  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-[#2A7B5F] bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 shrink-0">
    <ShieldCheck className="w-3 h-3" />
    {label}
  </span>
);

const renderNarrativeProvenancePill = (reportData?: SponsorReportData | null) => {
  const source = getEffectiveNarrativeSource(reportData);
  if (source === 'organizer_edited') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 shrink-0">
        <Edit3 className="w-3 h-3" />
        Edited by Organizer
      </span>
    );
  }
  if (source === 'ai') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200 shrink-0">
        <Sparkles className="w-3 h-3" />
        AI-Assisted Summary
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-[#63474D] bg-[#FAF7F5] px-2.5 py-1 rounded-full border border-[#E8DDD7] shrink-0">
      <CheckCircle2 className="w-3 h-3" />
      Deterministic Summary
    </span>
  );
};

const renderFormattedNotes = (text: string) => {
  if (!text) return null;
  const blocks = text.split(/\n\n+/);
  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    if (!trimmed) return null;

    if (trimmed.startsWith('# ')) {
      return (
        <h2 key={idx} className="font-serif text-xl sm:text-2xl font-bold text-[#2D1F23] pt-2">
          {trimmed.replace(/^#\s+/, '')}
        </h2>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h3 key={idx} className="font-serif text-base sm:text-lg font-bold text-[#2D1F23] pt-3 pb-1 border-b border-[#E8DDD7]/60">
          {trimmed.replace(/^##\s+/, '')}
        </h3>
      );
    }
    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={idx} className="font-serif text-sm sm:text-base font-bold text-[#63474D] pt-2">
          {trimmed.replace(/^###\s+/, '')}
        </h4>
      );
    }
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      const items = trimmed.split(/\n[*|-]\s+/).filter(Boolean);
      return (
        <ul key={idx} className="space-y-2.5 pl-1 my-2">
          {items.map((item, itemIdx) => (
            <li key={itemIdx} className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFA686] mt-2 shrink-0" />
              <span className="flex-1 leading-relaxed">
                {renderInlineMarkdown(item.replace(/^[*|-]\s+/, ''))}
              </span>
            </li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className="leading-relaxed">
        {renderInlineMarkdown(trimmed)}
      </p>
    );
  });
};

const DEFAULT_STANDARD_SECTIONS: IReportSectionItem[] = [
  { id: 'sec-exec-summary', key: 'sec-exec-summary', title: 'Executive Summary & Impact Overview', type: 'standard' },
  { id: 'sec-about-event', key: 'sec-about-event', title: 'Event Context & Strategic Objectives', type: 'standard' },
  { id: 'sec-delivery', key: 'sec-delivery', title: 'Program Delivery & Check-in Fidelity', type: 'standard' },
  { id: 'sec-audience', key: 'sec-audience', title: 'Who the Event Reached', type: 'standard' },
  { id: 'sec-orgs', key: 'sec-orgs', title: 'Organizations and Community Reach', type: 'standard' },
  { id: 'sec-interests', key: 'sec-interests', title: 'Areas of Interest', type: 'standard' },
  { id: 'sec-motivations', key: 'sec-motivations', title: 'Attendee Motivation', type: 'standard' },
  { id: 'sec-engagement', key: 'sec-engagement', title: 'Engagement & Participation', type: 'standard' },
  { id: 'sec-voice', key: 'sec-voice', title: 'Participant Experience & Feedback', type: 'standard' },
  { id: 'sec-ai-analysis', key: 'sec-ai-analysis', title: 'Audience Insights & Analysis', type: 'standard' },
  { id: 'sec-findings', key: 'sec-findings', title: 'Key Empirical Findings', type: 'standard' },
  { id: 'sec-recommendations', key: 'sec-recommendations', title: 'Opportunities & Recommendations', type: 'standard' },
  { id: 'sec-partner-impact', key: 'sec-partner-impact', title: 'Sponsor & Partner Impact', type: 'standard' },
  { id: 'sec-conclusion', key: 'sec-conclusion', title: 'Strategic Conclusion & Executive Summary', type: 'standard' },
  { id: 'sec-ledger', key: 'sec-ledger', title: 'Verified Attendee Register', type: 'standard' },
];

const DEMO_EVENT: Event = {
  id: 'demo-impact-event-2026',
  organizerId: 'org-demo',
  organizerName: 'XYZ Tech Community',
  title: 'AI & Future of Work Summit 2026',
  description: "Brought together students, software developers, technology professionals, entrepreneurs, and other key members of Ethiopia's growing technology ecosystem for an intensive program focused on emerging artificial intelligence capabilities.",
  type: 'hackathon',
  date: '2026-09-05',
  startTime: '09:00 AM',
  endTime: '05:00 PM',
  time: '09:00 AM - 05:00 PM EAT',
  location: 'Addis Ababa, Ethiopia',
  venueName: 'Addis Ababa Tech Park',
  capacity: 300,
  registeredCount: 250,
  checkedInCount: 187,
  status: 'completed',
  isPaid: false,
  ticketPrice: 0,
  currency: 'ETB',
  shareLinkToken: 'demo-ai-summit-2026',
  customQuestions: [
    { id: 'q1', questionText: 'Primary Role / Occupation', type: 'text', isRequired: true, order: 1 },
    { id: 'q2', questionText: 'Primary Technical Interests', type: 'text', isRequired: true, order: 2 },
  ],
  createdAt: new Date().toISOString(),
};

const INITIAL_DEMO_REPORT: SponsorReportData = {
  eventId: 'demo-impact-event-2026',
  eventTitle: 'AI & Future of Work Summit 2026',
  eventDescription: "Brought together students, software developers, technology professionals, entrepreneurs, and other key members of Ethiopia's growing technology ecosystem for an intensive program focused on emerging artificial intelligence capabilities.",
  eventType: 'hackathon',
  eventDate: '2026-09-05',
  eventLocation: 'Addis Ababa, Ethiopia',
  organizerName: 'XYZ Tech Community',
  customQuestions: [],
  totalRegistered: 250,
  totalAttended: 187,
  attendanceRate: 74.8,
  badgeDistribution: {
    attended: 187,
    participant: 122,
    winner: 12,
    speaker: 6,
  },
  rolesBreakdown: [
    { role: 'Students', count: 110, percentage: 44 },
    { role: 'Software Developers', count: 70, percentage: 28 },
    { role: 'Early-stage Founders', count: 30, percentage: 12 },
    { role: 'Researchers & Academics', count: 22, percentage: 9 },
    { role: 'Job Seekers', count: 18, percentage: 7 },
  ],
  topOrganizations: [
    { name: 'Addis Ababa University', count: 42 },
    { name: 'HilCoE School of Computer Science', count: 31 },
    { name: 'Gebeya Inc.', count: 24 },
    { name: 'iCog Labs', count: 19 },
    { name: '1888 EC Tech Hub', count: 15 },
    { name: 'Freelance & Independent', count: 48 },
  ],
  sampleInterests: [
    'Machine Learning & Applied AI',
    'Backend & Distributed Systems',
    'Generative AI & LLMs',
    'Cloud Infrastructure & DevOps',
    'FinTech & Digital Payments',
    'Mobile App Architecture',
  ],
  goalsBreakdown: [
    { goal: 'Practical Technical Skill Building', count: 120, percentage: 48 },
    { goal: 'Industry Networking & Peer Collaboration', count: 73, percentage: 29 },
    { goal: 'Exploring Career Pathways & Job Openings', count: 42, percentage: 17 },
    { goal: 'Founder Mentorship & Pitch Practice', count: 15, percentage: 6 },
  ],
  registrationsOverTime: [
    { date: 'Aug 25', count: 24 },
    { date: 'Aug 28', count: 52 },
    { date: 'Sep 01', count: 88 },
    { date: 'Sep 03', count: 56 },
    { date: 'Sep 05', count: 30 },
  ],
  hourlyCheckIns: [
    { hour: '08:00 AM', count: 38 },
    { hour: '09:00 AM', count: 86 },
    { hour: '10:00 AM', count: 45 },
    { hour: '11:00 AM', count: 18 },
  ],
  attendees: [
    {
      id: 'usr_dem_1',
      registrationId: 'reg_dem_1',
      attendeeId: 'usr_dem_1',
      name: 'Abebe Bikila',
      email: 'abebe.b@aau.edu.et',
      registrationDate: '2026-09-01',
      status: 'Checked in',
      checkInTime: '08:42 AM EAT',
      badges: ['attended', 'participant'],
      answers: { sheba_organization: 'Gebeya Inc.', role: 'Software Engineer', goals: 'Practical Technical Skill Building' },
    },
    {
      id: 'usr_dem_2',
      registrationId: 'reg_dem_2',
      attendeeId: 'usr_dem_2',
      name: 'Hewan Mengistu',
      email: 'hewan.m@hilcoe.et',
      registrationDate: '2026-09-02',
      status: 'Checked in',
      checkInTime: '08:55 AM EAT',
      badges: ['attended', 'winner'],
      answers: { sheba_organization: 'Addis Ababa University', role: 'Student', goals: 'Industry Networking & Peer Collaboration' },
    },
    {
      id: 'usr_dem_3',
      registrationId: 'reg_dem_3',
      attendeeId: 'usr_dem_3',
      name: 'Dawit Yohannes',
      email: 'dawit.y@icog.et',
      registrationDate: '2026-09-03',
      status: 'Checked in',
      checkInTime: '09:10 AM EAT',
      badges: ['attended', 'speaker'],
      answers: { sheba_organization: 'iCog Labs', role: 'AI Researcher', goals: 'Founder Mentorship & Pitch Practice' },
    },
    {
      id: 'usr_dem_4',
      registrationId: 'reg_dem_4',
      attendeeId: 'usr_dem_4',
      name: 'Selamawit Tadesse',
      email: 'selam.t@fintech.et',
      registrationDate: '2026-09-04',
      status: 'Checked in',
      checkInTime: '09:15 AM EAT',
      badges: ['attended', 'participant'],
      answers: { sheba_organization: 'Telebirr Partner Hub', role: 'Product Manager', goals: 'Exploring Career Pathways & Job Openings' },
    },
  ],
  aiNarrative: {
    executiveSummary: "The AI & Future of Work Summit 2026 brought together students, software developers, technology professionals, entrepreneurs, and other members of Ethiopia's growing technology ecosystem for a day focused on the changing role of artificial intelligence in education, employment, and entrepreneurship. Hosted by XYZ Tech Community in Addis Ababa, Ethiopia on September 5, 2026, the initiative recorded 250 registrations, with 187 attendees verified through Sheeba's QR-based check-in system, resulting in a 74.8% verified attendance rate.\n\nThe attendee data indicates strong interest in practical technical mastery and hands-on skill development, while participants represented a diverse range of professional backgrounds and institutions across universities, technology enterprises, and high-growth startups. The event created direct, curated opportunities for participants to engage with speakers, participate in hands-on activities, and connect with other members of the technology community.\n\nOverall, the event reached a substantial early-career technology audience and demonstrated meaningful demand for accessible technical learning, community networking, and career-oriented programming. For corporate sponsors, academic partners, and ecosystem stakeholders, the verified participation figures provide concrete empirical evidence of an engaged, ambitious audience primed for continued investment, mentorship, and capacity-building partnerships.",
    eventBackground: "The AI & Future of Work Summit 2026 was organized by XYZ Tech Community to bring together members of the technology community to explore emerging opportunities, skills, and industry practices across the regional ecosystem. The event was designed to create an accessible environment where students and professionals could learn from experienced practitioners, exchange ideas, and develop connections across different areas of technology.",
    objectives: "The primary objective of the event was to increase awareness of practical technical capabilities while creating opportunities for participants to connect with practitioners and peers. A secondary objective was to expose students and early-career professionals to potential career pathways and industry opportunities in technology and entrepreneurship.",
    deliveryNarrative: "The event was delivered on September 5, 2026 in Addis Ababa, Ethiopia. Registration was managed through Sheeba, allowing participants to provide standardized demographic information alongside event-specific responses requested by the organizer.\n\nOn the day of the event, attendees were verified through Sheeba's QR-based check-in process. This provided a timestamped record of attendance and enabled the organizers to distinguish between registered participants and individuals who physically attended the event.\n\nOf the 250 individuals who registered for the event, 187 were recorded as having checked in. This represents a verified attendance rate of 74.8%, meaning approximately 3 out of every 4 registered participants attended the event.",
    audienceOverview: "The event attracted participants from multiple segments of the technology ecosystem. Software developers and students represented the largest cohorts, complemented by entrepreneurs, researchers, and participants from other professional backgrounds. This composition indicates that the event was able to attract both individuals actively practicing in technology and individuals actively developing their professional pathways.",
    experienceNarrative: "The experience distribution shows that the event had a strong early-career component. Beginner and intermediate participants represented the majority of attendees, suggesting that the event was particularly relevant to individuals who are building their technical and professional foundations.",
    organizationsNarrative: "Participants reported affiliations with 6+ distinct organizations, demonstrating that the event reached beyond a single institution or community. The diversity of organizational representation suggests that the event served as a point of interaction between different parts of the technology ecosystem, including leading universities, high-growth startups, and established enterprises.",
    interestsNarrative: "Artificial intelligence was the most frequently selected area of interest among attendees, followed by software engineering, fintech, and entrepreneurship. This indicates that participants were interested not only in technical development but also in the broader application of technology to careers and business.\n\nThe concentration of interest around core emerging technologies is particularly relevant to the event's theme and confirms that advanced technical capabilities are currently commanding significant attention from ambitious members of the community.",
    motivationNarrative: "Participants reported several motivations for attending the event. Learning new technical skills was one of the strongest motivations, followed by networking, career exploration, and exposure to new technologies.\n\nThis combination of motivations suggests that attendees were seeking both knowledge and opportunities for professional connection. The event therefore served not only as a learning activity but also as a community-building opportunity.",
    engagementNarrative: "Attendance data provides evidence that participants arrived at the event, while participation data provides additional context regarding how they engaged with the program.\n\nOf the 187 verified attendees, 122 received verified participant badges, while 6 individuals contributed as speakers and 12 were recognized as competition winners. These distinctions provide a more detailed picture of participation than attendance alone.",
    partnerImpactSummary: "The event provided partners with direct access to a diverse technology-focused audience comprising students, developers, founders, and professionals from 6+ organizations. The event generated 250 registrations and 187 verified attendees, providing measurable evidence of community reach.\n\nParticipant interests indicate particularly strong demand around practical skills and emerging technologies. This audience profile creates potential value for partners seeking to support technical education, career development, innovation, and technology community building.",
    strategicConclusion: "The AI & Future of Work Summit 2026 concluded having successfully demonstrated strong community traction, audited execution fidelity, and sustained demand for technical learning across Ethiopia's technology ecosystem. With 187 verified participants checked in via Sheeba's QR-based check-in protocol out of 250 registered candidates, the initiative achieved an authentic 74.8% conversion rate.\n\nThe empirical findings in this report confirm that participant interest is concentrated around practical technical implementation, emerging technologies (Machine Learning & Applied AI, Backend & Distributed Systems), and inter-institutional collaboration across academia and industry. The presence of 6+ represented organizations highlights the event's function as a convening ground for talent discovery and community alignment.\n\nFor corporate sponsors, academic partners, and community leaders, the verifiable proof-of-performance generated by this event provides conclusive justification for expanded investment, recurring editions, and long-term talent cultivation initiatives. The data demonstrates not merely passive interest, but active, committed participation by the ecosystem's most ambitious emerging practitioners.",
    communityFindings: "Responses collected during registration indicate that participants are actively working on projects across educational tools, financial automation, web platforms, and community initiatives. Several participants emphasized an ambition to build practical digital solutions addressing local community and business challenges.",
    attendeeVoice: [
      { quote: "I wanted to meet people working in the industry and learn how to build practical real-world skills.", theme: "Career & Technical Growth", explanation: "Highlights strong desire for actionable industry entry points." },
      { quote: "Looking to connect with other developers and discover collaborative project opportunities.", theme: "Community Networking", explanation: "Underscores the value of in-person peer-to-peer exchange." },
      { quote: "Excited to learn from experienced practitioners and understand where the technology is heading.", theme: "Expert Knowledge Transfer", explanation: "Shows high appreciation for curated speaker sessions." },
    ],
    audienceDeepAnalysis: {
      profile: "The audience profile is characterized by high technical curiosity and early-career momentum. Participants demonstrate a strong commitment to self-directed learning and professional development.",
      keyThemes: "Dominant themes centered on practical implementation, technical competence, and peer networking. Participants prioritized interactive discussions over passive lectures.",
      emergingInterests: "Emerging interest is heavily concentrated in practical AI workflows, modern software architecture, and product entrepreneurship.",
      communityOpportunities: "The concentration of motivated talent creates an exceptional opportunity for structured ongoing programs, hackathons, and corporate mentorship cohorts.",
    },
    keyFindings: [
      { title: "Finding 1 — Strong early-career and practitioner reach", evidence: "High concentration of students and early-career software developers seeking foundational growth." },
      { title: "Finding 2 — High thematic interest in technical innovation", evidence: "Attendee queries concentrated heavily on machine learning, software engineering, and fintech." },
      { title: "Finding 3 — Diverse institutional representation", evidence: "Presence from 6+ leading organizations including universities and tech enterprises." },
      { title: "Finding 4 — Clear demand for practical, hands-on learning", evidence: "Over 70% of attendees cited practical skill acquisition as their primary motivation." },
    ],
    structuredRecommendations: {
      futureProgramming: "The audience profile strongly indicates an opportunity to expand hands-on technical workshops and project-based sprints in future editions.",
      mentorship: "Given the high proportion of early-career talent, future programs should incorporate structured speed-mentorship segments connecting participants with senior industry engineers.",
      communityDevelopment: "The diversity of organizations represented provides an ideal foundation for inter-institutional partnerships, corporate sponsorships, and university co-hosted events.",
    },
  },
};

export const ReportPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>(id || '');
  const [report, setReport] = useState<SponsorReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [reportLoading, setReportLoading] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('executive-summary');

  const reportContainerRef = useRef<HTMLDivElement>(null);

  // Edit Report State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editTab, setEditTab] = useState<
    | 'summary'
    | 'background'
    | 'delivery'
    | 'orgs'
    | 'interests'
    | 'engagement'
    | 'findings'
    | 'conclusion'
    | 'notes'
  >('summary');
  const [editForm, setEditForm] = useState({
    executiveSummary: '',
    eventBackground: '',
    objectives: '',
    deliveryNarrative: '',
    audienceOverview: '',
    organizationsNarrative: '',
    interestsNarrative: '',
    motivationNarrative: '',
    engagementNarrative: '',
    partnerImpactSummary: '',
    strategicConclusion: '',
    customNotes: '',
    communityFindings: '',
    futureProgramming: '',
    mentorship: '',
    communityDevelopment: '',
  });
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [isResettingReport, setIsResettingReport] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Section Management State (Dynamic ordering, Add Above/Below, Delete, Custom sections)
  const [sections, setSections] = useState<IReportSectionItem[]>(DEFAULT_STANDARD_SECTIONS);
  const [isAddSectionModalOpen, setIsAddSectionModalOpen] = useState(false);
  const [addSectionPosition, setAddSectionPosition] = useState<{ index: number; placement: 'above' | 'below' } | null>(null);
  const [newSectionForm, setNewSectionForm] = useState({ title: '', content: '' });
  const [isEditCustomModalOpen, setIsEditCustomModalOpen] = useState(false);
  const [editingCustomSection, setEditingCustomSection] = useState<IReportSectionItem | null>(null);
  const [isSavingSections, setIsSavingSections] = useState(false);
  const [sectionNotification, setSectionNotification] = useState<string | null>(null);

  // Sync sections from report when loaded
  useEffect(() => {
    if (report) {
      if (report.customSections && Array.isArray(report.customSections) && report.customSections.length > 0) {
        setSections(normalizeStandardSectionTitles(report.customSections));
      } else {
        setSections(DEFAULT_STANDARD_SECTIONS);
      }
    }
  }, [report]);

  // Persist sections permanently to backend database
  const persistSections = async (updatedSections: IReportSectionItem[]) => {
    if (!selectedEventId) return;
    setIsSavingSections(true);
    try {
      const updated = await api.reports.updateEventReport(selectedEventId, {
        customSections: updatedSections,
      });
      if (updated) {
        setReport(updated);
      }
      setSectionNotification('Report sections updated and saved permanently!');
      setTimeout(() => setSectionNotification(null), 3000);
    } catch (err: any) {
      console.error('Failed to save sections:', err);
      alert(err.message || 'Failed to save sections permanently.');
    } finally {
      setIsSavingSections(false);
    }
  };

  const handleOpenAddModal = (index: number, placement: 'above' | 'below') => {
    setAddSectionPosition({ index, placement });
    setNewSectionForm({ title: '', content: '' });
    setIsAddSectionModalOpen(true);
  };

  const handleSaveNewSection = async () => {
    if (!addSectionPosition || !newSectionForm.title.trim()) return;

    const newSec: IReportSectionItem = {
      id: `sec-custom-${Date.now()}`,
      key: `sec-custom-${Date.now()}`,
      title: newSectionForm.title.trim(),
      content: newSectionForm.content.trim(),
      type: 'custom',
    };

    const insertIdx =
      addSectionPosition.placement === 'above'
        ? addSectionPosition.index
        : addSectionPosition.index + 1;

    const updatedSections = [...sections];
    updatedSections.splice(insertIdx, 0, newSec);
    setSections(updatedSections);
    setIsAddSectionModalOpen(false);
    await persistSections(updatedSections);
  };

  const handleDeleteSection = async (sectionId: string, sectionTitle: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete section "${sectionTitle}"? This will remove it from the report.`
    );
    if (!confirmed) return;

    const updatedSections = sections.filter((s) => s.id !== sectionId);
    setSections(updatedSections);
    await persistSections(updatedSections);
  };

  const handleOpenEditCustomModal = (section: IReportSectionItem) => {
    setEditingCustomSection({ ...section });
    setIsEditCustomModalOpen(true);
  };

  const handleSaveEditedCustomSection = async () => {
    if (!editingCustomSection || !editingCustomSection.title.trim()) return;

    const updatedSections = sections.map((s) =>
      s.id === editingCustomSection.id ? { ...editingCustomSection } : s
    );
    setSections(updatedSections);
    setIsEditCustomModalOpen(false);
    await persistSections(updatedSections);
  };

  const getTabForSection = (
    sectionId: string
  ):
    | 'summary'
    | 'background'
    | 'delivery'
    | 'orgs'
    | 'interests'
    | 'engagement'
    | 'findings'
    | 'conclusion'
    | 'notes' => {
    switch (sectionId) {
      case 'sec-exec-summary':
        return 'summary';
      case 'sec-about-event':
        return 'background';
      case 'sec-delivery':
      case 'sec-audience':
        return 'delivery';
      case 'sec-orgs':
        return 'orgs';
      case 'sec-interests':
      case 'sec-motivations':
        return 'interests';
      case 'sec-engagement':
        return 'engagement';
      case 'sec-voice':
      case 'sec-ai-analysis':
      case 'sec-findings':
      case 'sec-recommendations':
        return 'findings';
      case 'sec-partner-impact':
      case 'sec-conclusion':
        return 'conclusion';
      case 'sec-notes':
      case 'sec-ledger':
      default:
        return 'notes';
    }
  };

  const renderSectionHeaderActions = (
    section: IReportSectionItem,
    index: number,
    customButtons?: React.ReactNode
  ) => (
    <div className="flex items-center gap-1.5 print:hidden">
      <button
        type="button"
        onClick={() => handleOpenAddModal(index, 'above')}
        className="p-1.5 text-gray-500 hover:text-[#2D1F23] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-gray-200/60"
        title="Add Section Above"
        aria-label="Add Section Above"
      >
        <ArrowUp className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => handleOpenAddModal(index, 'below')}
        className="p-1.5 text-gray-500 hover:text-[#2D1F23] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-gray-200/60"
        title="Add Section Below"
        aria-label="Add Section Below"
      >
        <ArrowDown className="w-3.5 h-3.5" />
      </button>
      {customButtons ? (
        customButtons
      ) : (
        <button
          type="button"
          onClick={() => {
            if (section.type === 'custom') {
              handleOpenEditCustomModal(section);
            } else {
              handleOpenEditModal(getTabForSection(section.id));
            }
          }}
          className="p-1.5 text-gray-500 hover:text-[#2D1F23] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-gray-200/60"
          title={`Edit ${section.title}`}
          aria-label={`Edit ${section.title}`}
        >
          <Edit3 className="w-3.5 h-3.5" />
        </button>
      )}
      <button
        type="button"
        onClick={() => handleDeleteSection(section.id, section.title)}
        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-red-100"
        title="Delete Section"
        aria-label="Delete Section"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  const handleOpenEditModal = (
    targetTab:
      | 'summary'
      | 'background'
      | 'delivery'
      | 'orgs'
      | 'interests'
      | 'engagement'
      | 'findings'
      | 'conclusion'
      | 'notes' = 'summary'
  ) => {
    if (!report) return;
    setEditForm({
      executiveSummary: report.aiNarrative?.executiveSummary || '',
      eventBackground: report.aiNarrative?.eventBackground || '',
      objectives: report.aiNarrative?.objectives || '',
      deliveryNarrative: report.aiNarrative?.deliveryNarrative || '',
      audienceOverview: report.aiNarrative?.audienceOverview || '',
      organizationsNarrative: report.aiNarrative?.organizationsNarrative || '',
      interestsNarrative: report.aiNarrative?.interestsNarrative || '',
      motivationNarrative: report.aiNarrative?.motivationNarrative || '',
      engagementNarrative: report.aiNarrative?.engagementNarrative || '',
      partnerImpactSummary: report.aiNarrative?.partnerImpactSummary || '',
      strategicConclusion: report.aiNarrative?.strategicConclusion || '',
      customNotes: report.customNotes || '',
      communityFindings: report.aiNarrative?.communityFindings || '',
      futureProgramming: report.aiNarrative?.structuredRecommendations?.futureProgramming || '',
      mentorship: report.aiNarrative?.structuredRecommendations?.mentorship || '',
      communityDevelopment: report.aiNarrative?.structuredRecommendations?.communityDevelopment || '',
    });
    setEditTab(targetTab);
    setSaveFeedback(null);
    setIsEditModalOpen(true);
  };

  const handleRestoreSections = async () => {
    if (!window.confirm('Restore all standard report sections to their default order?')) return;
    setSections(DEFAULT_STANDARD_SECTIONS);
    await persistSections(DEFAULT_STANDARD_SECTIONS);
  };

  const handleSaveReport = async () => {
    if (!selectedEventId || !report) return;

    const validation = validateForm(reportNarrativeUpdateFormSchema, editForm);
    if (!validation.success) {
      const firstError = Object.values(validation.errors)[0] || 'Please provide valid report values.';
      alert(firstError);
      return;
    }

    setIsSavingReport(true);
    setSaveFeedback(null);
    try {
      const updated = await api.reports.updateEventReport(selectedEventId, {
        aiNarrative: {
          executiveSummary: editForm.executiveSummary,
          eventBackground: editForm.eventBackground,
          objectives: editForm.objectives,
          deliveryNarrative: editForm.deliveryNarrative,
          audienceOverview: editForm.audienceOverview,
          organizationsNarrative: editForm.organizationsNarrative,
          interestsNarrative: editForm.interestsNarrative,
          motivationNarrative: editForm.motivationNarrative,
          engagementNarrative: editForm.engagementNarrative,
          partnerImpactSummary: editForm.partnerImpactSummary,
          strategicConclusion: editForm.strategicConclusion,
          communityFindings: editForm.communityFindings,
          structuredRecommendations: {
            futureProgramming: editForm.futureProgramming,
            mentorship: editForm.mentorship,
            communityDevelopment: editForm.communityDevelopment,
          },
        },
        customNotes: editForm.customNotes,
        customSections: sections,
      });
      setReport(updated);
      setSaveFeedback('Report saved successfully!');
      setTimeout(() => {
        setIsEditModalOpen(false);
        setSaveFeedback(null);
      }, 1000);
    } catch (err: any) {
      alert(err.message || 'Failed to save report updates.');
    } finally {
      setIsSavingReport(false);
    }
  };

  const handleResetToAi = async () => {
    if (!selectedEventId) return;
    const confirmReset = window.confirm(
      'Are you sure you want to revert manual edits? This will restore the original Gemini AI narrative draft.'
    );
    if (!confirmReset) return;

    setIsResettingReport(true);
    try {
      const freshReport = await api.reports.resetEventReport(selectedEventId);
      setReport(freshReport);
      setSections(DEFAULT_STANDARD_SECTIONS);
      setEditForm({
        executiveSummary: freshReport.aiNarrative?.executiveSummary || '',
        eventBackground: freshReport.aiNarrative?.eventBackground || '',
        objectives: freshReport.aiNarrative?.objectives || '',
        deliveryNarrative: freshReport.aiNarrative?.deliveryNarrative || '',
        audienceOverview: freshReport.aiNarrative?.audienceOverview || '',
        organizationsNarrative: freshReport.aiNarrative?.organizationsNarrative || '',
        interestsNarrative: freshReport.aiNarrative?.interestsNarrative || '',
        motivationNarrative: freshReport.aiNarrative?.motivationNarrative || '',
        engagementNarrative: freshReport.aiNarrative?.engagementNarrative || '',
        partnerImpactSummary: freshReport.aiNarrative?.partnerImpactSummary || '',
        strategicConclusion: freshReport.aiNarrative?.strategicConclusion || '',
        customNotes: '',
        communityFindings: freshReport.aiNarrative?.communityFindings || '',
        futureProgramming: freshReport.aiNarrative?.structuredRecommendations?.futureProgramming || '',
        mentorship: freshReport.aiNarrative?.structuredRecommendations?.mentorship || '',
        communityDevelopment: freshReport.aiNarrative?.structuredRecommendations?.communityDevelopment || '',
      });
      setSaveFeedback('Reverted to AI draft!');
      setTimeout(() => {
        setIsEditModalOpen(false);
        setSaveFeedback(null);
      }, 1000);
    } catch (err: any) {
      alert(err.message || 'Failed to reset report.');
    } finally {
      setIsResettingReport(false);
    }
  };

  const handleRefreshStaleNarrative = async () => {
    if (!selectedEventId) return;
    if (report?.isCustomized) {
      const confirmRefresh = window.confirm(
        'Your saved report includes manual organizer edits, and the underlying event metrics have changed. Refreshing will regenerate the narrative from the latest verified metrics and clear those manual narrative edits. Continue?'
      );
      if (!confirmRefresh) return;
    }

    setIsResettingReport(true);
    try {
      const freshReport = await api.reports.resetEventReport(selectedEventId);
      setReport(freshReport);
      setSections(DEFAULT_STANDARD_SECTIONS);
    } catch (err: any) {
      alert(err.message || 'Failed to regenerate report narrative.');
    } finally {
      setIsResettingReport(false);
    }
  };

  // 1. Fetch events list strictly for the current organizer
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const isAdmin = user?.role === 'ADMIN';
        // When not admin, query events scoped strictly to this organizer
        const fetchedEvents = await api.events.getAll(isAdmin ? undefined : user?.id);

        // Security check: only events hosted by this organizer (unless admin)
        const userEvents = user?.id
          ? fetchedEvents.filter((e) => e.organizerId === user.id)
          : [];

        const availableEvents = isAdmin ? fetchedEvents : userEvents;

        // If the organizer has not hosted any events, show empty state immediately
        if (availableEvents.length === 0) {
          setEvents([]);
          setSelectedEventId('');
          setReport(null);
          return;
        }

        const sorted = [...availableEvents].sort((a, b) => {
          const stateA = api.getEventTimeStatus(a);
          const stateB = api.getEventTimeStatus(b);
          const stateRank = { ongoing: 1, upcoming: 2, past: 3 };
          if (stateRank[stateA] !== stateRank[stateB]) {
            return stateRank[stateA] - stateRank[stateB];
          }
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          if (stateA === 'upcoming') return dateA - dateB;
          return dateB - dateA;
        });

        setEvents(sorted);

        // Auto-select event: route id if it belongs to this organizer, or keep selected if valid, or first event
        let nextSelectedId = '';
        if (id && sorted.some((e) => e.id === id)) {
          nextSelectedId = id;
        } else if (selectedEventId && sorted.some((e) => e.id === selectedEventId)) {
          nextSelectedId = selectedEventId;
        } else {
          nextSelectedId = sorted[0].id;
        }

        setSelectedEventId(nextSelectedId);

        // If url id is invalid or belongs to another organizer, update the URL
        if (id && id !== nextSelectedId) {
          navigate(nextSelectedId ? `/organizer/reports/${nextSelectedId}` : '/organizer/reports', { replace: true });
        }
      } catch (err) {
        console.error('Failed to load events for reports:', err);
        setEvents([]);
        setSelectedEventId('');
        setReport(null);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [id, user?.id, user?.role, navigate]);

  // Sync selectedEventId if route param id changes, ensuring it is permitted
  useEffect(() => {
    if (id && id !== selectedEventId) {
      if (events.length > 0) {
        if (events.some((e) => e.id === id) || user?.role === 'ADMIN') {
          setSelectedEventId(id);
        }
      }
    }
  }, [id, events, user?.role, selectedEventId]);

  // 2. Fetch report data
  useEffect(() => {
    const fetchReport = async () => {
      if (!selectedEventId) {
        setReport(null);
        setReportLoading(false);
        return;
      }

      // Security check: event must be in allowed events list
      if (events.length > 0 && !events.some((e) => e.id === selectedEventId) && user?.role !== 'ADMIN') {
        setReport(null);
        setReportLoading(false);
        return;
      }

      setReportLoading(true);
      try {
        const data = await api.reports.getEventReport(selectedEventId);
        if (data && data.eventTitle) {
          setReport(data);
        } else {
          setReport(null);
        }
      } catch (err) {
        console.warn('Backend report fetch error:', err);
        setReport(null);
      } finally {
        setReportLoading(false);
      }
    };

    if (events.length > 0 && selectedEventId) {
      fetchReport();
    } else if (!loading && events.length === 0) {
      setReport(null);
      setReportLoading(false);
    }
  }, [selectedEventId, events, loading, user?.role]);

  const handleSelectEvent = (eventId: string) => {
    setSelectedEventId(eventId);
    navigate(`/organizer/reports/${eventId}`);
  };

  const handleExportCSV = async () => {
    if (!selectedEventId) return;
    await api.reports.exportCsv(selectedEventId);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };


  // Render Individual Report Section (Standard or Custom)
  const renderSectionItem = (section: IReportSectionItem, index: number) => {
    if (!report) return null;
    const sectionNumber = index + 1;

    if (section.type === 'custom') {
      return (
        <section
          key={section.id}
          id={section.id}
          className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
              <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                {sectionNumber}. {section.title}
              </h2>
            </div>
            {renderSectionHeaderActions(
              section,
              index,
              <button
                type="button"
                onClick={() => handleOpenEditCustomModal(section)}
                className="print:hidden text-xs text-[#63474D] hover:text-[#2D1F23] flex items-center gap-1 font-semibold px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                title="Edit Section"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Section
              </button>
            )}
          </div>

          <div className="text-xs sm:text-sm text-gray-800 leading-relaxed space-y-3">
            {section.content ? (
              renderFormattedNotes(section.content)
            ) : (
              <p className="text-xs text-gray-400 italic">No content in this section yet. Click 'Edit Section' to add content.</p>
            )}
          </div>
        </section>
      );
    }

    switch (section.key || section.id) {
      case 'sec-exec-summary':
        return (
          <section
        key={section.id}
        id="sec-exec-summary"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                {sectionNumber}. Executive Summary & Impact Overview
              </h2>
              </div>
              <div className="flex items-center gap-2">
                {renderSectionHeaderActions(
                  section,
                  index,
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal('summary')}
                    className="print:hidden text-xs text-[#63474D] hover:text-[#2D1F23] flex items-center gap-1 font-semibold px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    title="Edit Executive Summary"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Section
                  </button>
                )}
                {renderTelemetryPill('Verified Telemetry')}
              </div>
            </div>

            {/* At-a-Glance Event Key Parameters Bullet Points */}
            <div className="bg-[#FAF7F5] border border-[#E8DDD7] p-6 rounded-2xl space-y-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#63474D] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2A7B5F]" />
                  Event Highlights & Core Parameters
                </h3>
                {renderTelemetryPill('Verified Telemetry')}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-700 leading-relaxed">
                <div className="flex items-start gap-2.5 bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#63474D] mt-1.5 shrink-0" />
                  <div>
                    <strong className="text-[#2D1F23] block">Community Mobilization:</strong>
                    <span>
                      Recorded <strong>{report.totalRegistered}</strong> registered participant(s)
                      {getTotalOrganizationsCount(report) > 0 ? (
                        <> across <strong>{getTotalOrganizationsCount(report)}</strong> recorded organization(s).</>
                      ) : (
                        <> through Sheeba event registration.</>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#2A7B5F] mt-1.5 shrink-0" />
                  <div>
                    <strong className="text-[#2D1F23] block">Audited Check-in Fidelity:</strong>
                    <span>Recorded <strong>{report.totalAttended}</strong> verified physical check-ins via Sheeba's door QR system, achieving an authentic <strong>{report.attendanceRate}%</strong> attendance conversion rate.</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#AA767C] mt-1.5 shrink-0" />
                  <div>
                    <strong className="text-[#2D1F23] block">Audience Alignment:</strong>
                    <span>
                      {report.sampleInterests && report.sampleInterests.length > 0 ? (
                        <>Reported participant focus areas included <strong>{report.sampleInterests.slice(0, 4).join(', ')}</strong>.</>
                      ) : (
                        <>No specific interest tags were captured during registration for this event.</>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#FFA686] mt-1.5 shrink-0" />
                  <div>
                    <strong className="text-[#2D1F23] block">Verifiable Credentials Awarded:</strong>
                    <span>
                      Issued <strong>{getTotalBadgeRecords(report)}</strong> badge record(s) to <strong>{getUniqueBadgeHolders(report)}</strong> unique verified attendee(s) (an attendee may hold more than one badge type).
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Substantive Multi-Paragraph Executive Narrative */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Executive Narrative Synthesis
                </span>
                {renderNarrativeProvenancePill(report)}
              </div>
              <div className="text-xs sm:text-sm text-gray-800 leading-relaxed space-y-4 whitespace-pre-line">
                {report.aiNarrative?.executiveSummary || (
                  <p>
                    Hosted by <strong>{report.organizerName}</strong> in <strong>{report.eventLocation}</strong> on <strong>{report.eventDate}</strong>, <strong>{report.eventTitle}</strong> recorded <strong>{report.totalRegistered} registration(s)</strong>, with <strong>{report.totalAttended} attendee(s) verified</strong> through Sheeba's QR-based check-in system, resulting in a <strong>{report.attendanceRate}% verified attendance rate</strong>.
                  </p>
                )}
              </div>
            </div>

            {/* Visually Appealing Attendance Conversion & Verification Flow Diagram */}
            <div className="p-6 rounded-2xl border border-[#E8DDD7] bg-[#FAF7F5] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200/80 pb-3">
                <div>
                  <h3 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#63474D]" />
                    Audience Conversion & Verification Funnel
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Stage-by-stage progression from gross registration demand to audited on-site credentialing
                  </p>
                </div>
                <span className="text-[10px] font-mono font-bold text-[#63474D] bg-white px-2.5 py-1 rounded-lg border border-gray-200 shrink-0">
                  CONVERSION EFFICIENCY: {report.attendanceRate}%
                </span>
              </div>

              {/* Visual Funnel Multi-Bar Diagram */}
              <div className="space-y-3 pt-1">
                {/* Stage 1: Pipeline Registration */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#63474D] text-white flex items-center justify-center text-[10px] font-bold">1</span>
                      <span className="font-bold text-gray-800">Gross Registration Demand</span>
                    </div>
                    <span className="font-mono font-bold text-[#2D1F23]">
                      {report.totalRegistered} Registrants <span className="text-gray-500 font-normal">(100%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-gray-200/70 rounded-xl h-6 overflow-hidden p-0.5 shadow-inner">
                    <div
                      className="bg-gradient-to-r from-[#63474D] to-[#8C626C] h-full rounded-lg transition-all duration-700 flex items-center justify-end pr-2.5"
                      style={{ width: '100%' }}
                    >
                      <span className="text-[10px] font-bold text-white tracking-wider">TOP OF PIPELINE</span>
                    </div>
                  </div>
                </div>

                {/* Connector Arrow */}
                <div className="flex justify-center text-gray-400 -my-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>

                {/* Stage 2: Verified Physical Check-In */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#AA767C] text-white flex items-center justify-center text-[10px] font-bold">2</span>
                      <span className="font-bold text-gray-800">Verified Physical Check-In (Sheeba QR at Door)</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-900">
                      {report.totalAttended} Attendees <span className="text-[#2A7B5F] font-bold">({report.attendanceRate}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-gray-200/70 rounded-xl h-6 overflow-hidden p-0.5 shadow-inner">
                    <div
                      className="bg-gradient-to-r from-[#AA767C] to-[#2A7B5F] h-full rounded-lg transition-all duration-700 flex items-center justify-end pr-2.5"
                      style={{ width: `${Math.max(report.attendanceRate, 15)}%` }}
                    >
                      <span className="text-[10px] font-bold text-white tracking-wider">DOOR CONVERTED</span>
                    </div>
                  </div>
                </div>

                {/* Connector Arrow */}
                <div className="flex justify-center text-gray-400 -my-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>

                {/* Stage 3: Active Credentialed Engagement */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#2A7B5F] text-white flex items-center justify-center text-[10px] font-bold">3</span>
                      <span className="font-bold text-gray-800">Unique Attendees With Badges (Total Records: {getTotalBadgeRecords(report)})</span>
                    </div>
                    <span className="font-mono font-bold text-purple-900">
                      {getUniqueBadgeHolders(report)} Unique Holder(s) (
                      {report.totalAttended > 0
                        ? Math.min(Math.round((getUniqueBadgeHolders(report) / report.totalAttended) * 100), 100)
                        : 0}
                      % of attendees)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200/70 rounded-xl h-6 overflow-hidden p-0.5 shadow-inner">
                    <div
                      className="bg-gradient-to-r from-[#2A7B5F] to-purple-600 h-full rounded-lg transition-all duration-700 flex items-center justify-end pr-2.5"
                      style={{
                        width: `${Math.max(
                          report.totalRegistered > 0
                            ? (getUniqueBadgeHolders(report) / report.totalRegistered) * 100
                            : 0,
                          12
                        )}%`,
                      }}
                    >
                      <span className="text-[10px] font-bold text-white tracking-wider">CREDENTIALED</span>
                    </div>
                  </div>
                </div>

                {/* Connector Arrow */}
                <div className="flex justify-center text-gray-400 -my-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>

                {/* Stage 4: Check-in Timestamp Verification */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center text-[10px] font-bold">4</span>
                      <span className="font-bold text-gray-800">Recorded Check-in & Badge Audit Log</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-800 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      QR-Based Attendance Verification
                    </span>
                  </div>
                  <div className="w-full bg-gray-200/70 rounded-xl h-6 overflow-hidden p-0.5 shadow-inner">
                    <div
                      className="bg-gradient-to-r from-emerald-600 to-teal-700 h-full rounded-lg transition-all duration-700 flex items-center justify-end pr-2.5"
                      style={{ width: '100%' }}
                    >
                      <span className="text-[10px] font-bold text-white tracking-wider">TIMESTAMPED CHECK-IN</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Funnel Metrics Legend / Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-center">
                <div className="p-2.5 rounded-xl bg-white border border-gray-200">
                  <span className="text-[9px] uppercase font-bold text-gray-500 block">Audited Conversion</span>
                  <p className="font-mono text-sm font-black text-emerald-800">{report.attendanceRate}%</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-gray-200">
                  <span className="text-[9px] uppercase font-bold text-gray-500 block">Pre-Event Attrition</span>
                  <p className="font-mono text-sm font-black text-gray-700">{(100 - report.attendanceRate).toFixed(1)}%</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-gray-200">
                  <span className="text-[9px] uppercase font-bold text-gray-500 block">Unique Badge Holders / Records</span>
                  <p className="font-mono text-sm font-black text-purple-900">
                    {getUniqueBadgeHolders(report)} / {getTotalBadgeRecords(report)}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-gray-200">
                  <span className="text-[9px] uppercase font-bold text-gray-500 block">Verification Tech</span>
                  <p className="font-mono text-xs font-bold text-[#63474D]">Sheeba QR Audit</p>
                </div>
              </div>
            </div>
          </section>
        );
      case 'sec-about-event':
        return (
          <section
        key={section.id}
        id="sec-about-event"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                {sectionNumber}. Event Context & Strategic Objectives
              </h2>
              </div>
              {renderSectionHeaderActions(
                section,
                index,
                <>
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal('background')}
                    className="print:hidden text-xs text-[#63474D] hover:text-[#2D1F23] flex items-center gap-1 font-semibold px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    title="Edit Background & Objectives"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Context
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal('notes')}
                    className="print:hidden text-xs text-[#63474D] hover:text-[#2D1F23] flex items-center gap-1 font-semibold px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    title="Add / Edit Summit Notes & Proceedings"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Notes
                  </button>
                </>
              )}
            </div>

            {/* Event Background */}
            <div className="space-y-3">
              <h3 className="font-serif font-bold text-base text-[#2D1F23]">
                Event Background
              </h3>
              <div className="text-xs sm:text-sm text-gray-800 leading-relaxed space-y-3 whitespace-pre-line">
                {report.aiNarrative?.eventBackground || (
                  <p>
                    {report.eventTitle} was organized by {report.organizerName} in {report.eventLocation} on {report.eventDate}.
                  </p>
                )}
                {report.eventDescription &&
                  !report.aiNarrative?.eventBackground?.toLowerCase().includes(report.eventDescription.trim().toLowerCase().slice(0, 80)) && (
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 italic">
                    "{report.eventDescription}"
                  </div>
                )}
              </div>
            </div>

            {/* Objectives */}
            <div className="space-y-3 pt-2">
              <h3 className="font-serif font-bold text-base text-[#2D1F23]">
                Objectives
              </h3>
              <div className="text-xs sm:text-sm text-gray-800 leading-relaxed space-y-3 whitespace-pre-line">
                {report.aiNarrative?.objectives || (
                  <p>
                    Deliver the scheduled event program while tracking verified registration and door check-in participation via Sheeba.
                  </p>
                )}
              </div>
            </div>

            
            {/* Organizer Session Notes & Proceedings */}
            {report.customNotes && (
              <div className="p-6 sm:p-8 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] space-y-5">
                <div className="flex items-center justify-between border-b border-[#E8DDD7] pb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#63474D]" />
                    <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D1F23]">
                      Organizer Session Notes & Proceedings
                    </h3>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#63474D] bg-[#63474D]/10 px-2.5 py-1 rounded-full border border-[#63474D]/20">
                    Organizer Notes
                  </span>
                </div>
                <div className="space-y-4 text-xs sm:text-sm text-gray-800 leading-relaxed">
                  {renderFormattedNotes(report.customNotes)}
                </div>
              </div>
            )}

            {/* Graphical Representation: Pre-Event Registration Demand & Acquisition Momentum */}
            {(() => {
              const isDemo = report.eventId === DEMO_EVENT.id;
              const rawRegData = (report.registrationsOverTime && report.registrationsOverTime.length > 0)
                ? report.registrationsOverTime
                : isDemo
                ? [
                    { date: 'Aug 25', count: 24 },
                    { date: 'Aug 28', count: 52 },
                    { date: 'Sep 01', count: 88 },
                    { date: 'Sep 03', count: 56 },
                    { date: 'Sep 05', count: 30 },
                  ]
                : [];

              const postRegData = (report.postEventRegistrationsOverTime || []).map((d) => ({
                date: d?.date || 'Date',
                count: Number(d?.count) || 0,
              }));
              const preEventTotal = report.registrationWindowStats?.preEventCount ?? rawRegData.reduce((acc, d) => acc + (Number(d?.count) || 0), 0);
              const postEventTotal = report.registrationWindowStats?.postEventCount ?? postRegData.reduce((acc, d) => acc + d.count, 0);

              const regData = rawRegData.map((d) => ({
                date: d?.date || 'Date',
                count: Number(d?.count) || 0,
              }));

              const maxBatch = regData.length > 0 ? Math.max(...regData.map((d) => d.count), 1) : 1;
              let runningTotal = 0;
              const cumulativeData = regData.map((d) => {
                runningTotal += d.count;
                return { ...d, cumulative: runningTotal };
              });
              const peakBatch = regData.length > 0
                ? regData.reduce((prev, curr) => (curr.count > prev.count ? curr : prev), regData[0])
                : null;

              return (
                <div className="p-6 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200/80 pb-3">
                    <div>
                      <h4 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#63474D]" />
                        Pre-Event Registration Demand & Acquisition Momentum
                      </h4>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Demand trajectory and registration surges recorded across promotional release windows
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-[#63474D] bg-white px-2.5 py-1 rounded-full border border-gray-200 self-start sm:self-auto">
                      Peak Inflow Surge: {peakBatch ? `${peakBatch.date} (+${peakBatch.count} signups)` : 'No signups recorded'}
                    </span>
                  </div>

                  {/* Dual Trajectory Visual: Bar Surge + Cumulative Progress */}
                  {cumulativeData.length === 0 ? (
                    <div className="h-40 flex flex-col items-center justify-center text-gray-400 text-xs border-b border-gray-200">
                      <p>No registration records recorded for this event yet.</p>
                    </div>
                  ) : (
                    <div className="pt-4 pb-2">
                      <div className="flex items-end justify-around gap-2 sm:gap-4 h-40 border-b border-gray-200 px-2 pb-2">
                        {cumulativeData.map((item, idx) => {
                          const barHeight = Math.max(Math.round(((item.count || 0) / maxBatch) * 100), 15);
                          const isPeak = peakBatch ? item.date === peakBatch.date : false;
                          return (
                            <div key={idx} className="flex flex-col items-center h-full justify-end group flex-1 max-w-24">
                              {/* Value badge */}
                              <div className="flex flex-col items-center mb-1.5 transition-transform group-hover:scale-105">
                                <span
                                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shadow-2xs ${
                                    isPeak
                                      ? 'bg-[#63474D] text-white ring-2 ring-[#63474D]/20'
                                      : 'bg-white text-gray-700 border border-gray-200'
                                  }`}
                                >
                                  +{item.count}
                                </span>
                                <span className="text-[9px] font-mono text-gray-400 mt-0.5">
                                  ∑ {item.cumulative}
                                </span>
                              </div>
                              {/* Bar */}
                              <div className="w-full max-w-14 bg-white rounded-t-lg overflow-hidden p-0.5 h-full flex items-end border border-gray-200/60 shadow-inner">
                                <div
                                  className={`w-full rounded-t-md transition-all duration-700 ${
                                    isPeak
                                      ? 'bg-gradient-to-t from-[#63474D] to-[#AA767C]'
                                      : 'bg-gradient-to-t from-[#AA767C]/80 to-[#FFA686]/80'
                                  }`}
                                  style={{ height: `${barHeight}%` }}
                                />
                              </div>
                              {/* Label */}
                              <span className={`text-[10px] font-bold mt-2 text-center whitespace-nowrap ${isPeak ? 'text-[#63474D]' : 'text-gray-500'}`}>
                                {item.date}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Summary Metric Pills */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-center text-xs">
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200">
                      <span className="text-[10px] font-bold text-gray-500 uppercase block">Pre/On-Event Registrations</span>
                      <strong className="text-[#2D1F23] font-mono text-sm">{preEventTotal} Candidates</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200">
                      <span className="text-[10px] font-bold text-gray-500 uppercase block">Final 72-Hour Window</span>
                      <strong className="text-emerald-800 font-mono text-sm">
                        {typeof report.registrationWindowStats?.final72HoursCount === 'number'
                          ? `${report.registrationWindowStats.final72HoursRateOfTotal}% (${report.registrationWindowStats.final72HoursCount} of ${report.totalRegistered})`
                          : regData.length > 0 && preEventTotal > 0
                          ? `${Math.round((regData.slice(-3).reduce((sum, d) => sum + (d?.count || 0), 0) / preEventTotal) * 100)}% final window`
                          : '0%'}
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200">
                      <span className="text-[10px] font-bold text-gray-500 uppercase block">Post-Event Registrations</span>
                      <strong className={`font-mono text-sm ${postEventTotal > 0 ? 'text-amber-700' : 'text-gray-700'}`}>
                        {postEventTotal} Recorded
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200">
                      <span className="text-[10px] font-bold text-gray-500 uppercase block">Registration Mechanism</span>
                      <strong className="text-[#63474D]">Sheeba Public Portal</strong>
                    </div>
                  </div>
                  {postEventTotal > 0 && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                      <strong>Separated Post-Event Registrations ({postEventTotal}):</strong>{' '}
                      {postRegData.map((d) => `${d.date} (+${d.count})`).join(', ') || 'Recorded after event day cutoff'}. These entries are timestamped after {report.eventDate} and are excluded from pre-event acquisition momentum above.
                    </div>
                  )}
                </div>
              );
            })()}
          </section>
        );
      case 'sec-delivery':
        return (
          <section
        key={section.id}
        id="sec-delivery"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                {sectionNumber}. Program Delivery & Check-in Fidelity
              </h2>
              </div>
              {renderSectionHeaderActions(
                section,
                index,
                <button
                  type="button"
                  onClick={() => handleOpenEditModal('delivery')}
                  className="print:hidden text-xs text-[#63474D] hover:text-[#2D1F23] flex items-center gap-1 font-semibold px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  title="Edit Event Delivery Narrative"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Delivery
                </button>
              )}
            </div>

            <div className="text-xs sm:text-sm text-gray-800 leading-relaxed space-y-3 whitespace-pre-line">
              {report.aiNarrative?.deliveryNarrative || (
                <p>
                  The event was delivered on {report.eventDate} in {report.eventLocation}. Registration was managed through Sheeba, allowing participants to provide standardized demographic information alongside event-specific responses requested by the organizer.
                  <br /><br />
                  On the day of the event, attendees were verified through Sheeba's QR-based check-in process. This provided a timestamped record of attendance and enabled the organizers to distinguish between registered participants and individuals who physically attended the event.
                  <br /><br />
                  Of the {report.totalRegistered} individuals who registered for the event, {report.totalAttended} were recorded as having checked in. This represents a verified attendance rate of {report.attendanceRate}%, meaning approximately {Math.round((report.attendanceRate / 100) * 4)} out of every 4 registered participants attended the event.
                </p>
              )}
            </div>

            {/* Delivery Data Callout Box */}
            <div className="grid grid-cols-3 gap-4 p-5 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Registration Volume</span>
                <p className="font-serif text-2xl font-black text-[#2D1F23] mt-1">{report.totalRegistered}</p>
              </div>
              <div className="border-x border-gray-200">
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Verified In-Person</span>
                <p className="font-serif text-2xl font-black text-emerald-800 mt-1">{report.totalAttended}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Verified Rate</span>
                <p className="font-serif text-2xl font-black text-[#63474D] mt-1">{report.attendanceRate}%</p>
              </div>
            </div>
          </section>
        );
      case 'sec-audience':
        return (
          <section
        key={section.id}
        id="sec-audience"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                {sectionNumber}. Who the Event Reached
              </h2>
              </div>
              {renderSectionHeaderActions(
                section,
                index,
                <button
                  type="button"
                  onClick={() => handleOpenEditModal('delivery')}
                  className="print:hidden text-xs text-[#63474D] hover:text-[#2D1F23] flex items-center gap-1 font-semibold px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  title="Edit Audience Overview"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Audience
                </button>
              )}
            </div>

            {/* Audience Overview Narrative */}
            <div className="space-y-2">
              <h3 className="font-serif font-bold text-base text-[#2D1F23]">
                Audience Overview
              </h3>
              <div className="text-xs sm:text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                {report.aiNarrative?.audienceOverview || (
                  <p>
                    {report.rolesBreakdown && report.rolesBreakdown.length > 0
                      ? `Registration records captured ${report.rolesBreakdown.length} distinct participant role group(s) across ${report.totalRegistered} total registration(s).`
                      : `A total of ${report.totalRegistered} registration(s) were recorded for this event. No role-specific breakdown was captured during registration.`}
                  </p>
                )}
              </div>
            </div>

            {/* Primary Roles Visual Distribution */}
            <div className="p-5 rounded-2xl border border-gray-200 bg-white space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-gray-600">
                  {report.roleResponseStats?.questionLabel || 'Primary Participant Profile Breakdown'}
                </h4>
                {report.roleResponseStats && (
                  <span className="text-[11px] font-medium text-gray-600 bg-[#FAF7F5] px-2.5 py-0.5 rounded-full border border-[#E8DDD7]">
                    Based on <strong>{report.roleResponseStats.validResponses}</strong> valid responses out of <strong>{report.roleResponseStats.totalRegistrations}</strong> registrations ({report.roleResponseStats.unanswered} unanswered)
                  </span>
                )}
              </div>
              {report.rolesBreakdown && report.rolesBreakdown.length > 0 ? (
                <div className="space-y-3">
                  {report.rolesBreakdown.map((r, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-gray-800">{r.role}</span>
                        <span className="font-bold text-[#2D1F23]">{r.percentage}% ({r.count ?? 0} registrants)</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-[#63474D] h-full rounded-full transition-all duration-500"
                          style={{ width: `${r.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 italic">No participant profile or demographic data recorded.</p>
              )}
            </div>

            {/* Professional Experience / Startup Stage Narrative */}
            <div className="space-y-2 pt-2">
              <h3 className="font-serif font-bold text-base text-[#2D1F23]">
                {report.roleResponseStats?.dimensionType === 'startup_stage'
                  ? 'Startup Maturity & Stage Summary'
                  : 'Professional Background Summary'}
              </h3>
              <div className="text-xs sm:text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                {report.aiNarrative?.experienceNarrative || (
                  <p>
                    {report.rolesBreakdown && report.rolesBreakdown.length > 0
                      ? report.roleResponseStats
                        ? `Maturity/profile percentages above use the ${report.roleResponseStats.validResponses} valid registration responses as the denominator (${report.roleResponseStats.unanswered} unanswered out of ${report.roleResponseStats.totalRegistrations} total registrations; distinct from ${report.totalAttended} verified physical attendees).`
                        : `Breakdown is based solely on participant responses collected during registration.`
                      : `No professional experience or stage-level responses were collected for this event.`}
                  </p>
                )}
              </div>
            </div>
          </section>
        );
      case 'sec-orgs':
        return (
          <section
        key={section.id}
        id="sec-orgs"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                  {sectionNumber}. Organizations and Community Reach
                </h2>
              </div>
              {renderSectionHeaderActions(section, index)}
            </div>

            <div className="text-xs sm:text-sm text-gray-800 leading-relaxed whitespace-pre-line">
              {report.aiNarrative?.organizationsNarrative || (
                <p>
                  {getTotalOrganizationsCount(report) > 0
                    ? `Participants reported affiliations with ${getTotalOrganizationsCount(report)} distinct organization(s) during registration.`
                    : `No organizational affiliations were recorded during registration for this event.`}
                </p>
              )}
            </div>

            {/* Organizations & Institutions Represented */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="font-serif font-bold text-sm text-[#2D1F23]">
                    Organizations & Institutions Represented
                  </h3>
                  {getTotalOrganizationsCount(report) > 0 && (
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {getTotalOrganizationsCount(report)} distinct normalized organization(s)
                      {typeof report.totalOrganizationAffiliations === 'number'
                        ? ` across ${report.totalOrganizationAffiliations} registration affiliation response(s)`
                        : ''}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {getTotalOrganizationsCount(report) > (report.topOrganizations?.length ?? 0) && (
                    <span className="text-[11px] text-gray-500">
                      Showing top {report.topOrganizations?.length} of {getTotalOrganizationsCount(report)} distinct orgs
                    </span>
                  )}
                  {renderTelemetryPill('Verified Telemetry')}
                </div>
              </div>
              {report.topOrganizations && report.topOrganizations.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {report.topOrganizations.map((org, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl border border-gray-200 bg-white flex items-center justify-between gap-2 text-xs shadow-2xs"
                    >
                      <span className="font-medium text-gray-900 truncate" title={org.name}>
                        {org.name}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FAF7F5] border border-gray-200 font-bold text-[10px] text-[#63474D] shrink-0">
                        {org.count ?? 0} {(org.count ?? 0) === 1 ? 'attendee' : 'attendees'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 italic">No organization or startup affiliations reported.</p>
              )}
            </div>
          </section>
        );
      case 'sec-interests':
        return (
          <section
        key={section.id}
        id="sec-interests"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                  {sectionNumber}. Areas of Interest
                </h2>
              </div>
              {renderSectionHeaderActions(section, index)}
            </div>

            <div className="text-xs sm:text-sm text-gray-800 leading-relaxed whitespace-pre-line">
              {report.aiNarrative?.interestsNarrative || (
                <p>
                  {report.sampleInterests && report.sampleInterests.length > 0
                    ? `Participant registration submissions highlighted interest in: ${report.sampleInterests.join(', ')}.`
                    : `No specific area-of-interest responses were recorded during registration for this event.`}
                </p>
              )}
            </div>

            {/* Graphical Representation: Industry & Technology Domain Distribution */}
            {(() => {
              const interestData = (report.interestsBreakdown && report.interestsBreakdown.length > 0)
                ? report.interestsBreakdown
                : [];

              if (interestData.length === 0) {
                return (
                  <div className="p-6 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] text-center text-xs text-gray-500 italic">
                    No industry or area of interest data recorded for this event.
                  </div>
                );
              }

              return (
                <div className="p-6 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200/80 pb-3">
                    <div>
                      <h4 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#63474D]" />
                        Industry & Technology Domain Distribution
                      </h4>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {report.interestResponseStats
                          ? `Relative selection frequency across ${report.interestResponseStats.validResponses} valid responses out of ${report.interestResponseStats.totalRegistrations} registrations (${report.interestResponseStats.unanswered} unanswered)`
                          : 'Relative selection frequency indicated across registered participants'}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-[#63474D] bg-white px-2.5 py-1 rounded-full border border-gray-200 self-start sm:self-auto">
                      #1 Core Focus: {interestData[0]?.name || 'N/A'}
                    </span>
                  </div>

                  <div className="space-y-3 pt-1">
                    {interestData.map((item, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded bg-[#63474D]/10 text-[#63474D] text-[10px] font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="font-semibold text-gray-800">{item.name}</span>
                          </div>
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="text-gray-500 font-normal">{item.count} participants</span>
                            <span className="font-bold text-[#2D1F23]">{item.percentage}%</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200/70 rounded-full h-2.5 overflow-hidden p-0.5">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#63474D] via-[#8C626C] to-[#AA767C] transition-all duration-700"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Interest Tags */}
            {report.sampleInterests && report.sampleInterests.length > 0 && (
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Primary Technology Disciplines Reported
                </h3>
                <div className="flex flex-wrap gap-2">
                  {report.sampleInterests.map((interest, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-xl bg-gray-100 border border-gray-200 text-xs text-gray-800 font-medium"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        );
      case 'sec-motivations':
        return (
          <section
        key={section.id}
        id="sec-motivations"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                  {sectionNumber}. Attendee Motivation
                </h2>
              </div>
              {renderSectionHeaderActions(section, index)}
            </div>

            <div className="text-xs sm:text-sm text-gray-800 leading-relaxed whitespace-pre-line">
              {report.aiNarrative?.motivationNarrative || (
                <p>
                  {report.goalsBreakdown && report.goalsBreakdown.length > 0
                    ? `Participant goals captured during registration include ${report.goalsBreakdown.map((g) => `${g.goal} (${g.percentage}%)`).join(', ')}.`
                    : `No specific attendee motivation or goal responses were recorded during registration for this event.`}
                </p>
              )}
            </div>

            {/* Motivation Bars */}
            <div className="p-5 rounded-2xl border border-gray-200 bg-white space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-gray-600">
                  Reported Motivation Breakdown
                </h3>
                {report.goalResponseStats && (
                  <span className="text-[11px] font-medium text-gray-600 bg-[#FAF7F5] px-2.5 py-0.5 rounded-full border border-[#E8DDD7]">
                    Based on <strong>{report.goalResponseStats.validResponses}</strong> valid responses out of <strong>{report.goalResponseStats.totalRegistrations}</strong> registrations ({report.goalResponseStats.unanswered} unanswered)
                  </span>
                )}
              </div>
              {report.goalsBreakdown && report.goalsBreakdown.length > 0 ? (
                <div className="space-y-2.5">
                  {report.goalsBreakdown.map((g, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-gray-800">{g.goal}</span>
                        <span className="font-bold text-[#2D1F23]">{g.percentage}% ({g.count ?? 0} registrants)</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-[#AA767C] h-full rounded-full transition-all duration-500"
                          style={{ width: `${g.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 italic">No attendee motivation data recorded for this event.</p>
              )}
            </div>
          </section>
        );
      case 'sec-engagement':
        return (
          <section
        key={section.id}
        id="sec-engagement"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                  {sectionNumber}. Engagement & Participation
                </h2>
              </div>
              {renderSectionHeaderActions(section, index)}
            </div>

            <div className="text-xs sm:text-sm text-gray-800 leading-relaxed whitespace-pre-line">
              {report.aiNarrative?.engagementNarrative || (
                <p>
                  Attendance data provides evidence that participants arrived at the event, while participation badges show role-based credentials issued across verified attendees.
                  <br /><br />
                  Of the {report.totalAttended} verified attendee(s), {getUniqueBadgeHolders(report)} unique attendee(s) hold at least one credential across {getTotalBadgeRecords(report)} total badge record(s) ({report.badgeDistribution?.attended ?? 0} Attended, {report.badgeDistribution?.participant ?? 0} Participant, {report.badgeDistribution?.speaker ?? 0} Speaker, and {report.badgeDistribution?.winner ?? 0} Winner). Because an attendee can earn multiple badge types, badge record totals represent cumulative award rows rather than distinct people.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] text-xs">
              <span className="text-gray-700">
                <strong>{getUniqueBadgeHolders(report)}</strong> unique badged attendee(s) out of <strong>{report.totalAttended}</strong> verified attendees
              </span>
              <span className="font-mono font-bold text-[#63474D]">
                {getTotalBadgeRecords(report)} total badge award record(s)
              </span>
            </div>

            {/* Credential Distribution Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[
                { label: 'Attended Badges', count: report.badgeDistribution?.attended ?? 0, icon: '✅', color: 'border-emerald-200 bg-emerald-50/60' },
                { label: 'Participant Badges', count: report.badgeDistribution?.participant ?? 0, icon: '🎖️', color: 'border-blue-200 bg-blue-50/60' },
                { label: 'Speaker Badges Awarded', count: report.badgeDistribution?.speaker ?? 0, icon: '🎤', color: 'border-purple-200 bg-purple-50/60' },
                { label: 'Winner Badges Awarded', count: report.badgeDistribution?.winner ?? 0, icon: '🏆', color: 'border-amber-200 bg-amber-50/60' },
              ].map((b, idx) => (
                <div key={idx} className={`p-4 rounded-2xl border ${b.color} text-center space-y-1`}>
                  <span className="text-2xl block">{b.icon}</span>
                  <p className="font-serif text-2xl font-black">{b.count}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider opacity-75">{b.label}</p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-gray-500">
              Counts represent active badge records awarded in Sheeba&apos;s badge table ({getUniqueBadgeHolders(report)} unique verified attendee(s) hold at least one credential). A value of 0 for Speaker Badges Awarded reflects digital badges issued on Sheeba and does not contradict speakers listed in organizer session notes.
            </p>
          </section>
        );
      case 'sec-voice':
        return (
          <section
        key={section.id}
        id="sec-voice"
              className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                  {sectionNumber}. Participant Experience & Feedback
                </h2>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {renderTelemetryPill('Verified Registration Responses')}
                {renderSectionHeaderActions(section, index)}
              </div>
            </div>

              {report.aiNarrative?.attendeeVoice && report.aiNarrative.attendeeVoice.length > 0 ? (
                <>
                  <p className="text-xs text-gray-600">
                    Selected reflections and feedback shared verbatim by registrants in registration responses:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {report.aiNarrative.attendeeVoice.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl border border-gray-200 bg-[#FAF7F5] space-y-3 relative flex flex-col justify-between"
                      >
                        <Quote className="w-5 h-5 text-[#AA767C] opacity-40" />
                        <p className="text-xs text-gray-800 italic leading-relaxed">
                          "{item.quote}"
                        </p>
                        <div className="pt-2 border-t border-gray-200">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] block">
                            {item.theme}
                          </span>
                          <p className="text-[10px] text-gray-500 mt-0.5">{item.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-gray-500 italic">
                  Participant experience and feedback entries will appear once custom registration responses or qualitative feedback are recorded.
                </p>
              )}
            </section>
        );
      case 'sec-ai-analysis':
        return (
          <section
        key={section.id}
        id="sec-ai-analysis"
              className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                  {sectionNumber}. Audience Insights & Analysis
                </h2>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {renderNarrativeProvenancePill(report)}
                {renderSectionHeaderActions(section, index)}
              </div>
            </div>

              {report.aiNarrative?.audienceDeepAnalysis ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs sm:text-sm">
                  <div className="p-5 rounded-2xl border border-gray-200 bg-white space-y-2">
                    <h3 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#63474D]" />
                      Audience Profile
                    </h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {report.aiNarrative.audienceDeepAnalysis.profile}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl border border-gray-200 bg-white space-y-2">
                    <h3 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-[#63474D]" />
                      Key Thematic Drivers
                    </h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {report.aiNarrative.audienceDeepAnalysis.keyThemes}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl border border-gray-200 bg-white space-y-2">
                    <h3 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-[#63474D]" />
                      Emerging Interests
                    </h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {report.aiNarrative.audienceDeepAnalysis.emergingInterests}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl border border-gray-200 bg-white space-y-2">
                    <h3 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-[#63474D]" />
                      Community Opportunities
                    </h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {report.aiNarrative.audienceDeepAnalysis.communityOpportunities}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-500 italic">
                  Audience thematic analysis and profile synthesis will appear here once computed from event data.
                </p>
              )}
            </section>
        );
      case 'sec-findings':
        return (
          <section
        key={section.id}
        id="sec-findings"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                  {sectionNumber}. Key Empirical Findings
                </h2>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {renderNarrativeProvenancePill(report)}
                {renderSectionHeaderActions(section, index)}
              </div>
            </div>

            {report.aiNarrative?.keyFindings && report.aiNarrative.keyFindings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {report.aiNarrative.keyFindings.map((f, i) => (
                  <div
                    key={i}
                    className="p-5 rounded-2xl border border-gray-200 bg-[#FAF7F5] space-y-2"
                  >
                    <h3 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2A7B5F] shrink-0" />
                      {f.title}
                    </h3>
                    <p className="text-xs text-gray-700 leading-relaxed">{f.evidence}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">Key findings will appear once generated from verified attendance data.</p>
            )}
          </section>
        );
      case 'sec-recommendations':
        return (
          <section
        key={section.id}
        id="sec-recommendations"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                  {sectionNumber}. Opportunities & Recommendations
                </h2>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {renderNarrativeProvenancePill(report)}
                {renderSectionHeaderActions(section, index)}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-amber-200/80 bg-amber-50/40 text-amber-950 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                  Future Programming
                </span>
                <p className="text-xs leading-relaxed font-medium">
                  {report.aiNarrative?.structuredRecommendations?.futureProgramming ||
                    (report.sampleInterests && report.sampleInterests.length > 0
                      ? `Align future sessions with recorded attendee interests such as ${report.sampleInterests.slice(0, 3).join(', ')}.`
                      : 'Collect structured topic preferences during registration to tailor future event programming.')}
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-amber-200/80 bg-amber-50/40 text-amber-950 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                  Mentorship
                </span>
                <p className="text-xs leading-relaxed font-medium">
                  {report.aiNarrative?.structuredRecommendations?.mentorship ||
                    (report.rolesBreakdown && report.rolesBreakdown.length > 0
                      ? `Structure networking and mentorship tracks around recorded attendee profiles (${report.rolesBreakdown.slice(0, 2).map((r) => r.role).join(', ')}).`
                      : 'Capture participant background and experience levels in registration questions to guide mentorship tracks.')}
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-amber-200/80 bg-amber-50/40 text-amber-950 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                  Community Development
                </span>
                <p className="text-xs leading-relaxed font-medium">
                  {report.aiNarrative?.structuredRecommendations?.communityDevelopment ||
                    (getTotalOrganizationsCount(report) > 0
                      ? `Build follow-up collaborations with the ${getTotalOrganizationsCount(report)} organization(s) represented in registration records.`
                      : 'Enable optional organization/affiliation fields at registration to identify institutional partnership opportunities.')}
                </p>
              </div>
            </div>
          </section>
        );
      case 'sec-partner-impact':
        return (
          <section
        key={section.id}
        id="sec-partner-impact"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-4 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                {sectionNumber}. Sponsor & Partner Impact
              </h2>
              </div>
              {renderSectionHeaderActions(
                section,
                index,
                <button
                  type="button"
                  onClick={() => handleOpenEditModal('conclusion')}
                  className="print:hidden text-xs text-[#63474D] hover:text-[#2D1F23] flex items-center gap-1 font-semibold px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  title="Edit Partner Impact Summary"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Partners
                </button>
              )}
            </div>

            <div className="text-xs sm:text-sm text-gray-800 leading-relaxed space-y-3 whitespace-pre-line bg-[#FAF7F5] p-6 rounded-2xl border border-[#E8DDD7]">
              <div className="flex items-center justify-end">
                {renderNarrativeProvenancePill(report)}
              </div>
              {report.aiNarrative?.partnerImpactSummary || (
                <p>
                  {report.eventTitle} generated {report.totalRegistered} registration(s) and {report.totalAttended} verified in-person attendee(s) ({report.attendanceRate}% verified turnout)
                  {getTotalOrganizationsCount(report) > 0
                    ? `, with participant affiliations recorded across ${getTotalOrganizationsCount(report)} distinct organization(s).`
                    : '.'}
                </p>
              )}
            </div>

            <div className="p-5 rounded-2xl border border-gray-200 bg-white space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-serif font-bold text-sm text-[#2D1F23]">
                  Platform Sponsor &amp; Exhibitor Records
                </h3>
                {renderTelemetryPill('Verified Telemetry')}
              </div>
              {report.sponsorsAndExhibitors && report.sponsorsAndExhibitors.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {report.sponsorsAndExhibitors.map((s, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-gray-200 bg-[#FAF7F5] flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-[#2D1F23] truncate">{s.businessName}</p>
                        <p className="text-[10px] text-gray-500">
                          {s.source === 'sponsorship' ? 'Sponsor' : 'Exhibitor / Partner'}
                          {s.category ? ` · ${s.category}` : ''} · {s.status}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-[#63474D] shrink-0">
                        {s.isPaid && s.amount > 0 ? `${s.amount.toLocaleString()} ${s.currency}` : 'Partner Booth'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 leading-relaxed">
                  No formal sponsor deals or confirmed exhibitor booth records were linked directly to this event on Sheeba. Institutional organizations summarized elsewhere in this report reflect participant registration affiliations.
                </p>
              )}
            </div>
          </section>
        );
      case 'sec-conclusion':
        return (
          <section
        key={section.id}
        id="sec-conclusion"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                {sectionNumber}. Strategic Conclusion & Executive Summary
              </h2>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {renderSectionHeaderActions(
                  section,
                  index,
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal('conclusion')}
                    className="print:hidden text-xs text-[#63474D] hover:text-[#2D1F23] flex items-center gap-1 font-semibold px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    title="Edit Strategic Conclusion"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Conclusion
                  </button>
                )}
                {renderNarrativeProvenancePill(report)}
              </div>
            </div>

            {/* Strategic Narrative Multi-Paragraph Synthesis */}
            <div className="text-xs sm:text-sm text-gray-800 leading-relaxed space-y-4 whitespace-pre-line bg-[#FAF7F5] p-6 rounded-2xl border border-[#E8DDD7]">
              {report.aiNarrative?.strategicConclusion ? (
                <p>{report.aiNarrative.strategicConclusion}</p>
              ) : (
                <p>
                  <strong>{report.eventTitle}</strong> recorded <strong>{report.totalRegistered} registration(s)</strong> and <strong>{report.totalAttended} verified check-in(s)</strong> via Sheeba's QR verification system, representing a <strong>{report.attendanceRate}% verified attendance rate</strong>
                  {getTotalOrganizationsCount(report) > 0
                    ? ` across ${getTotalOrganizationsCount(report)} recorded organization(s).`
                    : '.'}
                </p>
              )}
            </div>

            {/* 4-Pillar Executive Impact Scorecard */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-serif font-bold text-sm text-[#2D1F23]">
                  Executive Impact Scorecard
                </h3>
                {renderTelemetryPill('Verified Telemetry')}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-1 text-center">
                  <span className="text-[9px] uppercase font-bold text-emerald-700 block tracking-wider">
                    Turnout Conversion
                  </span>
                  <p className="font-serif text-2xl font-black text-emerald-900">
                    {report.attendanceRate}%
                  </p>
                  <span className="text-[10px] text-emerald-700 block">
                    {report.totalAttended} of {report.totalRegistered} checked in
                  </span>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/50 space-y-1 text-center">
                  <span className="text-[9px] uppercase font-bold text-blue-700 block tracking-wider">
                    Organizations Reached
                  </span>
                  <p className="font-serif text-2xl font-black text-blue-900">
                    {getTotalOrganizationsCount(report)}
                  </p>
                  <span className="text-[10px] text-blue-700 block">
                    Recorded Affiliations
                  </span>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/50 space-y-1 text-center">
                  <span className="text-[9px] uppercase font-bold text-purple-700 block tracking-wider">
                    Primary Cohort
                  </span>
                  <p className="font-serif text-2xl font-black text-purple-900">
                    {report.rolesBreakdown?.[0]?.percentage || 0}%
                  </p>
                  <span className="text-[10px] text-purple-700 block truncate" title={report.rolesBreakdown?.[0]?.role}>
                    {report.rolesBreakdown?.[0]?.role || 'Registered Cohort'}
                  </span>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/50 space-y-1 text-center">
                  <span className="text-[9px] uppercase font-bold text-amber-700 block tracking-wider">
                    Badge Records Issued
                  </span>
                  <p className="font-serif text-2xl font-black text-amber-900">
                    {getTotalBadgeRecords(report)}
                  </p>
                  <span className="text-[10px] text-amber-700 block">
                    {getUniqueBadgeHolders(report)} unique badge holder(s)
                  </span>
                </div>
              </div>
            </div>

            {/* Strategic Forward Horizon / Recommendations */}
            <div className="space-y-3 pt-2">
              <h3 className="font-serif font-bold text-sm text-[#2D1F23]">
                Forward Horizon: Next-Cycle Strategic Roadmap
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white border border-gray-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#63474D] text-white flex items-center justify-center text-[10px] font-bold">01</span>
                    <h4 className="text-xs font-bold text-gray-900">Immediate (0–30 Days)</h4>
                  </div>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    Distribute audited attendance credentials to verified attendees and conduct post-event feedback surveys to identify high-potential candidates for partner follow-ups.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-gray-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#AA767C] text-white flex items-center justify-center text-[10px] font-bold">02</span>
                    <h4 className="text-xs font-bold text-gray-900">Mid-Term (30–90 Days)</h4>
                  </div>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    Form technical study cohorts around high-demand interest areas ({report.interestsBreakdown?.[0]?.name || report.sampleInterests?.[0] || 'Key Sector Priorities'}) and host curated partner challenge sessions.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-gray-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#2A7B5F] text-white flex items-center justify-center text-[10px] font-bold">03</span>
                    <h4 className="text-xs font-bold text-gray-900">Strategic (90–180 Days)</h4>
                  </div>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    Scale to regional summit footprint, leveraging verified historical attendance metrics to secure multi-year institutional sponsorships and university partnerships.
                  </p>
                </div>
              </div>
            </div>

            {/* Audited Attendee Feedback & Sentiment for Sponsors */}
            <div className="pt-6 border-t border-gray-200">
              <ReviewsSection
                eventId={selectedEventId}
                eventTitle={report.eventTitle}
                isSponsorView={true}
              />
            </div>

            {/* Formal Attestation & Sign-off Block */}
            <div className="p-5 rounded-2xl border border-gray-200 bg-[#FAF7F5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                  Report Attestation & Executive Endorsement
                </span>
                <p className="text-xs font-bold text-[#2D1F23]">
                  {report.organizerName} · Organizing Committee
                </p>
                <p className="text-[10px] text-gray-500">
                  Certified against physical QR verification logs and attendee submissions on Sheeba platform.
                </p>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-200">
                <div className="text-right">
                  <span className="text-[9px] font-mono text-gray-400 block uppercase font-bold">Audit Seal</span>
                  <span className="text-[10px] font-mono font-bold text-emerald-800">SHEEBA-VERIFIED-2026</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800">
                  <ShieldCheck className="w-6 h-6" />
                </div>
              </div>
            </div>
          </section>
        );
      case 'sec-ledger':
        return (
          <section
        key={section.id}
        id="sec-ledger"
            className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-10 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none print:space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#63474D]"></span>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#2D1F23]">
                {sectionNumber}. Verified Attendee Register
              </h2>
              </div>
              <div className="flex items-center gap-3">
                {renderSectionHeaderActions(section, index)}
                <span className="text-[11px] text-gray-500 font-mono">
                  {report.totalRegistered} Registered · {report.totalAttended} Verified In-Person
                </span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <h3 className="font-serif font-bold text-sm text-[#2D1F23]">
                  Full Verified Attendee Register
                </h3>
                <p className="text-xs text-gray-600">
                  Complete attendee roster with recorded QR check-in timestamps, startup affiliations, and awarded credentials.
                </p>
              </div>
              <Button
                onClick={handleExportCSV}
                variant="primary"
                size="md"
                icon={<FileSpreadsheet className="w-4 h-4" />}
                className="shrink-0"
              >
                Export Attendee CSV ({report.totalRegistered} Records)
              </Button>
            </div>

            {/* Official Certification Seal */}
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl flex items-center justify-between gap-4 mt-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-emerald-700 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-emerald-950">
                    Official Sheeba Event Verification Summary
                  </p>
                  <p className="text-[10px] text-emerald-800">
                    Attendance figures in this report are calculated from registration records and QR-based check-in timestamps recorded on Sheeba. Demographic insights are derived from registration responses submitted by participants.
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[9px] font-mono text-emerald-700 block uppercase font-bold">Verification Stamp</span>
                <span className="text-[10px] font-mono font-bold text-emerald-900">
                  AUTH-{report?.eventId ? report.eventId.slice(0, 10).toUpperCase() : 'VERIFIED'}
                </span>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 flex items-center justify-between text-[10px] text-gray-400 font-mono">
              <span>Sheeba Official Event Impact Report · QR Check-in & Timestamp Verification</span>
              <span>End of Document</span>
            </div>
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <div className="sheeba-report-page w-full max-w-5xl mx-auto space-y-6 pb-32 font-sans text-[#2D1F23] print:max-w-none print:w-full print:m-0 print:p-0 print:pb-0 print:space-y-4">
      {/* Top Controls Header (Hidden when printing) */}
      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-[#63474D]">
              Proof-of-Performance Artifact
            </span>
            <Badge variant="primary" className="text-[10px]">
              Sponsor Ready
            </Badge>
            {report?.isCustomized && (
              <Badge variant="outline" className="text-amber-800 bg-amber-50 border-amber-300 text-[10px]">
                Customized by Organizer
              </Badge>
            )}
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23] leading-tight">
            Sheeba Event Impact Report
          </h1>
        </div>

        {/* Toolbar: Event Selector & Action Buttons */}
        {!loading && events.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF7F5] p-3 rounded-2xl border border-[#E8DDD7]">
            <div className="w-full sm:w-72 md:w-80">
              <select
                value={selectedEventId}
                onChange={(e) => handleSelectEvent(e.target.value)}
                className="w-full truncate px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs font-bold text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] cursor-pointer"
              >
                {events.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title} ({e.date})
                  </option>
                ))}
              </select>
            </div>

            {report && (
              <div className="flex flex-wrap items-center gap-2">
                {sections.length < DEFAULT_STANDARD_SECTIONS.length && (
                  <Button
                    onClick={handleRestoreSections}
                    variant="outline"
                    size="sm"
                    icon={<RotateCcw className="w-4 h-4 text-amber-600" />}
                    className="whitespace-nowrap bg-white text-xs text-amber-700 border-amber-200 hover:bg-amber-50"
                  >
                    Restore All Sections
                  </Button>
                )}
                <Button
                  onClick={() => handleOpenEditModal('summary')}
                  variant="outline"
                  size="sm"
                  icon={<Edit3 className="w-4 h-4 text-[#63474D]" />}
                  className="whitespace-nowrap bg-white text-xs"
                >
                  Edit Report
                </Button>
                <Button
                  onClick={handleExportCSV}
                  variant="outline"
                  size="sm"
                  icon={<FileSpreadsheet className="w-4 h-4 text-[#2A7B5F]" />}
                  className="whitespace-nowrap bg-white text-xs"
                >
                  Export CSV
                </Button>
                <Button
                  onClick={handlePrintPDF}
                  variant="accent"
                  size="sm"
                  icon={<Printer className="w-4 h-4" />}
                  className="whitespace-nowrap text-xs"
                >
                  Print / Save PDF
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-6 pt-4">
          <div className="h-1 w-full bg-[#63474D]/20 overflow-hidden rounded-full print:hidden">
            <div className="h-full bg-[#63474D] animate-pulse w-1/2 rounded-full" />
          </div>
          <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] shadow-xs space-y-4 animate-pulse">
            <div className="h-6 w-48 bg-gray-200 rounded-lg"></div>
            <div className="h-4 w-96 bg-gray-100 rounded-lg"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
              <div className="h-28 bg-gray-100 rounded-2xl"></div>
              <div className="h-28 bg-gray-100 rounded-2xl"></div>
              <div className="h-28 bg-gray-100 rounded-2xl"></div>
            </div>
          </div>
        </div>
      ) : events.length === 0 ? (
        /* Empty State: Organizer hasn't hosted any events */
        <div className="bg-white rounded-3xl p-12 border border-[#E8DDD7] text-center space-y-5 shadow-xs max-w-xl mx-auto my-12">
          <div className="w-16 h-16 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto">
            <BarChart3 className="w-8 h-8 text-[#63474D]" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif font-bold text-xl text-[#2D1F23]">No Event Reports Available</h2>
            <p className="text-sm text-[#756366] max-w-md mx-auto leading-relaxed">
              Reports and institutional sponsor analytics are generated exclusively for events you organize and host. Once you publish an event and check in attendees, your verified impact dossier will appear here.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/organizer/events/create">
              <Button variant="primary" icon={<PlusCircle className="w-4 h-4" />}>
                Create Your First Event
              </Button>
            </Link>
          </div>
        </div>
      ) : reportLoading ? (
        <div className="space-y-6 pt-4">
          <div className="h-1 w-full bg-[#63474D]/20 overflow-hidden rounded-full print:hidden">
            <div className="h-full bg-[#63474D] animate-pulse w-1/2 rounded-full" />
          </div>
          <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] shadow-xs space-y-4 animate-pulse">
            <div className="h-6 w-48 bg-gray-200 rounded-lg"></div>
            <div className="h-4 w-96 bg-gray-100 rounded-lg"></div>
          </div>
        </div>
      ) : !report ? (
        <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] text-center space-y-4 shadow-xs max-w-md mx-auto my-12">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="font-serif font-bold text-lg text-[#2D1F23]">Report Data Unavailable</h3>
          <p className="text-xs text-[#756366]">
            Could not retrieve performance metrics for this event. Ensure the event exists and you have access permissions.
          </p>
        </div>
      ) : (
        <>
          {/* Screen Section Quick Navigation Bar (Sticky, Hidden when printing) */}
          <div className="sticky top-2 z-20 bg-white/95 backdrop-blur-md p-2.5 rounded-2xl border border-gray-200 shadow-xs flex items-center gap-1.5 overflow-x-auto print:hidden">
            <span className="text-[11px] font-bold text-gray-500 uppercase px-2 shrink-0">Sections:</span>
            {sections.map((tab, idx) => (
              <button
                key={tab.id}
                onClick={() => scrollToSection(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  activeSection === tab.id
                    ? 'bg-[#63474D] text-white shadow-xs'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {idx + 1}. {tab.title.split('&')[0].split('—')[0].trim()}
              </button>
            ))}
          </div>

      {report.isNarrativeStale && (
        <div className="print:hidden bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h3 className="font-serif font-bold text-sm text-amber-950">
                Report Narrative Out of Sync With Latest Event Metrics
              </h3>
              <p className="text-xs text-amber-900 leading-relaxed">
                Registrations, check-ins, or badge counts changed after this saved narrative was generated. Live numbers below reflect current verified telemetry, while written sections are from an earlier snapshot.
              </p>
            </div>
          </div>
          <Button
            onClick={handleRefreshStaleNarrative}
            disabled={isResettingReport || isSavingReport}
            variant="outline"
            size="sm"
            icon={<RotateCcw className={`w-3.5 h-3.5 ${isResettingReport ? 'animate-spin' : ''}`} />}
            className="whitespace-nowrap bg-white border-amber-300 text-amber-950 hover:bg-amber-100 shrink-0 text-xs"
          >
            {isResettingReport ? 'Regenerating...' : 'Refresh Narrative from Latest Metrics'}
          </Button>
        </div>
      )}

      {report.consistencyValidation && !report.consistencyValidation.isValid && (
        <div className="print:hidden bg-rose-50 border border-rose-300 rounded-2xl p-4 sm:p-5 space-y-2 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <h3 className="font-serif font-bold text-sm text-rose-950">
                Report Consistency Check Flagged Mismatches
              </h3>
              <ul className="list-disc pl-4 text-xs text-rose-900 space-y-0.5">
                {report.consistencyValidation.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div ref={reportContainerRef} className="space-y-12 print:space-y-8 text-[#2D1F23]">
          {/* ========================================================================= */}
          {/* COVER & HEADER SECTION                                                    */}
          {/* ========================================================================= */}
          <div className="sheeba-report-section bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-12 shadow-xs space-y-6 print:break-inside-avoid print:p-6 print:rounded-2xl print:border print:border-[#E8DDD7] print:shadow-none">
            <div className="border-b border-gray-200 pb-8 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  {renderTelemetryPill('Verified Telemetry')}
                  {renderNarrativeProvenancePill(report)}
                </div>
                <span className="text-[10px] font-mono text-gray-400 font-semibold">
                  REPORT REF: SHEEBA-{report?.eventId ? report.eventId.slice(0, 8).toUpperCase() : 'EVENT'}
                </span>
              </div>

              <div>
                <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#2D1F23] tracking-tight leading-tight">
                  {report.eventTitle}
                </h1>
                <p className="text-sm sm:text-base text-gray-600 font-medium mt-2">
                  Organized by <strong className="text-[#2D1F23]">{report.organizerName}</strong>
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {report.eventLocation} · {report.eventDate}
                </p>
              </div>
            </div>

            {/* High-Level Delivery Metric Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <div className="p-4 rounded-2xl border border-gray-200 bg-[#FAF7F5] space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Total Registered</span>
                <p className="font-serif text-3xl font-black text-[#2D1F23]">{report.totalRegistered}</p>
                <p className="text-[10px] text-gray-500 font-medium">Recorded sign-ups</p>
              </div>

              <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-800 block">Verified Attendance</span>
                <p className="font-serif text-3xl font-black text-emerald-900">{report.totalAttended}</p>
                <p className="text-[10px] text-emerald-700 font-medium">{report.attendanceRate}% check-in rate</p>
              </div>

              <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/50 space-y-1">
                <span className="text-[10px] uppercase font-bold text-blue-800 block">Organizations Reached</span>
                <p className="font-serif text-3xl font-black text-blue-900">
                  {getTotalOrganizationsCount(report)}
                </p>
                <p className="text-[10px] text-blue-700 font-medium">Recorded affiliations</p>
              </div>

              <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/50 space-y-1">
                <span className="text-[10px] uppercase font-bold text-purple-800 block">Badge Records Awarded</span>
                <p className="font-serif text-3xl font-black text-purple-900">
                  {getTotalBadgeRecords(report)}
                </p>
                <p className="text-[10px] text-purple-700 font-medium">
                  Across {getUniqueBadgeHolders(report)} unique holder(s)
                </p>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* REPORT SECTIONS (Dynamic Ordering, Custom Additions & Deletions)          */}
          {/* ========================================================================= */}
          {sections.map((section, index) => renderSectionItem(section, index))}
        </div>
        </>
      )}

      {/* Add Section Modal */}
      {isAddSectionModalOpen && addSectionPosition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-[#FAF7F5] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FFA686]/20 border border-[#FFA686]/40 flex items-center justify-center text-[#63474D]">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#2D1F23]">
                    Add Section {addSectionPosition.placement === 'above' ? 'Above' : 'Below'}
                  </h2>
                  <p className="text-xs text-gray-500">
                    Inserting {addSectionPosition.placement === 'above' ? 'above' : 'below'} Section{' '}
                    {addSectionPosition.index + 1}: {sections[addSectionPosition.index]?.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddSectionModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 uppercase tracking-wider">
                  Section Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newSectionForm.title}
                  onChange={(e) =>
                    setNewSectionForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g. Executive Remarks & Keynotes"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#AA767C] focus:ring-2 focus:ring-[#AA767C]/20 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 uppercase tracking-wider">
                  Section Content
                </label>
                <textarea
                  rows={7}
                  value={newSectionForm.content}
                  onChange={(e) =>
                    setNewSectionForm((prev) => ({ ...prev, content: e.target.value }))
                  }
                  placeholder="Write section narrative, notes, or takeaways. Supports markdown formatting (* bullets, **bold**, ## subheadings)."
                  className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#AA767C] focus:ring-2 focus:ring-[#AA767C]/20 bg-white leading-relaxed font-sans"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 bg-[#FAF7F5] shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddSectionModalOpen(false)}
                disabled={isSavingSections}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveNewSection}
                disabled={isSavingSections || !newSectionForm.title.trim()}
                icon={<Save className="w-4 h-4" />}
              >
                {isSavingSections ? 'Saving...' : 'Add & Save Section'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Custom Section Modal */}
      {isEditCustomModalOpen && editingCustomSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-[#FAF7F5] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FFA686]/20 border border-[#FFA686]/40 flex items-center justify-center text-[#63474D]">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#2D1F23]">
                    Edit Custom Section
                  </h2>
                  <p className="text-xs text-gray-500">
                    Update section title and markdown content
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditCustomModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 uppercase tracking-wider">
                  Section Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editingCustomSection.title}
                  onChange={(e) =>
                    setEditingCustomSection((prev) =>
                      prev ? { ...prev, title: e.target.value } : null
                    )
                  }
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#AA767C] focus:ring-2 focus:ring-[#AA767C]/20 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 uppercase tracking-wider">
                  Section Content
                </label>
                <textarea
                  rows={8}
                  value={editingCustomSection.content || ''}
                  onChange={(e) =>
                    setEditingCustomSection((prev) =>
                      prev ? { ...prev, content: e.target.value } : null
                    )
                  }
                  className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-[#AA767C] focus:ring-2 focus:ring-[#AA767C]/20 bg-white leading-relaxed font-sans"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 bg-[#FAF7F5] shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditCustomModalOpen(false)}
                disabled={isSavingSections}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveEditedCustomSection}
                disabled={isSavingSections || !editingCustomSection.title.trim()}
                icon={<Save className="w-4 h-4" />}
              >
                {isSavingSections ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Save/Action Feedback Toast */}
      {sectionNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2D1F23] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 border border-[#E8DDD7]/20">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{sectionNotification}</span>
        </div>
      )}

      {/* Edit Report Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-[#FAF7F5] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center font-bold">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-xl text-[#2D1F23]">
                    Edit Report Content & Narrative
                  </h3>
                  <p className="text-xs text-gray-500">
                    Customize the AI-generated executive summaries, event context, and official proceedings.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="px-6 pt-3 border-b border-gray-100 bg-white flex items-center gap-1 shrink-0 overflow-x-auto scrollbar-none">
              {[
                { id: 'summary', label: '1. Executive Summary' },
                { id: 'background', label: '2. Background & Objectives' },
                { id: 'delivery', label: '3 & 4. Delivery & Audience' },
                { id: 'orgs', label: '5. Organizations & Reach' },
                { id: 'interests', label: '6 & 7. Interests & Motivation' },
                { id: 'engagement', label: '8. Engagement' },
                { id: 'findings', label: '11 & 12. Findings & Recs' },
                { id: 'conclusion', label: '13 & 14. Partners & Conclusion' },
                { id: 'notes', label: 'Summit Notes / Proceedings' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditTab(tab.id as any)}
                  className={`px-3.5 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                    editTab === tab.id
                      ? 'border-[#63474D] text-[#63474D]'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Form Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1 text-[#2D1F23]">
              {editTab === 'summary' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      1. Executive Summary Narrative
                    </label>
                    <p className="text-xs text-gray-500 mb-2">
                      High-level narrative presented at the top of the report and in the executive briefing.
                    </p>
                    <textarea
                      rows={10}
                      value={editForm.executiveSummary}
                      onChange={(e) =>
                        setEditForm({ ...editForm, executiveSummary: e.target.value })
                      }
                      placeholder="Enter executive summary narrative..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>
                </div>
              )}

              {editTab === 'background' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      2. Event Background
                    </label>
                    <textarea
                      rows={6}
                      value={editForm.eventBackground}
                      onChange={(e) =>
                        setEditForm({ ...editForm, eventBackground: e.target.value })
                      }
                      placeholder="Historical context, national priorities, and organizing background..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      Event Objectives & Core Masterclasses
                    </label>
                    <textarea
                      rows={6}
                      value={editForm.objectives}
                      onChange={(e) =>
                        setEditForm({ ...editForm, objectives: e.target.value })
                      }
                      placeholder="Core objectives, key program deliverables, or masterclass tracks..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>
                </div>
              )}

              {editTab === 'delivery' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      3. Event Delivery Narrative
                    </label>
                    <textarea
                      rows={6}
                      value={editForm.deliveryNarrative}
                      onChange={(e) =>
                        setEditForm({ ...editForm, deliveryNarrative: e.target.value })
                      }
                      placeholder="How the event was delivered, registration management, and QR verification details..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      4. Audience Overview Narrative
                    </label>
                    <textarea
                      rows={6}
                      value={editForm.audienceOverview}
                      onChange={(e) =>
                        setEditForm({ ...editForm, audienceOverview: e.target.value })
                      }
                      placeholder="Participant cohort characteristics, startup maturity, and sector composition..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>
                </div>
              )}

              {editTab === 'orgs' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      5. Organizations and Community Reach Narrative
                    </label>
                    <textarea
                      rows={8}
                      value={editForm.organizationsNarrative}
                      onChange={(e) =>
                        setEditForm({ ...editForm, organizationsNarrative: e.target.value })
                      }
                      placeholder="Narrative describing organizational representation and community reach..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>
                </div>
              )}

              {editTab === 'interests' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      6. Areas of Interest Narrative
                    </label>
                    <textarea
                      rows={6}
                      value={editForm.interestsNarrative}
                      onChange={(e) =>
                        setEditForm({ ...editForm, interestsNarrative: e.target.value })
                      }
                      placeholder="Narrative summarizing attendee interest areas and domains..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      7. Attendee Motivation Narrative
                    </label>
                    <textarea
                      rows={6}
                      value={editForm.motivationNarrative}
                      onChange={(e) =>
                        setEditForm({ ...editForm, motivationNarrative: e.target.value })
                      }
                      placeholder="Narrative detailing participant drivers and learning motivations..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>
                </div>
              )}

              {editTab === 'engagement' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      8. Engagement & Participation Narrative
                    </label>
                    <textarea
                      rows={8}
                      value={editForm.engagementNarrative}
                      onChange={(e) =>
                        setEditForm({ ...editForm, engagementNarrative: e.target.value })
                      }
                      placeholder="Details on check-in velocity, floor participation, and session engagement..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>
                </div>
              )}

              {editTab === 'findings' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      11. Key Empirical Findings
                    </label>
                    <textarea
                      rows={6}
                      value={editForm.communityFindings}
                      onChange={(e) =>
                        setEditForm({ ...editForm, communityFindings: e.target.value })
                      }
                      placeholder="Empirical data insights, verified observations, and takeaways..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      12. Opportunities & Future Programming
                    </label>
                    <textarea
                      rows={4}
                      value={editForm.futureProgramming}
                      onChange={(e) =>
                        setEditForm({ ...editForm, futureProgramming: e.target.value })
                      }
                      placeholder="Recommendations for future programming and initiatives..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>
                </div>
              )}

              {editTab === 'conclusion' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      13. Sponsor & Partner Impact Summary
                    </label>
                    <textarea
                      rows={6}
                      value={editForm.partnerImpactSummary}
                      onChange={(e) =>
                        setEditForm({ ...editForm, partnerImpactSummary: e.target.value })
                      }
                      placeholder="Direct value created for institutional partners, sponsors, and stakeholders..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      14. Strategic Conclusion & Executive Sign-off
                    </label>
                    <textarea
                      rows={6}
                      value={editForm.strategicConclusion}
                      onChange={(e) =>
                        setEditForm({ ...editForm, strategicConclusion: e.target.value })
                      }
                      placeholder="Closing remarks, institutional impact verdict, and next cycle roadmap..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>
                </div>
              )}

              {editTab === 'notes' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#63474D] mb-1">
                      Organizer Session Notes & Proceedings
                    </label>
                    <p className="text-xs text-gray-500 mb-2">
                      Formatted markdown notes displayed in Section 2. Supports <code className="bg-gray-100 px-1 py-0.5 rounded text-[11px]"># Heading</code>, <code className="bg-gray-100 px-1 py-0.5 rounded text-[11px]">## Subheading</code>, <code className="bg-gray-100 px-1 py-0.5 rounded text-[11px]">### Topic</code>, and <code className="bg-gray-100 px-1 py-0.5 rounded text-[11px]">* Bullet</code> points.
                    </p>
                    <textarea
                      rows={12}
                      value={editForm.customNotes}
                      onChange={(e) =>
                        setEditForm({ ...editForm, customNotes: e.target.value })
                      }
                      placeholder="## Morning Sessions&#10;* Opening remarks and keynote highlights...&#10;&#10;## Afternoon Workshops&#10;* Key technical takeaways and group activities..."
                      className="w-full p-4 rounded-2xl border border-gray-300 text-xs sm:text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#63474D] bg-[#FAF7F5]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-6 border-t border-gray-100 bg-[#FAF7F5] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetToAi}
                  disabled={isResettingReport || isSavingReport}
                  icon={<RotateCcw className="w-3.5 h-3.5 text-gray-500" />}
                  className="text-xs text-gray-600 hover:text-gray-900"
                >
                  {isResettingReport ? 'Resetting...' : 'Revert to AI Draft'}
                </Button>
                {saveFeedback && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {saveFeedback}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={isSavingReport}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleSaveReport}
                  disabled={isSavingReport || isResettingReport}
                  icon={<Save className="w-4 h-4" />}
                >
                  {isSavingReport ? 'Saving Changes...' : 'Save & Apply Changes'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
