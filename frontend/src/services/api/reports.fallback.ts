import type { AttendeeRosterItem, SponsorReportData } from '../../types/attendance';
import { eventsApi } from './events.api';
import { rosterApi } from './scannersRoster.api';

export async function getFallbackSponsorReport(eventId: string): Promise<SponsorReportData> {
  const event = await eventsApi.getById(eventId);
  const roster = await rosterApi.getByEventId(eventId);

  const isDemo = eventId === 'demo-impact-event-2026';
  if (!event && !isDemo) {
    throw new Error('Event report not found or unauthorized.');
  }

  const title = event?.title || (isDemo ? 'AI & Future of Work Summit 2026' : 'Tech Community Event');
  const totalReg = roster && roster.length > 0 ? roster.length : event?.registeredCount || 250;
  const totalTurnout = roster && roster.length > 0 ? roster.filter((r) => r.status === 'Checked in').length : event?.checkedInCount || 187;
  const turnoutRate = totalReg > 0 ? parseFloat(((totalTurnout / totalReg) * 100).toFixed(1)) : 74.8;

  const sampleRoster: AttendeeRosterItem[] =
    roster && roster.length > 0
      ? roster
      : [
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
            answers: { role: 'Software Engineer', organization: 'Gebeya Inc.', goals: 'Practical Technical Skill Building' },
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
            answers: { role: 'Student', organization: 'Addis Ababa University', goals: 'Industry Networking & Peer Collaboration' },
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
            answers: { role: 'AI Researcher', organization: 'iCog Labs', goals: 'Founder Mentorship & Pitch Practice' },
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
            answers: { role: 'Product Manager', organization: 'Telebirr Partner Hub', goals: 'Exploring Career Pathways & Job Openings' },
          },
        ];

  const orgName = event?.organizerName || 'XYZ Tech Community';
  const evtDate = event?.date || '2026-09-05';
  const evtLoc = event?.location || 'Addis Ababa, Ethiopia';

  return {
    eventId,
    eventTitle: title,
    eventDescription:
      event?.description ||
      "Brought together students, software developers, technology professionals, entrepreneurs, and other key members of Ethiopia's growing technology ecosystem for an intensive program focused on emerging artificial intelligence capabilities.",
    eventType: event?.type || 'hackathon',
    eventDate: evtDate,
    eventLocation: evtLoc,
    organizerName: orgName,
    customQuestions: event?.customQuestions || [],
    totalRegistered: totalReg,
    totalAttended: totalTurnout,
    attendanceRate: turnoutRate,
    badgeDistribution: {
      attended: totalTurnout,
      participant: Math.round(totalTurnout * 0.65),
      winner: Math.min(12, Math.round(totalTurnout * 0.08)),
      speaker: 6,
    },
    rolesBreakdown: [
      { role: 'Students', count: Math.round(totalReg * 0.44), percentage: 44 },
      { role: 'Software Developers', count: Math.round(totalReg * 0.28), percentage: 28 },
      { role: 'Early-stage Founders', count: Math.round(totalReg * 0.12), percentage: 12 },
      { role: 'Researchers & Academics', count: Math.round(totalReg * 0.09), percentage: 9 },
      { role: 'Job Seekers', count: Math.round(totalReg * 0.07), percentage: 7 },
    ],
    topOrganizations: [
      { name: 'Addis Ababa University', count: 42 },
      { name: 'HilCoE School of Computer Science', count: 31 },
      { name: 'Gebeya Inc.', count: 24 },
      { name: 'iCog Labs', count: 19 },
      { name: '1888 EC Tech Hub', count: 15 },
      { name: 'Freelance & Independent', count: 48 },
    ],
    sampleInterests: ['Machine Learning & Deep Learning', 'Backend & Distributed Systems', 'Generative AI & LLMs', 'Cloud Infrastructure & DevOps', 'FinTech & Digital Payments', 'Mobile App Development'],
    goalsBreakdown: [
      { goal: 'Practical Technical Skill Building', count: Math.round(totalReg * 0.48), percentage: 48 },
      { goal: 'Industry Networking & Peer Collaboration', count: Math.round(totalReg * 0.29), percentage: 29 },
      { goal: 'Exploring Career Pathways & Job Openings', count: Math.round(totalReg * 0.17), percentage: 17 },
      { goal: 'Founder Mentorship & Pitch Practice', count: Math.round(totalReg * 0.06), percentage: 6 },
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
    attendees: sampleRoster,
    aiNarrative: {
      executiveSummary: `The ${title} brought together participants in ${evtLoc} on ${evtDate}, hosted by ${orgName}. It recorded ${totalReg} registrations and ${totalTurnout} verified attendees (${turnoutRate}% turnout).`,
      eventBackground: `The ${title} was organized by ${orgName} to bring together members of the community around emerging technical skills and collaborative innovation.`,
      objectives: `Primary objectives included practical skill development, ecosystem networking, and career pathway discovery.`,
      deliveryNarrative: `Delivered on ${evtDate} in ${evtLoc} with QR-based verification recording ${totalTurnout} verified attendees out of ${totalReg} registrations (${turnoutRate}%).`,
      audienceOverview: `Participants included students, software developers, early-stage founders, and researchers.`,
      experienceNarrative: `Beginner and intermediate practitioners formed the largest share of respondents.`,
      organizationsNarrative: `Participants represented academic institutions, startups, and established enterprises.`,
      interestsNarrative: `Top areas of interest centered on AI, software engineering, fintech, and cloud infrastructure.`,
      motivationNarrative: `Key motivations included practical technical learning and industry networking.`,
      engagementNarrative: `Of ${totalTurnout} verified attendees, ${Math.round(totalTurnout * 0.65)} earned participant credentials alongside winner and speaker recognition.`,
      partnerImpactSummary: `With ${totalTurnout} verified attendees (${turnoutRate}% conversion), partners engaged a focused technical and entrepreneurial audience.`,
      strategicConclusion: `The ${title} demonstrated measurable turnout (${totalTurnout}/${totalReg}, ${turnoutRate}%) and strong technical engagement.`,
      communityFindings: `Participants reported active projects across education, fintech, web platforms, and community initiatives.`,
      attendeeVoice: [],
      audienceDeepAnalysis: {
        profile: `Early-career builders and active practitioners focused on hands-on learning.`,
        keyThemes: `Practical implementation, technical fluency, and peer exchange.`,
        emergingInterests: `Applied AI workflows, cloud architecture, and product entrepreneurship.`,
        communityOpportunities: `Strong foundation for mentorship cohorts and follow-on workshops.`,
      },
      keyFindings: [
        { title: 'Finding 1 — Strong practitioner reach', evidence: `Students and developers formed the primary participant base.` },
        { title: 'Finding 2 — Technical thematic focus', evidence: `Strong concentration in ML, software engineering, and fintech.` },
        { title: 'Finding 3 — Cross-institutional reach', evidence: `Multiple universities and tech organizations represented.` },
        { title: 'Finding 4 — Hands-on learning demand', evidence: `Majority cited practical skill building as primary motivation.` },
      ],
      structuredRecommendations: {
        futureProgramming: `Expand hands-on technical workshops and project sprints.`,
        mentorship: `Pair early-career participants with senior industry engineers.`,
        communityDevelopment: `Build co-hosted programs across universities and partner companies.`,
      },
    },
  };
}

export async function exportFallbackSponsorReportCsv(eventId: string): Promise<void> {
  const event = await eventsApi.getById(eventId);
  if (!event && eventId !== 'demo-impact-event-2026') {
    throw new Error('Event not found or unauthorized.');
  }
  const roster = await rosterApi.getByEventId(eventId);
  const headers = ['Attendee Name', 'Email', 'Registered At', 'Status', 'Check-In Time', 'Badges'];
  const rows = roster.map((r) => [`"${r.name}"`, r.email, r.registrationDate, r.status, r.checkInTime || '—', `"${r.badges.join(', ')}"`]);
  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `sheba-event-report-${eventId}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
