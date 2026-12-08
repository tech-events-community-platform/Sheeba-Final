import { AttendeeRosterItem, ReportOrganizationSectors } from '../../types';
import {
  categorizeOrganizationSector,
  cleanValue,
  isLikelyValidOrganization,
  normalizeOrganizationKey,
} from './metricsHelpers';

export function extractRosterDimensions(
  activeRoster: AttendeeRosterItem[],
  questionList: Array<{ id: string; text: string }>
) {
  const roleCounts: Record<string, number> = {};
  const orgNormalizedMap = new Map<string, { displayCounts: Map<string, number>; totalCount: number }>();
  let nonOrganizationEntriesExcluded = 0;
  const goalCounts: Record<string, number> = {};
  const interestCounts: Record<string, number> = {};
  const sampleInterests: string[] = [];

  let roleRespondents = 0;
  let goalRespondents = 0;
  let interestRespondents = 0;
  let matchedRoleQuestionLabel: string | undefined;

  for (const attendee of activeRoster) {
    const answers = attendee.answers || {};

    let foundRole = cleanValue(answers.sheba_role || answers.role || '');
    if (!foundRole) {
      for (const [key, value] of Object.entries(answers)) {
        const cleanedVal = cleanValue(value);
        if (!cleanedVal) continue;
        const matchedQuestion = questionList.find((q) => q.id === key);
        const questionText = (matchedQuestion ? matchedQuestion.text : key).toLowerCase();
        if (
          questionText.includes('best describes you') ||
          questionText.includes('role') ||
          questionText.includes('profession') ||
          questionText.includes('occupation') ||
          questionText.includes('stage')
        ) {
          foundRole = cleanedVal;
          if (!matchedRoleQuestionLabel && matchedQuestion?.text) {
            matchedRoleQuestionLabel = matchedQuestion.text;
          }
          break;
        }
      }
    }
    if (foundRole) {
      roleRespondents += 1;
      roleCounts[foundRole] = (roleCounts[foundRole] || 0) + 1;
    }

    let foundOrgRaw = cleanValue(answers.sheba_organization || answers.organization || attendee.organization || '');
    if (!foundOrgRaw) {
      for (const [key, value] of Object.entries(answers)) {
        const cleanedVal = cleanValue(value);
        if (!cleanedVal) continue;
        const matchedQuestion = questionList.find((q) => q.id === key);
        const questionText = (matchedQuestion ? matchedQuestion.text : key).toLowerCase();
        if (
          questionText.includes('stage') ||
          questionText.includes('industry') ||
          questionText.includes('sector') ||
          questionText.includes('hoping')
        ) {
          continue;
        }
        if (
          questionText.includes('organization') ||
          questionText.includes('institution') ||
          questionText.includes('company') ||
          questionText.includes('affiliated') ||
          questionText.includes('name of your startup') ||
          questionText.includes('startup name') ||
          questionText.includes('startup')
        ) {
          foundOrgRaw = cleanedVal;
          break;
        }
      }
    }

    if (foundOrgRaw) {
      if (isLikelyValidOrganization(foundOrgRaw)) {
        const normKey = normalizeOrganizationKey(foundOrgRaw);
        if (normKey.length > 1) {
          const cleanedDisplay = foundOrgRaw.replace(/\s+/g, ' ').trim();
          const entry = orgNormalizedMap.get(normKey) || { displayCounts: new Map<string, number>(), totalCount: 0 };
          entry.totalCount += 1;
          entry.displayCounts.set(cleanedDisplay, (entry.displayCounts.get(cleanedDisplay) || 0) + 1);
          orgNormalizedMap.set(normKey, entry);
        } else {
          nonOrganizationEntriesExcluded += 1;
        }
      } else {
        nonOrganizationEntriesExcluded += 1;
      }
    }

    let foundInterests: unknown = answers.sheba_interests || answers.interests || '';
    if (!foundInterests) {
      for (const [key, value] of Object.entries(answers)) {
        if (!value) continue;
        const matchedQuestion = questionList.find((q) => q.id === key);
        const questionText = (matchedQuestion ? matchedQuestion.text : key).toLowerCase();
        if (
          questionText.includes('interest') ||
          questionText.includes('expertise') ||
          questionText.includes('skills') ||
          questionText.includes('industry') ||
          questionText.includes('sector') ||
          questionText.includes('domain')
        ) {
          foundInterests = value;
          break;
        }
      }
    }
    if (foundInterests) {
      const list = Array.isArray(foundInterests) ? foundInterests : String(foundInterests).split(/[,;\n]/);
      let hadValidInterest = false;
      list.forEach((item) => {
        const cleaned = cleanValue(item);
        if (cleaned) {
          hadValidInterest = true;
          interestCounts[cleaned] = (interestCounts[cleaned] || 0) + 1;
          if (!sampleInterests.includes(cleaned)) sampleInterests.push(cleaned);
        }
      });
      if (hadValidInterest) interestRespondents += 1;
    }

    let foundGoals: unknown = answers.sheba_goals || answers.goals || '';
    if (!foundGoals) {
      for (const [key, value] of Object.entries(answers)) {
        if (!value) continue;
        const matchedQuestion = questionList.find((q) => q.id === key);
        const questionText = (matchedQuestion ? matchedQuestion.text : key).toLowerCase();
        if (
          questionText.includes('hoping to gain') ||
          questionText.includes('hoping to get') ||
          questionText.includes('goal') ||
          questionText.includes('motivation') ||
          questionText.includes('objective') ||
          questionText.includes('why are you attending')
        ) {
          foundGoals = value;
          break;
        }
      }
    }
    if (foundGoals) {
      const list = Array.isArray(foundGoals) ? foundGoals : String(foundGoals).split(/[,;\n]/);
      let hadValidGoal = false;
      list.forEach((item) => {
        const cleaned = cleanValue(item);
        if (cleaned) {
          hadValidGoal = true;
          goalCounts[cleaned] = (goalCounts[cleaned] || 0) + 1;
        }
      });
      if (hadValidGoal) goalRespondents += 1;
    }
  }

  const rolesBreakdown = Object.entries(roleCounts)
    .map(([role, count]) => ({ role, count, percentage: roleRespondents > 0 ? Math.round((count / roleRespondents) * 100) : 0 }))
    .sort((a, b) => b.count - a.count);

  const goalsBreakdown = Object.entries(goalCounts)
    .map(([goal, count]) => ({ goal, count, percentage: goalRespondents > 0 ? Math.round((count / goalRespondents) * 100) : 0 }))
    .sort((a, b) => b.count - a.count);

  const interestsBreakdown = Object.entries(interestCounts)
    .map(([name, count]) => ({
      name: name === 'Other' ? 'Other / Cross-Sector Tech' : name,
      count,
      percentage: interestRespondents > 0 ? Math.round((count / interestRespondents) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const validOrgEntries = Array.from(orgNormalizedMap.entries())
    .filter(([, data]) => data.totalCount > 0)
    .map(([, data]) => {
      let bestName = '';
      let bestHits = -1;
      for (const [variant, hits] of data.displayCounts.entries()) {
        if (hits > bestHits) {
          bestHits = hits;
          bestName = variant;
        }
      }
      return { name: bestName, count: data.totalCount };
    })
    .filter((entry) => isLikelyValidOrganization(entry.name))
    .sort((a, b) => b.count - a.count);

  const organizationSectors: ReportOrganizationSectors = {
    governmentAndPublic: [],
    privateSector: [],
    academicAndResearch: [],
    developmentAndCivilSociety: [],
    otherOrUnclassified: [],
  };
  for (const org of validOrgEntries) {
    organizationSectors[categorizeOrganizationSector(org.name)].push(org);
  }

  const customQAMap: Record<string, string[]> = {};
  questionList.forEach((q) => {
    customQAMap[q.text] = [];
  });
  activeRoster.forEach((attendee) => {
    const answers = attendee.answers || {};
    Object.entries(answers).forEach(([key, value]) => {
      if (key.startsWith('sheba_') || !value) return;
      const matchedQuestion = questionList.find((q) => q.id === key);
      const questionLabel = matchedQuestion ? matchedQuestion.text : key;
      if (!customQAMap[questionLabel]) customQAMap[questionLabel] = [];
      const valueString = Array.isArray(value)
        ? value.map((v) => cleanValue(v)).filter(Boolean).join(', ')
        : cleanValue(value);
      if (valueString && !customQAMap[questionLabel].includes(valueString)) {
        customQAMap[questionLabel].push(valueString);
      }
    });
  });

  const customQA = Object.entries(customQAMap)
    .filter(([, answers]) => answers.length > 0)
    .map(([question, answers]) => ({ question, sampleAnswers: answers.slice(0, 10) }));

  return {
    rolesBreakdown,
    roleRespondents,
    matchedRoleQuestionLabel,
    goalsBreakdown,
    goalRespondents,
    interestsBreakdown,
    interestRespondents,
    sampleInterests,
    validOrgEntries,
    nonOrganizationEntriesExcluded,
    organizationSectors,
    customQA,
  };
}
