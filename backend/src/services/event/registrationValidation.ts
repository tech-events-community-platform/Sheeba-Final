import { RegistrationQuestion } from '../../types';

export function validateRegistrationAnswers(
  customQuestions: RegistrationQuestion[],
  answers: Record<string, any>
): void {
  for (const q of customQuestions) {
    const qVal = answers[q.id];
    const isFilled =
      typeof qVal === 'string'
        ? qVal.trim().length > 0
        : Array.isArray(qVal)
        ? qVal.length > 0
        : qVal !== undefined && qVal !== null && qVal !== '';

    if (q.isRequired && !isFilled) {
      const err: any = new Error(`Please answer required question: "${q.questionText}"`);
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    if (isFilled && q.options && q.options.length > 0) {
      const validOptionSet = new Set(q.options.map((opt: string) => opt.trim()));
      if (['choice', 'select', 'radio'].includes(q.type || '')) {
        if (typeof qVal === 'string' && !validOptionSet.has(qVal.trim())) {
          const err: any = new Error(`Invalid selection for question: "${q.questionText}".`);
          err.statusCode = 400;
          err.code = 'VALIDATION_ERROR';
          throw err;
        }
      } else if (['multi_choice', 'checkbox'].includes(q.type || '')) {
        const selectedList = Array.isArray(qVal)
          ? qVal
          : typeof qVal === 'string'
          ? qVal.split(',').map((s: string) => s.trim())
          : [];
        if (selectedList.some((item: string) => !validOptionSet.has(item.trim()))) {
          const err: any = new Error(`Invalid options selected for question: "${q.questionText}".`);
          err.statusCode = 400;
          err.code = 'VALIDATION_ERROR';
          throw err;
        }
      }
    }

    if (isFilled && ['file', 'upload'].includes(q.type || '')) {
      validateFileUploadAnswer(q, qVal);
    }
  }
}

function validateFileUploadAnswer(q: RegistrationQuestion, qVal: any): void {
  if (typeof qVal !== 'string' || !qVal.trim()) {
    const err: any = new Error(`Please provide a valid file upload for: "${q.questionText}".`);
    err.statusCode = 400;
    err.code = 'INVALID_FILE_UPLOAD';
    throw err;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(qVal.trim());
  } catch {
    const err: any = new Error(`Invalid URL format for uploaded file: "${q.questionText}".`);
    err.statusCode = 400;
    err.code = 'INVALID_FILE_URL';
    throw err;
  }

  if (parsedUrl.protocol !== 'https:') {
    const err: any = new Error(`File upload URL must use secure HTTPS protocol for question: "${q.questionText}".`);
    err.statusCode = 400;
    err.code = 'INSECURE_UPLOAD_URL';
    throw err;
  }

  if (parsedUrl.hostname !== 'res.cloudinary.com') {
    const err: any = new Error(`Untrusted file source. Uploads must be hosted on Cloudinary for question: "${q.questionText}".`);
    err.statusCode = 400;
    err.code = 'UNAUTHORIZED_UPLOAD_HOST';
    throw err;
  }

  const pathname = parsedUrl.pathname.toLowerCase();
  if (!pathname.includes('/upload/')) {
    const err: any = new Error(`Invalid Cloudinary resource path for uploaded file: "${q.questionText}".`);
    err.statusCode = 400;
    err.code = 'INVALID_UPLOAD_PATH';
    throw err;
  }

  const isPdfAllowed =
    (q.options && q.options.some((opt: string) => opt.toLowerCase().includes('pdf'))) ||
    q.questionText.toLowerCase().includes('resume') ||
    q.questionText.toLowerCase().includes('cv') ||
    q.questionText.toLowerCase().includes('document') ||
    q.questionText.toLowerCase().includes('pdf');

  const cleanPath = pathname.split('?')[0];
  const extMatch = cleanPath.match(/\.([a-z0-9]+)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : '';

  const allowedImageExts = ['jpg', 'jpeg', 'png', 'webp', 'svg'];
  const allowedExts = isPdfAllowed ? [...allowedImageExts, 'pdf'] : allowedImageExts;

  if (ext && !allowedExts.includes(ext)) {
    const err: any = new Error(
      `Unsupported file format (.${ext}) for question "${q.questionText}". Allowed formats: ${allowedExts.map((e) => e.toUpperCase()).join(', ')}.`
    );
    err.statusCode = 400;
    err.code = 'UNSUPPORTED_FILE_TYPE';
    throw err;
  }

  if (pathname.includes('/raw/upload/') && ext !== 'pdf') {
    const err: any = new Error(`Unsupported raw file format for question "${q.questionText}". Only PDF documents are allowed.`);
    err.statusCode = 400;
    err.code = 'UNSUPPORTED_FILE_TYPE';
    throw err;
  }
}
