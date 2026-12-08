import { query } from '../../config/db';
import { SponsorPreferences } from './matchingTypes';
import { getDefaultPreferencesForIndustry } from './preferenceDefaults';
import { CacheService } from '../cache.service';
import { AuditService } from '../audit.service';

export async function getSponsorPreferences(userId: string): Promise<{
  preferences: SponsorPreferences;
  companyName: string;
  industryCategory: string;
  bio: string;
  avatarUrl: string;
  companyPhone: string;
  companyWebsite: string;
  isCustomized: boolean;
}> {
  const result = await query(
    `SELECT id, role, company_name, organization, industry_category, bio, avatar_url, company_phone, company_website, sponsor_preferences 
     FROM users WHERE id = $1 AND deleted_at IS NULL`,
    [userId]
  );

  if (!result.rowCount || result.rowCount === 0) {
    const err: any = new Error('Sponsor user not found.');
    err.statusCode = 404;
    throw err;
  }

  const user = result.rows[0];
  const companyName = user.company_name || user.organization || 'Corporate Partner';
  const industryCategory = user.industry_category || 'Technology';

  const storedPrefs = user.sponsor_preferences;
  const hasCustomPrefs =
    storedPrefs &&
    typeof storedPrefs === 'object' &&
    ((Array.isArray(storedPrefs.targetInterests) && storedPrefs.targetInterests.length > 0) ||
      (Array.isArray(storedPrefs.sponsorshipObjectives) && storedPrefs.sponsorshipObjectives.length > 0) ||
      (Array.isArray(storedPrefs.targetSkills) && storedPrefs.targetSkills.length > 0));

  const preferences: SponsorPreferences = hasCustomPrefs
    ? {
        targetInterests: storedPrefs.targetInterests || [],
        targetSkills: storedPrefs.targetSkills || [],
        sponsorshipObjectives: storedPrefs.sponsorshipObjectives || ['brand_awareness'],
        preferredEventTypes: storedPrefs.preferredEventTypes || [],
        preferredEventCategories: storedPrefs.preferredEventCategories || [],
        targetAudience: storedPrefs.targetAudience || [],
        preferredLocations: storedPrefs.preferredLocations || [],
        maxBudget: storedPrefs.maxBudget !== undefined ? storedPrefs.maxBudget : null,
        preferredBenefits: storedPrefs.preferredBenefits || [],
        additionalPreferences: storedPrefs.additionalPreferences || {},
      }
    : {
        targetAudience: [],
        preferredEventCategories: [],
        preferredLocations: [],
        maxBudget: null,
        preferredBenefits: [],
        additionalPreferences: {},
        ...getDefaultPreferencesForIndustry(industryCategory, companyName, user.bio),
      };

  return {
    preferences,
    companyName,
    industryCategory,
    bio: user.bio || '',
    avatarUrl: user.avatar_url || '',
    companyPhone: user.company_phone || '',
    companyWebsite: user.company_website || '',
    isCustomized: Boolean(hasCustomPrefs),
  };
}

export async function updateSponsorPreferences(userId: string, payload: any): Promise<any> {
  const current = await getSponsorPreferences(userId);

  const newBio = payload.companyDescription !== undefined ? payload.companyDescription : payload.bio;
  const newAvatar = payload.companyLogo !== undefined ? payload.companyLogo : payload.avatarUrl;
  const newWebsite = payload.companyWebsite;
  const newPhone = payload.companyPhone;
  const newCompanyName = payload.companyName;
  const newFullName = payload.fullName !== undefined ? payload.fullName : payload.full_name;
  const newIndustry = payload.industryCategory !== undefined ? payload.industryCategory : payload.industry_category;

  const skillsList =
    payload.targetSkills !== undefined
      ? payload.targetSkills
      : payload.skillsAndInterests !== undefined
      ? payload.skillsAndInterests
      : current.preferences.targetSkills;
  const interestsList =
    payload.targetInterests !== undefined
      ? payload.targetInterests
      : payload.skillsAndInterests !== undefined
      ? payload.skillsAndInterests
      : current.preferences.targetInterests;

  const updatedPreferences: SponsorPreferences = {
    ...current.preferences,
    targetInterests: interestsList,
    targetSkills: skillsList,
    ...(payload.sponsorshipObjectives !== undefined && { sponsorshipObjectives: payload.sponsorshipObjectives }),
    ...(payload.preferredEventTypes !== undefined && { preferredEventTypes: payload.preferredEventTypes }),
    ...(payload.preferredEventCategories !== undefined && {
      preferredEventCategories: payload.preferredEventCategories,
    }),
    ...(payload.targetAudience !== undefined && { targetAudience: payload.targetAudience }),
    ...(payload.preferredLocations !== undefined && { preferredLocations: payload.preferredLocations }),
    ...(payload.maxBudget !== undefined && { maxBudget: payload.maxBudget }),
    ...(payload.preferredBenefits !== undefined && { preferredBenefits: payload.preferredBenefits }),
    ...(payload.additionalPreferences !== undefined && { additionalPreferences: payload.additionalPreferences }),
  };

  if (payload.preferredEventCategories && Array.isArray(payload.preferredEventCategories)) {
    const derivedTypes = payload.preferredEventCategories.map((c: string) => {
      const lower = c.toLowerCase();
      if (lower.includes('hackathon')) return 'hackathon';
      if (lower.includes('workshop')) return 'workshop';
      if (lower.includes('conference')) return 'conference';
      if (lower.includes('meetup')) return 'meetup';
      return lower;
    });
    updatedPreferences.preferredEventTypes = Array.from(
      new Set([...(updatedPreferences.preferredEventTypes || []), ...derivedTypes])
    );
  }

  const updateClauses: string[] = ['sponsor_preferences = $1', 'updated_at = NOW()'];
  const updateValues: any[] = [JSON.stringify(updatedPreferences)];
  let paramIdx = 2;

  const colPairs: Array<[string, any]> = [
    ['bio', newBio],
    ['avatar_url', newAvatar],
    ['company_website', newWebsite],
    ['company_phone', newPhone],
    ['full_name', newFullName],
    ['industry_category', newIndustry],
  ];
  for (const [col, val] of colPairs) {
    if (val !== undefined) {
      updateClauses.push(`${col} = $${paramIdx++}`);
      updateValues.push(val && val.trim() ? val.trim() : null);
    }
  }
  if (newCompanyName !== undefined) {
    const cleanCompany = newCompanyName && newCompanyName.trim() ? newCompanyName.trim() : null;
    updateClauses.push(`company_name = $${paramIdx++}`);
    updateValues.push(cleanCompany);
    updateClauses.push(`organization = $${paramIdx++}`);
    updateValues.push(cleanCompany);
  }

  updateValues.push(userId);
  const res = await query(
    `UPDATE users 
     SET ${updateClauses.join(', ')}
     WHERE id = $${paramIdx} AND deleted_at IS NULL
     RETURNING id, role, email, full_name, company_name, organization, industry_category, bio, avatar_url, company_phone, company_website, sponsor_preferences`,
    updateValues
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Sponsor not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }

  const updatedRow = res.rows[0];

  await AuditService.logAction({
    action: 'SPONSOR_PROFILE_UPDATED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'user',
    entityId: userId,
    entityTitle: updatedRow.company_name || 'Sponsor',
    performedBy: userId,
    performedByName: updatedRow.full_name || updatedRow.company_name,
    performedByEmail: updatedRow.email,
    performedByRole: 'sponsor',
    details: `Sponsor profile and preferences updated for ${updatedRow.company_name}`,
    metadata: { companyName: updatedRow.company_name, industryCategory: updatedRow.industry_category },
  });

  await CacheService.delPattern(`matching:recommendations:${userId}*`);
  await CacheService.delPattern(`*http:*user:${userId}*matching*`);
  await CacheService.delPattern(`*http:*user:${userId}*sponsorship*`);
  await CacheService.delPattern('sponsorship:explore*');

  return {
    preferences: updatedPreferences,
    companyName: updatedRow.company_name || current.companyName,
    fullName: updatedRow.full_name || '',
    industryCategory: updatedRow.industry_category || current.industryCategory,
    bio: updatedRow.bio || '',
    avatarUrl: updatedRow.avatar_url || '',
    companyPhone: updatedRow.company_phone || '',
    companyWebsite: updatedRow.company_website || '',
    isCustomized: true,
  };
}
