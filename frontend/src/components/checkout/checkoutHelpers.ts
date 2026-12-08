import type { PaymentDestination, RegistrationQuestion } from '../../types/event';

export const SHEEBA_ROLES = [
  'Student',
  'Professional',
  'Entrepreneur / Business Owner',
  'Researcher / Academic',
  'Job Seeker',
  'Other',
];

export const SHEEBA_GOALS = [
  'Learn new skills & practical knowledge',
  'Network with peers & industry professionals',
  'Explore career & job opportunities',
  'Gain hands-on experience / projects',
  'Discover new tools & technologies',
  'Explore business partnerships & collaborations',
  'Other',
];

export const DEFAULT_CHECKOUT_PAYMENT_METHODS: PaymentDestination[] = [
  {
    id: 'default_cbe',
    provider: 'cbe',
    accountNumber: '100098765432',
    accountHolder: 'Event Organizer',
    label: 'CBE Official Account',
  },
  {
    id: 'default_telebirr',
    provider: 'telebirr',
    accountNumber: '0911000000',
    accountHolder: 'Event Organizer',
    label: 'Telebirr Wallet',
  },
];

export const CHECKOUT_PROVIDER_NAMES: Record<string, string> = {
  cbe: 'Commercial Bank of Ethiopia (CBE)',
  telebirr: 'Telebirr (Ethio Telecom)',
  awash: 'Awash Bank',
  boa: 'Bank of Abyssinia',
  dashen: 'Dashen Bank',
  zemen: 'Zemen Bank',
  other: 'Bank / Wallet',
};

export function validateCheckoutQuestions(
  effectiveQuestions: RegistrationQuestion[],
  answers: Record<string, any>
): string | null {
  for (const q of effectiveQuestions) {
    const qVal = answers[q.id];
    const isFilled =
      typeof qVal === 'string'
        ? qVal.trim().length > 0
        : Array.isArray(qVal)
        ? qVal.length > 0
        : Boolean(qVal);
    if (q.isRequired && !isFilled) {
      return `Please answer required question: "${q.questionText}"`;
    }
  }
  return null;
}

export function populateAnalyticsKeys(
  effectiveQuestions: RegistrationQuestion[],
  answers: Record<string, any>
) {
  for (const q of effectiveQuestions) {
    const val = answers[q.id];
    if (!val) continue;
    const text = q.questionText.toLowerCase();
    if (text.includes('best describes you') || text.includes('role')) {
      answers.sheba_role = val;
    } else if (text.includes('interest') || text.includes('expertise')) {
      answers.sheba_interests = val;
    } else if (
      text.includes('organization') ||
      text.includes('institution') ||
      text.includes('affiliated')
    ) {
      answers.sheba_organization = val;
    } else if (text.includes('hoping to gain') || text.includes('goals')) {
      answers.sheba_goals = val;
    }
  }
}
