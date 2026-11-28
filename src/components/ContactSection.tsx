import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  LogOut,
  Mail,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { CONTACT_INFO } from '../data/portfolioData';
import {
  initGmailAuth,
  logoutGmail,
  sendInquiryViaGmail,
  signInWithGoogleForGmail,
} from '../services/gmailService';
import type { ContactFormData } from '../types/portfolio';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  validateContactForm,
} from '../utils/portfolioLogic';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  prefillMessage: string;
}

export function ContactSection({ prefillMessage }: ContactSectionProps) {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactFormData, string>>
  >({});
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
    launchHref?: string;
    launchLabel?: string;
  } | null>(null);

  // Gmail OAuth state
  const [gmailUser, setGmailUser] = useState<User | null>(null);
  const [needsGmailAuth, setNeedsGmailAuth] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSendingGmail, setIsSendingGmail] = useState(false);
  const [confirmGmailOpen, setConfirmGmailOpen] = useState(false);

  useEffect(() => {
    if (prefillMessage) {
      setFormData((prev) => ({
        ...prev,
        message: prefillMessage,
      }));
      setErrors((prev) => ({ ...prev, message: undefined }));
    }
  }, [prefillMessage]);

  useEffect(() => {
    const unsubscribe = initGmailAuth(
      (user) => {
        setGmailUser(user);
        setNeedsGmailAuth(false);
      },
      () => {
        setGmailUser(null);
        setNeedsGmailAuth(true);
      },
    );
    return () => unsubscribe();
  }, []);

  const handleFieldChange = (field: keyof ContactFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateOrShowErrors = (): boolean => {
    const validation = validateContactForm(formData);
    setErrors(validation.errors);
    if (!validation.valid) {
      setStatusMessage({
        type: 'error',
        text: 'Please complete all required fields before sending your inquiry.',
      });
    }
    return validation.valid;
  };

  const triggerExternalHref = (href: string, newTab: boolean) => {
    const anchor = document.createElement('a');
    anchor.href = href;
    if (newTab) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleSendEmailClient = (event: FormEvent) => {
    event.preventDefault();
    if (!validateOrShowErrors()) return;
    const mailtoUrl = buildMailtoUrl(CONTACT_INFO.email, formData);
    triggerExternalHref(mailtoUrl, false);
    setStatusMessage({
      type: 'info',
      text: `Email draft prepared for ${CONTACT_INFO.email}.`,
      launchHref: mailtoUrl,
      launchLabel: 'Open Email App',
    });
  };

  const handleSendWhatsApp = () => {
    if (!validateOrShowErrors()) return;
    const waUrl = buildWhatsAppUrl(CONTACT_INFO.whatsappNumber, formData);
    triggerExternalHref(waUrl, true);
    setStatusMessage({
      type: 'info',
      text: `WhatsApp message ready for ${CONTACT_INFO.whatsappDisplay}.`,
      launchHref: waUrl,
      launchLabel: 'Open WhatsApp Chat',
    });
  };

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setStatusMessage(null);
    try {
      const result = await signInWithGoogleForGmail();
      setGmailUser(result.user);
      setNeedsGmailAuth(false);
      if (result.user.email && !formData.email) {
        setFormData((prev) => ({
          ...prev,
          email: result.user.email || prev.email,
          name: prev.name || result.user.displayName || '',
        }));
      }
      setStatusMessage({
        type: 'success',
        text: `Connected Gmail as ${result.user.email}. You can now send inquiries directly via Gmail.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or failed.';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await logoutGmail();
    setGmailUser(null);
    setNeedsGmailAuth(true);
    setStatusMessage(null);
  };

  const handleRequestGmailSend = () => {
    if (!validateOrShowErrors()) return;
    if (needsGmailAuth) {
      setStatusMessage({
        type: 'error',
        text: 'Sign in with Google above first to send directly through Gmail.',
      });
      return;
    }
    setConfirmGmailOpen(true);
  };

  const handleConfirmGmailSend = async () => {
    setIsSendingGmail(true);
    setStatusMessage(null);
    try {
      await sendInquiryViaGmail({
        to: CONTACT_INFO.email,
        senderName: formData.name.trim(),
        senderEmail: formData.email.trim(),
        message: formData.message.trim(),
      });
      setConfirmGmailOpen(false);
      setStatusMessage({
        type: 'success',
        text: `Inquiry sent directly via Gmail to ${CONTACT_INFO.email}.`,
      });
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      setConfirmGmailOpen(false);
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not send via Gmail. Try reconnecting Google or using Email/WhatsApp.';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setIsSendingGmail(false);
    }
  };

  return (
    <>
      <section
        id="contact"
        className="relative z-20 mx-auto max-w-[920px] scroll-mt-20 px-5 pb-20 pt-16 sm:px-8 lg:pb-24 lg:pt-20"
      >
        <Reveal>
          <div className="glass-crimson rounded-3xl p-6 shadow-[0_0_70px_rgba(229,29,37,0.16)] sm:p-10">
            <div className="text-center">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#ff4d4d] uppercase">
                Start A Collaboration
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#f7f4f4] sm:text-4xl lg:text-5xl">
                LET&apos;S CREATE<span className="text-[#ff3b3b]">.</span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#b7a9aa] sm:text-base">
                Have a trailer cut, theatrical poster, or editorial shoot in
                mind? Reach out directly via WhatsApp, Email, or send straight
                through Gmail.
              </p>

              {/* Direct Clickable Contact Badges */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={`https://wa.me/${CONTACT_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#25d366]/45 bg-[#25d366]/14 px-5 py-2 text-xs font-semibold tracking-wide text-[#67f29b] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#25d366]/24 hover:shadow-[0_0_24px_rgba(37,211,102,0.3)] sm:text-sm"
                >
                  <MessageCircle className="h-4 w-4 text-[#25d366]" />
                  <span>WHATSAPP • {CONTACT_INFO.whatsappDisplay}</span>
                </a>

                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#ff3a3a]/40 bg-[#e51d25]/14 px-5 py-2 text-xs font-semibold tracking-wide text-[#ff8585] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e51d25]/24 hover:shadow-[0_0_24px_rgba(229,29,37,0.32)] sm:text-sm"
                >
                  <Mail className="h-4 w-4 text-[#ff3b3b]" />
                  <span>{CONTACT_INFO.email}</span>
                </a>
              </div>

              {/* Google / Gmail Direct Integration Bar */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-[#ff3a3a]/15 pt-5">
                {needsGmailAuth ? (
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={isSigningIn}
                    className="gsi-material-button"
                  >
                    <div className="gsi-material-button-content-wrapper">
                      <div className="gsi-material-button-icon">
                        <svg
                          version="1.1"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          style={{ display: 'block' }}
                        >
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                          <path fill="none" d="M0 0h48v48H0z" />
                        </svg>
                      </div>
                      <span className="gsi-material-button-contents">
                        {isSigningIn
                          ? 'Connecting Google...'
                          : 'Sign in with Google to Send via Gmail'}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#dfd3d4] sm:text-sm">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#7bf0a5]">
                      <CheckCircle2 className="h-4 w-4" />
                      Gmail connected ({gmailUser?.email})
                    </span>
                    <button
                      type="button"
                      onClick={handleGoogleSignOut}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#ff3a3a]/30 bg-[#18080b] px-3 py-1.5 text-xs font-medium text-[#d4c4c5] transition-colors hover:border-[#ff3b3b]/60 hover:text-white"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Disconnect
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Contact Form */}
            <form
              onSubmit={handleSendEmailClient}
              noValidate
              className="mt-8 space-y-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-xs font-semibold tracking-wider text-[#dfd3d4] uppercase"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    placeholder="e.g. Arjun Verma"
                    aria-invalid={Boolean(errors.name)}
                    className="w-full rounded-xl border border-[#ff3a3a]/25 bg-[#0e0406]/90 px-4 py-3 text-sm text-[#f7f4f4] placeholder:text-[#7e6d6f] transition-colors focus:border-[#ff3b3b] focus:outline-none"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1.5 text-xs text-[#ff6b6b]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-xs font-semibold tracking-wider text-[#dfd3d4] uppercase"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="you@studio.com"
                    aria-invalid={Boolean(errors.email)}
                    className="w-full rounded-xl border border-[#ff3a3a]/25 bg-[#0e0406]/90 px-4 py-3 text-sm text-[#f7f4f4] placeholder:text-[#7e6d6f] transition-colors focus:border-[#ff3b3b] focus:outline-none"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1.5 text-xs text-[#ff6b6b]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-xs font-semibold tracking-wider text-[#dfd3d4] uppercase"
                >
                  Message &amp; Project Scope
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  placeholder="Tell me about your teaser, poster concept, shoot dates, or reference style..."
                  aria-invalid={Boolean(errors.message)}
                  className="w-full resize-y rounded-xl border border-[#ff3a3a]/25 bg-[#0e0406]/90 px-4 py-3 text-sm text-[#f7f4f4] placeholder:text-[#7e6d6f] transition-colors focus:border-[#ff3b3b] focus:outline-none"
                />
                {errors.message && (
                  <p role="alert" className="mt-1.5 text-xs text-[#ff6b6b]">
                    {errors.message}
                  </p>
                )}
              </div>

              {statusMessage && (
                <div
                  role="status"
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                    statusMessage.type === 'success'
                      ? 'border-[#25d366]/40 bg-[#25d366]/10 text-[#8ff5b5]'
                      : statusMessage.type === 'error'
                        ? 'border-[#ff3b3b]/45 bg-[#e51d25]/12 text-[#ff9494]'
                        : 'border-[#ff3a3a]/30 bg-[#1a0a0d] text-[#f0e4e5]'
                  }`}
                >
                  <span>{statusMessage.text}</span>
                  {statusMessage.launchHref && statusMessage.launchLabel && (
                    <a
                      href={statusMessage.launchHref}
                      target={
                        statusMessage.launchHref.startsWith('http')
                          ? '_blank'
                          : undefined
                      }
                      rel={
                        statusMessage.launchHref.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className="font-semibold text-white underline underline-offset-4 hover:text-[#ff6b6b]"
                    >
                      {statusMessage.launchLabel}
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#e51d25] to-[#ff3b3b] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_26px_rgba(229,29,37,0.48)] whitespace-nowrap transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_36px_rgba(255,59,59,0.68)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b]"
                >
                  <Mail className="h-4 w-4" />
                  Send via Email
                </button>

                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-[#25d366]/50 bg-[#25d366]/16 px-6 py-3 text-sm font-semibold text-[#7bf0a5] whitespace-nowrap transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#25d366]/26 hover:shadow-[0_0_28px_rgba(37,211,102,0.3)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25d366]"
                >
                  <MessageCircle className="h-4 w-4 text-[#25d366]" />
                  Send via WhatsApp
                </button>

                {!needsGmailAuth && (
                  <button
                    type="button"
                    onClick={handleRequestGmailSend}
                    disabled={isSendingGmail}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#ff3a3a]/40 bg-[#1a0a0d] px-6 py-3 text-sm font-semibold text-[#f7f4f4] whitespace-nowrap transition-colors hover:border-[#ff3b3b] hover:bg-[#2a0d12] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b] sm:w-auto"
                  >
                    <Send className="h-4 w-4 text-[#ff3b3b]" />
                    Send Directly via Gmail
                  </button>
                )}
              </div>
            </form>
          </div>
        </Reveal>
      </section>

      {/* Mandatory Confirmation Dialog before sending Gmail on user's behalf */}
      {confirmGmailOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gmail-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040102]/90 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSendingGmail) {
              setConfirmGmailOpen(false);
            }
          }}
        >
          <div className="glass-crimson-solid w-full max-w-lg rounded-3xl p-6 shadow-[0_0_60px_rgba(229,29,37,0.28)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#ff4d4d] uppercase">
                  Confirm Gmail Delivery
                </p>
                <h3
                  id="gmail-confirm-title"
                  className="font-display mt-1 text-xl font-extrabold text-[#f7f4f4]"
                >
                  Send this email via Gmail?
                </h3>
              </div>
              <button
                type="button"
                disabled={isSendingGmail}
                onClick={() => setConfirmGmailOpen(false)}
                aria-label="Cancel Gmail send"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#ff3a3a]/30 bg-[#18080b] text-[#f7f4f4] hover:border-[#ff3b3b]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-2xl border border-[#ff3a3a]/20 bg-[#0b0305] p-4 text-sm text-[#d9cbcc]">
              <p>
                <span className="font-semibold text-[#f7f4f4]">To:</span>{' '}
                {CONTACT_INFO.email}
              </p>
              <p>
                <span className="font-semibold text-[#f7f4f4]">From:</span>{' '}
                {gmailUser?.email}
              </p>
              <p>
                <span className="font-semibold text-[#f7f4f4]">Subject:</span>{' '}
                Portfolio Inquiry from {formData.name.trim()}
              </p>
              <p className="mt-2 whitespace-pre-wrap border-t border-[#ff3a3a]/15 pt-2 text-xs leading-relaxed text-[#b7a9aa]">
                {formData.message.trim()}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSendingGmail}
                onClick={() => setConfirmGmailOpen(false)}
                className="min-h-[42px] rounded-full border border-[#ff3a3a]/30 bg-transparent px-5 py-2 text-sm font-semibold text-[#dfd3d4] hover:border-[#ff3b3b] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSendingGmail}
                onClick={handleConfirmGmailSend}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gradient-to-r from-[#e51d25] to-[#ff3b3b] px-6 py-2 text-sm font-semibold text-white shadow-[0_0_24px_rgba(229,29,37,0.45)] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {isSendingGmail ? 'Sending...' : 'Confirm & Send'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Minimal Dark Footer */}
      <footer className="relative z-20 border-t border-[#ff3a3a]/15 bg-[#050102] py-8">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
          <p className="text-xs text-[#9c8c8e] sm:text-sm">
            © 2026 Dhanush Reddy. All rights reserved.
          </p>
          <p className="text-xs text-[#7d6c6e]">
            Video Editing · Theatrical Key Art · Editorial Photography
          </p>
        </div>
      </footer>
    </>
  );
}
