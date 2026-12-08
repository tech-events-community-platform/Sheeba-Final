import { SponsorPreferences } from './matchingTypes';

export function getDefaultPreferencesForIndustry(
  industry?: string,
  companyName?: string,
  bio?: string
): SponsorPreferences {
  const ind = (industry || '').toLowerCase();
  const bioText = (bio || '').toLowerCase();

  if (ind.includes('software') || ind.includes('cloud') || ind.includes('tech') || bioText.includes('software')) {
    return {
      targetInterests: ['Technology & AI', 'Software Engineering', 'Cloud Infrastructure'],
      targetSkills: ['Software Engineer', 'Fullstack Developer', 'DevOps', 'TypeScript', 'Python'],
      sponsorshipObjectives: ['talent_recruitment', 'brand_awareness'],
      preferredEventTypes: ['hackathon', 'workshop'],
    };
  }

  if (ind.includes('venture') || ind.includes('innovation') || ind.includes('startup') || bioText.includes('venture')) {
    return {
      targetInterests: ['Startup & Entrepreneurship', 'Technology & AI'],
      targetSkills: ['Founder', 'Entrepreneur', 'Product Manager', 'Fintech'],
      sponsorshipObjectives: ['startup_discovery', 'brand_awareness'],
      preferredEventTypes: ['summit', 'meetup'],
    };
  }

  if (ind.includes('fintech') || ind.includes('financial')) {
    return {
      targetInterests: ['Fintech & Financial Services', 'Technology & AI'],
      targetSkills: ['Software Engineer', 'Fintech Specialist', 'Data Analyst'],
      sponsorshipObjectives: ['brand_awareness', 'talent_recruitment'],
      preferredEventTypes: ['summit', 'workshop', 'hackathon'],
    };
  }

  if (ind.includes('creative') || ind.includes('media')) {
    return {
      targetInterests: ['Creative & Media', 'Design & UI/UX'],
      targetSkills: ['UI/UX Designer', 'Digital Marketer', 'Content Creator'],
      sponsorshipObjectives: ['brand_awareness', 'community_impact'],
      preferredEventTypes: ['meetup', 'workshop'],
    };
  }

  if (ind.includes('edtech') || ind.includes('youth') || ind.includes('skills')) {
    return {
      targetInterests: ['Education & Youth Skills', 'Technology & AI'],
      targetSkills: ['Student', 'Junior Developer', 'Engineering Student'],
      sponsorshipObjectives: ['community_impact', 'talent_recruitment'],
      preferredEventTypes: ['workshop', 'hackathon'],
    };
  }

  return {
    targetInterests: ['Technology & AI', 'Software Engineering'],
    targetSkills: ['Software Developer', 'Tech Talent', 'Student'],
    sponsorshipObjectives: ['brand_awareness', 'community_impact'],
    preferredEventTypes: ['hackathon', 'workshop', 'meetup'],
  };
}
