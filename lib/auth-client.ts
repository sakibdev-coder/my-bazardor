import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

type AuthError = { code?: string; status?: number } | null | undefined;

const errorMessages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।",
  INVALID_EMAIL: "সঠিক ইমেইল ঠিকানা প্রদান করুন।",
  USER_ALREADY_EXISTS: "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট তৈরি করা হয়েছে। সাইন ইন করুন।",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট তৈরি করা হয়েছে। সাইন ইন করুন।",
  PASSWORD_TOO_SHORT: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।",
  PASSWORD_TOO_LONG: "পাসওয়ার্ডটি অনেক বড়। ছোট পাসওয়ার্ড দিন।",
  PROVIDER_NOT_FOUND: "এই সোশ্যাল লগইনটি এখনো চালু করা হয়নি।",
  AUTH_NOT_CONFIGURED: "সার্ভারে লগইন ব্যবস্থা এখনো কনফিগার করা হয়নি।",
};

export function authErrorMessage(error: AuthError, fallback: string) {
  if (error?.status === 429) return "অনেকবার চেষ্টা করা হয়েছে। একটু পরে আবার চেষ্টা করুন।";
  return (error?.code && errorMessages[error.code]) || fallback;
}

/** Only same-site paths are allowed, so `?next=` cannot send a user to another website. */
export function safeNextPath(value: string | null) {
  if (!value) return "/";
  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    const path = url.pathname + url.search + url.hash;
    if (url.origin !== base || path.startsWith("//") || /^\/sign(in|up)\b/.test(path)) return "/";
    return path;
  } catch {
    return "/";
  }
}

export function getNextPath() {
  return safeNextPath(new URLSearchParams(window.location.search).get("next"));
}

/** Set before leaving for Google/GitHub so the success toast can be shown on return. */
export const SOCIAL_LOGIN_KEY = "bazardor-social-login";
