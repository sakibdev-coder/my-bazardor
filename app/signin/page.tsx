"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { authClient, authErrorMessage, getNextPath, SOCIAL_LOGIN_KEY } from "@/lib/auth-client";
import { AuthCard, AuthField, FormError, useFormReset } from "../auth-form";
import { Shell } from "../ui";

export default function SignIn() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const formRef = useFormReset(() => setError(""));

  // Leaves this page once the session is confirmed, both after login and for signed-in visitors.
  useEffect(() => {
    if (session) router.replace(getNextPath());
  }, [session, router]);

  // Messages from the protected-route redirect and from a failed Google/GitHub login.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("error")) {
      sessionStorage.removeItem(SOCIAL_LOGIN_KEY);
      toast.error("সোশ্যাল লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।", { id: "social-error" });
    } else if (params.get("reason") === "auth") {
      toast.error("এই পেজ দেখতে আগে সাইন ইন করুন", { id: "auth-required" });
    }
  }, []);

  const fail = (message: string) => {
    setError(message);
    toast.error(message);
  };

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    if (!/^\S+@\S+\.\S+$/.test(email)) return fail("সঠিক ইমেইল ঠিকানা প্রদান করুন।");
    if (!password) return fail("পাসওয়ার্ড লিখুন।");

    setLoading(true);
    const { error: authError } = await authClient.signIn.email({ email, password });
    setLoading(false);

    if (authError) return fail(authErrorMessage(authError, "লগইন ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"));
    toast.dismiss("auth-required");
    toast.success("সফলভাবে লগইন সম্পন্ন হয়েছে!");
  };

  return (
    <Shell>
      <AuthCard
        title="সাইন ইন"
        subtitle="বিস্তারিত দাম, বাজার তুলনা ও প্রোফাইল দেখতে অ্যাকাউন্টে ঢুকুন।"
        footer={<>অ্যাকাউন্ট নেই? <Link href="/signup" className="auth-card-link">সাইন আপ করুন</Link></>}
      >
        <form ref={formRef} onSubmit={handleSignIn} noValidate className="auth-figma-form">
          <AuthField label="ইমেইল" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
          <AuthField label="পাসওয়ার্ড" name="password" type="password" placeholder="আপনার পাসওয়ার্ড লিখুন" autoComplete="current-password" />
          <FormError message={error} />
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? "সাইন ইন হচ্ছে..." : "সাইন ইন"}
          </button>
        </form>
      </AuthCard>
    </Shell>
  );
}
