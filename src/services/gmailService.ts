import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { buildGmailRawMessage } from '../utils/portfolioLogic';

export const GMAIL_SCOPES = ['https://www.googleapis.com/auth/gmail.send'] as const;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of GMAIL_SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
// Strictly in-memory OAuth access token cache (never persisted to localStorage/sessionStorage).
let cachedAccessToken: string | null = null;

export const initGmailAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void,
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
};

export const signInWithGoogleForGmail = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Gmail access permission. Please try again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getGmailAccessToken = (): string | null => cachedAccessToken;

export const logoutGmail = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

export async function sendInquiryViaGmail(params: {
  to: string;
  senderName: string;
  senderEmail: string;
  message: string;
}): Promise<{ id: string }> {
  const accessToken = getGmailAccessToken();
  if (!accessToken) {
    throw new Error('Please sign in with Google first to send directly via Gmail.');
  }

  const raw = buildGmailRawMessage({
    to: params.to,
    replyTo: params.senderEmail,
    senderName: params.senderName,
    subject: `Portfolio Inquiry from ${params.senderName}`,
    body: params.message,
  });

  const response = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    },
  );

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    const message =
      errorPayload?.error?.message ||
      `Gmail request failed (${response.status}). Please reconnect your Google account.`;
    throw new Error(message);
  }

  return (await response.json()) as { id: string };
}
