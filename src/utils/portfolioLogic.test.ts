import test from 'node:test';
import assert from 'node:assert/strict';
import { PRELOADED_PROJECTS, CONTACT_INFO } from '../data/portfolioData';
import {
  buildGmailRawMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  computeCounterValue,
  createLocalProjectItem,
  filterProjectsByCategory,
  validateContactForm,
} from './portfolioLogic';

test('filterProjectsByCategory returns all items for All Works', () => {
  const result = filterProjectsByCategory(PRELOADED_PROJECTS, 'All Works');
  assert.equal(result.length, 6);
});

test('filterProjectsByCategory isolates Video Editing, Poster Design, and Photography', () => {
  const video = filterProjectsByCategory(PRELOADED_PROJECTS, 'Video Editing');
  const posters = filterProjectsByCategory(PRELOADED_PROJECTS, 'Poster Design');
  const photo = filterProjectsByCategory(PRELOADED_PROJECTS, 'Photography');

  assert.equal(video.length, 1);
  assert.equal(video[0].id, 'the-blood-x-the-guns');
  assert.equal(posters.length, 5);
  assert.equal(photo.length, 0);
});

test('createLocalProjectItem categorizes image uploads cleanly into Photography by default', () => {
  const item = createLocalProjectItem({
    id: 'local-1',
    fileName: 'neon_portrait_shoot.jpg',
    mimeType: 'image/jpeg',
    objectUrl: 'blob:test-image',
  });
  assert.equal(item.title, 'neon portrait shoot');
  assert.equal(item.category, 'Photography');
  assert.equal(item.mediaType, 'image');
  assert.equal(item.isLocalUpload, true);
});

test('createLocalProjectItem categorizes video uploads into Video Editing', () => {
  const item = createLocalProjectItem({
    id: 'local-2',
    fileName: 'concept-cut-v2.mp4',
    mimeType: 'video/mp4',
    objectUrl: 'blob:test-video',
    targetCategory: 'Photography',
  });
  assert.equal(item.category, 'Video Editing');
  assert.equal(item.mediaType, 'video');
});

test('validateContactForm catches missing or malformed fields without silent bypass', () => {
  const emptyResult = validateContactForm({ name: '', email: '', message: '' });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const badEmail = validateContactForm({
    name: 'Aarav',
    email: 'not-an-email',
    message: 'Need a theatrical poster for my upcoming short film.',
  });
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);

  const validResult = validateContactForm({
    name: 'Aarav',
    email: 'aarav@studio.in',
    message: 'Need a theatrical poster and 45s action teaser cut.',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});

test('buildMailtoUrl and buildWhatsAppUrl properly encode inquiry parameters', () => {
  const payload = {
    name: 'Vikram Rao',
    email: 'vikram@films.com',
    message: 'Looking for a concept poster & teaser cut.',
  };

  const mailto = buildMailtoUrl(CONTACT_INFO.email, payload);
  assert.ok(mailto.startsWith(`mailto:${CONTACT_INFO.email}?subject=`));
  assert.ok(mailto.includes('Vikram%20Rao'));
  assert.ok(mailto.includes('concept%20poster%20%26%20teaser%20cut'));

  const whatsapp = buildWhatsAppUrl(CONTACT_INFO.whatsappNumber, payload);
  assert.ok(whatsapp.startsWith(`https://wa.me/${CONTACT_INFO.whatsappNumber}?text=`));
  assert.ok(whatsapp.includes('vikram%40films.com'));
});

test('buildGmailRawMessage produces valid URL-safe base64 RFC 2822 message with UTF-8', () => {
  const raw = buildGmailRawMessage({
    to: CONTACT_INFO.email,
    replyTo: 'director@studio.in',
    senderName: 'Karthik',
    subject: 'Irumudi (ఇరుముడి) Inquiry',
    body: 'Interested in theatrical poster key art.',
  });

  assert.equal(/[+/=]/.test(raw), false);
  const padded = raw.replace(/-/g, '+').replace(/_/g, '/');
  const decoded = Buffer.from(padded, 'base64').toString('utf8');
  assert.ok(decoded.includes(`To: ${CONTACT_INFO.email}`));
  assert.ok(decoded.includes('Reply-To: director@studio.in'));
  assert.ok(decoded.includes('Irumudi (ఇరుముడి) Inquiry'));
  assert.ok(decoded.includes('Interested in theatrical poster key art.'));
});

test('computeCounterValue interpolates smoothly from 0 to target', () => {
  assert.equal(computeCounterValue(120, 0), 0);
  assert.equal(computeCounterValue(120, 1), 120);
  assert.equal(computeCounterValue(120, 1.5), 120);
  const mid = computeCounterValue(100, 0.5);
  assert.ok(mid > 50 && mid < 100);
});
