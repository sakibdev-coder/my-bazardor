"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "react-hot-toast";
import { authClient, authErrorMessage } from "@/lib/auth-client";
import { AuthCard, AuthField, FormError, useFormReset } from "../auth-form";
import { Shell } from "../ui";

export default function SignUp() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const formRef = useFormReset(() => setError(""));

  const fail = (message: string) => {
    setError(message);
    toast.error(message);
  };

  const handleSignUp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    if (name.length < 2) return fail("অনুগ্রহ করে আপনার পুরো নাম লিখুন (কমপক্ষে ২ অক্ষর)।");
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail("সঠিক ইমেইল ঠিকানা প্রদান করুন।");
    if (password.length < 6) return fail("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
    if (password !== formData.get("confirmPassword")) return fail("পাসওয়ার্ড দুটি মিলছে না। আবার যাচাই করুন।");

    setLoading(true);
    // Registration must end on the login page, so the automatic session is closed again.
    // (BetterAuth's `autoSignIn: false` would hide the "email already used" error.)
    const { error: authError } = await authClient.signUp.email({ name, email, password }, { disableSignal: true });
    if (!authError) await authClient.signOut({ fetchOptions: { disableSignal: true } });
    setLoading(false);

    if (authError) {
      return fail(authErrorMessage(authError, "অ্যাকাউন্ট তৈরিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"));
    }
    toast.success("অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে! এখন সাইন ইন করুন।");
    router.push("/signin");
  };

  return (
    <Shell>
      <AuthCard
        title="অ্যাকাউন্ট তৈরি করুন"
        subtitle="বিনা খরচে সাইন আপ করে সব বিস্তারিত দাম দেখুন।"
        footer={<>আগে থেকেই অ্যাকাউন্ট আছে? <Link href="/signin" className="auth-card-link">সাইন ইন করুন</Link></>}
      >
        <form ref={formRef} onSubmit={handleSignUp} noValidate className="auth-figma-form">
          <AuthField label="নাম" name="name" type="text" placeholder="যেমন: রহিম উদ্দিন" autoComplete="name" />
          <AuthField label="ইমেইল" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
          <AuthField label="পাসওয়ার্ড" name="password" type="password" placeholder="কমপক্ষে ৬ অক্ষর" autoComplete="new-password" />
          <AuthField label="পাসওয়ার্ড নিশ্চিত করুন" name="confirmPassword" type="password" placeholder="পাসওয়ার্ড আবার লিখুন" autoComplete="new-password" />
          <FormError message={error} />
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? "তৈরি হচ্ছে..." : "অ্যাকাউন্ট তৈরি করুন"}
          </button>
        </form>
      </AuthCard>
    </Shell>
  );
}
