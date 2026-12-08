export interface ReportAiNarrative {
  executiveSummary: string;
  eventBackground: string;
  objectives: string;
  deliveryNarrative?: string;
  audienceOverview: string;
  experienceNarrative?: string;
  organizationsNarrative: string;
  interestsNarrative: string;
  motivationNarrative: string;
  engagementNarrative: string;
  communityFindings?: string;
  attendeeVoice?: Array<{ quote: string; theme: string; explanation: string }>;
  audienceDeepAnalysis?: {
    profile: string;
    keyThemes: string;
    emergingInterests: string;
    communityOpportunities: string;
  };
  performanceAnalysis?: string;
  keyFindings: Array<{ title: string; evidence: string }>;
  structuredRecommendations?: {
    futureProgramming: string;
    mentorship: string;
    communityDevelopment: string;
  };
  partnerImpactSummary: string;
  // Legacy / convenience fields
  eventIntroduction?: string;
  demographicAnalysis?: string;
  thematicTakeaways?: string;
  impactHighlights?: string[];
  recommendations?: string[];
  strategicConclusion?: string;
  institutionalStructure?: {
    eventTheme?: string;
    eventFormat?: string;
    intendedAudience?: string;
    strategicRelevance?: string;
    majorHighlights?: string[];
    overallImpactAssessment?: string;
    programDelivery?: {
      overview: string;
      agendaItems: Array<{ time: string; session: string; speakerOrFacilitator: string }>;
      speakersAndFacilitators: string[];
      activitiesHighlights: string[];
      operationalDelivery: string;
      deliveryAssessment: string;
    };
    feedbackAnalysis?: {
      overview: string;
      positiveThemes: string[];
      areasForImprovement: string[];
      assessment: string;
    };
    aiInsights?: {
      profileAnalysis: string;
      sectorInsights: string;
      thematicAnalysis: string;
      participationPatterns: string;
      communityOpportunities: string;
      analyticalLimitations: string;
    };
    findingsStructured?: Array<{
      title: string;
      metricOrEvidence: string;
      significance: string;
    }>;
    priorityActionPlan?: Array<{
      action: string;
      supportingFinding: string;
      priority: 'High' | 'Medium' | 'Standard' | string;
      timeframe: string;
    }>;
    conclusionStructured?: {
      overallAssessment: string;
      achievementAgainstObjectives: string;
      institutionalSignificance: string;
      keyStrengths: string[];
      areasForImprovement: string[];
      forwardStrategy: string;
    };
  };
  _meta?: {
    source?: 'ai' | 'deterministic' | 'organizer_edited';
    metricsHash?: string;
    generatedAt?: string;
  };
}
