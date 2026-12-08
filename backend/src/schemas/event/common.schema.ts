import { z } from 'zod';

export const isValidDateString = (val: string): boolean => {
  if (!val || typeof val !== 'string') return false;
  const parsed = new Date(val);
  return !isNaN(parsed.getTime());
};

export const questionTypeEnum = z.enum([
  'text',
  'choice',
  'multi_choice',
  'select',
  'radio',
  'checkbox',
  'dropdown',
  'date',
  'email',
  'phone',
  'file',
  'upload',
]);

export const registrationQuestionSchema = z
  .object({
    id: z.string().trim().min(1, 'Question ID is required.'),
    questionText: z.string().trim().min(1, 'Question prompt cannot be empty.'),
    type: questionTypeEnum.default('text'),
    options: z.array(z.string().trim()).optional().default([]),
    isRequired: z.boolean().default(false),
    order: z.number().int().optional(),
    eventId: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const isChoiceType = ['choice', 'multi_choice', 'select', 'radio', 'checkbox', 'dropdown'].includes(data.type);
    if (isChoiceType) {
      const validOptions = (data.options || []).filter((opt) => opt.trim().length > 0);
      if (validOptions.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Choice question "${data.questionText}" must contain at least one option.`,
          path: ['options'],
        });
      }
    }
  });

export const paymentDestinationSchema = z
  .object({
    id: z.string().optional(),
    provider: z.string().trim().min(1, 'Payment provider is required.').max(50),
    accountNumber: z.string().trim().min(1, 'Account or receiving phone number is required.').max(100),
    accountHolder: z.string().trim().max(100).optional(),
    label: z.string().trim().max(100).optional(),
  })
  .superRefine((data, ctx) => {
    const p = data.provider.toLowerCase();
    const acc = data.accountNumber.trim().replace(/\s+/g, '');
    if (p.includes('telebirr')) {
      const validPhone = /^(09|07)\d{8}$|^(\+?251)(9|7)\d{8}$/.test(acc);
      if (!validPhone) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Telebirr number must be a valid 10-digit Ethiopian phone number (e.g. 0987654321, 07...) or 251...',
          path: ['accountNumber'],
        });
      }
    } else if (p.includes('cbe') && !p.includes('birr')) {
      const validCbe = /^\d{10,16}$/.test(acc);
      if (!validCbe) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'CBE account number should be 10-16 numeric digits (e.g. 100098765432).',
          path: ['accountNumber'],
        });
      }
    }
  });

export function validateUniquePaymentMethods(
  methods: Array<{ provider: string; accountNumber: string }> | undefined,
  ctx: z.RefinementCtx
) {
  if (!methods || methods.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Paid events require at least one configured receiving payment destination (e.g. CBE or Telebirr).',
      path: ['paymentMethods'],
    });
    return;
  }
  const seen = new Set<string>();
  for (const dest of methods) {
    const key = `${dest.provider.toLowerCase()}_${dest.accountNumber.trim().replace(/\s+/g, '')}`;
    if (seen.has(key)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Duplicate payment account for provider ${dest.provider}: ${dest.accountNumber}.`,
        path: ['paymentMethods'],
      });
      break;
    }
    seen.add(key);
  }
}
