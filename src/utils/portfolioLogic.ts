import type {
  ContactFormData,
  ContactValidationResult,
  ProjectCategory,
  ProjectItem,
} from '../types/portfolio';

export function filterProjectsByCategory(
  projects: ProjectItem[],
  category: ProjectCategory,
): ProjectItem[] {
  if (category === 'All Works') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function createLocalProjectItem(params: {
  id: string;
  fileName: string;
  mimeType: string;
  objectUrl: string;
  targetCategory?: Exclude<ProjectCategory, 'All Works'>;
}): ProjectItem {
  const isVideo = params.mimeType.startsWith('video/');
  const cleanTitle = params.fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim() || 'Local Preview';

  const category: Exclude<ProjectCategory, 'All Works'> = isVideo
    ? 'Video Editing'
    : params.targetCategory && params.targetCategory !== 'Video Editing'
      ? params.targetCategory
      : 'Photography';

  return {
    id: params.id,
    title: cleanTitle,
    category,
    mediaType: isVideo ? 'video' : 'image',
    src: params.objectUrl,
    subtitle: isVideo
      ? 'Local Video Preview • Browser Session'
      : `${category} • Local Browser Preview`,
    description:
      'Live local media loaded directly in your browser session for instant review inside the portfolio gallery and lightbox.',
    featured: false,
    isLocalUpload: true,
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(data: ContactFormData): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormData, string>> = {};
  const trimmedName = data.name.trim();
  const trimmedEmail = data.email.trim();
  const trimmedMessage = data.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (trimmedMessage.length < 10) {
    errors.message = 'Please share a few details about your project (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildMailtoUrl(recipientEmail: string, data: ContactFormData): string {
  const name = data.name.trim();
  const email = data.email.trim();
  const message = data.message.trim();
  const subject = `Project Inquiry from ${name}`;
  const body = `Hi Dhanush,\n\nName: ${name}\nEmail: ${email}\n\nProject Scope:\n${message}`;
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return `mailto:${recipientEmail}?${query}`;
}

export function buildWhatsAppUrl(whatsappNumber: string, data: ContactFormData): string {
  const name = data.name.trim();
  const email = data.email.trim();
  const message = data.message.trim();
  const text = `Hi Dhanush! I'm ${name} (${email}).\n\nProject Scope:\n${message}`;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/**
 * Builds an RFC 2822 UTF-8 email encoded in URL-safe Base64 for the Gmail API
 * (`POST https://gmail.googleapis.com/gmail/v1/users/me/messages/send`).
 */
export function buildGmailRawMessage(params: {
  to: string;
  replyTo: string;
  senderName: string;
  subject: string;
  body: string;
}): string {
  const safeHeader = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();
  const lines = [
    `To: ${safeHeader(params.to)}`,
    `Reply-To: ${safeHeader(params.replyTo)}`,
    `Subject: ${safeHeader(params.subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    `From: ${safeHeader(params.senderName)} <${safeHeader(params.replyTo)}>`,
    '',
    params.body.trim(),
  ];
  const rawString = lines.join('\r\n');
  const utf8Bytes = new TextEncoder().encode(rawString);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i += 1) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function computeCounterValue(target: number, progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  const eased = 1 - Math.pow(1 - clamped, 3);
  return Math.round(target * eased);
}
