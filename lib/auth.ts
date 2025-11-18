import { sha256 } from './crypto';

export type SecurityQA = { question: string; answerHash: string };
export type FirmProfile = {
  org: { name: string; address: string; industry: string; email: string };
  tax: { pan: string; tan: string };
  gst: { gstin: string };
  bank: { accountNumber: string; ifsc: string };
  auth: { passwordHash: string; pinHash: string; security: SecurityQA[] };
};

export function getFirm(): FirmProfile | null {
  const raw = typeof window === 'undefined' ? null : localStorage.getItem('firmProfile');
  return raw ? (JSON.parse(raw) as FirmProfile) : null;
}

function saveFirm(profile: FirmProfile) {
  localStorage.setItem('firmProfile', JSON.stringify(profile));
}

export async function registerFirm(profile: Omit<FirmProfile, 'auth'> & { auth: { password: string; pin: string; security: { question: string; answer: string }[] } }) {
  const passwordHash = await sha256(profile.auth.password);
  const pinHash = await sha256(profile.auth.pin);
  const security = await Promise.all(profile.auth.security.map(async (qa) => ({ question: qa.question, answerHash: await sha256(qa.answer.toLowerCase().trim()) })));
  const firm: FirmProfile = { ...profile, auth: { passwordHash, pinHash, security } };
  saveFirm(firm);
  setSession({ loggedIn: true, email: profile.org.email });
}

export type Session = { loggedIn: boolean; email: string } | null;
export function getSession(): Session {
  const raw = typeof window === 'undefined' ? null : sessionStorage.getItem('session');
  return raw ? (JSON.parse(raw) as Session) : null;
}
export function setSession(s: Session) {
  if (!s) sessionStorage.removeItem('session');
  else sessionStorage.setItem('session', JSON.stringify(s));
}

export async function loginWithPin({ email, pin }: { email: string; pin: string }): Promise<boolean> {
  const firm = getFirm();
  if (!firm) return false;
  if (firm.org.email.toLowerCase() !== email.toLowerCase()) return false;
  const pinHash = await sha256(pin);
  if (pinHash !== firm.auth.pinHash) return false;
  setSession({ loggedIn: true, email: firm.org.email });
  return true;
}

export async function verifyPasswordReset({ email, answers }: { email: string; answers: string[] }): Promise<boolean> {
  const firm = getFirm();
  if (!firm) return false;
  if (firm.org.email.toLowerCase() !== email.toLowerCase()) return false;
  const lowerAnswers = await Promise.all(answers.map((a) => sha256(a.toLowerCase().trim())));
  return firm.auth.security.every((qa, idx) => qa.answerHash === lowerAnswers[idx]);
}

export async function updatePin(newPin: string) {
  const firm = getFirm();
  if (!firm) return;
  const pinHash = await sha256(newPin);
  firm.auth.pinHash = pinHash;
  localStorage.setItem('firmProfile', JSON.stringify(firm));
}
