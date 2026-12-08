import {
  formatBadge,
  getAllBadgeAwards,
  getBadgeAwardsPaginated,
  getAttendeeBadges,
  getBadgeById,
  getAttendedBadgeHolders,
} from './badge/badgeQueries';
import {
  awardBadge,
  bulkAwardBadges,
  adminRevokeBadge,
  adminReinstateBadge,
} from './badge/badgeMutations';

export class BadgeService {
  static formatBadge = formatBadge;
  static getAllBadgeAwards = getAllBadgeAwards;
  static getBadgeAwardsPaginated = getBadgeAwardsPaginated;
  static getAttendeeBadges = getAttendeeBadges;
  static getBadgeById = getBadgeById;
  static getAttendedBadgeHolders = getAttendedBadgeHolders;
  static awardBadge = awardBadge;
  static bulkAwardBadges = bulkAwardBadges;
  static adminRevokeBadge = adminRevokeBadge;
  static adminReinstateBadge = adminReinstateBadge;
}
