import { SponsorPreferences, ScoredEventMatch, MatchingWeights } from './matchingTypes';
import { rankEventsForSponsor } from './rankingEngine';
import { EmbeddingService } from './embeddingService';
import { CacheService } from '../cache.service';
import { getDefaultPreferencesForIndustry } from './preferenceDefaults';
import { getSponsorPreferences, updateSponsorPreferences } from './sponsorPreferences.service';
import { loadEventCandidates } from './eventCandidateLoader';

export class SponsorMatchingService {
  static getDefaultPreferencesForIndustry = getDefaultPreferencesForIndustry;
  static getSponsorPreferences = getSponsorPreferences;
  static updateSponsorPreferences = updateSponsorPreferences;

  static async getRecommendationsForSponsor(
    userId: string,
    overrides?: {
      preferences?: Partial<SponsorPreferences>;
      weights?: Partial<MatchingWeights>;
      limit?: number;
    }
  ): Promise<{
    sponsor: { id: string; companyName: string; industryCategory: string };
    preferences: SponsorPreferences;
    matches: ScoredEventMatch[];
    totalEligibleEvents: number;
    generatedAt: string;
  }> {
    const cacheKey = `matching:recommendations:${userId}:${JSON.stringify(overrides || {})}`;
    const cached = await CacheService.get<any>(cacheKey);
    if (cached) return cached;

    const sponsorData = await getSponsorPreferences(userId);
    const activePreferences: SponsorPreferences = {
      ...sponsorData.preferences,
      ...(overrides?.preferences || {}),
    };

    const candidates = await loadEventCandidates();
    if (candidates.length === 0) {
      const emptyResult = {
        sponsor: {
          id: userId,
          companyName: sponsorData.companyName,
          industryCategory: sponsorData.industryCategory,
        },
        preferences: activePreferences,
        matches: [],
        totalEligibleEvents: 0,
        generatedAt: new Date().toISOString(),
      };
      await CacheService.set(cacheKey, emptyResult, 60);
      return emptyResult;
    }

    const audienceStr = activePreferences.targetAudience?.length
      ? ` Audience: ${activePreferences.targetAudience.join(', ')}.`
      : '';
    const categoriesStr = activePreferences.preferredEventCategories?.length
      ? ` Categories: ${activePreferences.preferredEventCategories.join(', ')}.`
      : '';
    const locationsStr = activePreferences.preferredLocations?.length
      ? ` Locations: ${activePreferences.preferredLocations.join(', ')}.`
      : '';
    const bioStr = sponsorData.bio ? ` Description: ${sponsorData.bio}.` : '';

    const sponsorProfileText = `Sponsor: ${sponsorData.companyName}. Industry: ${sponsorData.industryCategory}.${bioStr} Focus: ${(activePreferences.targetInterests || []).join(', ')}. Skills: ${(activePreferences.targetSkills || []).join(', ')}. Objectives: ${(activePreferences.sponsorshipObjectives || []).join(', ')}.${audienceStr}${categoriesStr}${locationsStr}`;

    const semanticScores = new Map<string, number>();
    try {
      await EmbeddingService.getEmbedding(sponsorProfileText);
      await Promise.all(
        candidates.map(async (candidate) => {
          const eventText = `Event: ${candidate.title}. Type: ${candidate.eventType}. Category: ${candidate.category}. Description: ${candidate.description}`;
          await EmbeddingService.getEmbedding(eventText);
          const score = await EmbeddingService.computeSimilarity(sponsorProfileText, eventText);
          semanticScores.set(candidate.id, score);
        })
      );
    } catch (err) {
      console.warn('Embedding computation warning, falling back to local text similarity:', err);
    }

    const topRanked = rankEventsForSponsor(candidates, activePreferences, {
      sponsorIndustry: sponsorData.industryCategory,
      semanticScores,
      weights: overrides?.weights,
      topN: overrides?.limit || 10,
    });

    const result = {
      sponsor: {
        id: userId,
        companyName: sponsorData.companyName,
        industryCategory: sponsorData.industryCategory,
      },
      preferences: activePreferences,
      matches: topRanked,
      totalEligibleEvents: candidates.length,
      generatedAt: new Date().toISOString(),
    };

    await CacheService.set(cacheKey, result, 60);
    return result;
  }
}
