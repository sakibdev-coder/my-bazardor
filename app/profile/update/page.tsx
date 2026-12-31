"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "react-hot-toast";
import { authClient, authErrorMessage } from "@/lib/auth-client";
import { AuthField } from "../../auth-form";
import { AuthGuard, Shell } from "../../ui";

function UpdateForm() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") || "").trim();
    if (name.length < 2) {
      toast.error("অনুগ্রহ করে একটি সঠিক নাম লিখুন (কমপক্ষে ২ অক্ষর)");
      return;
    }

    setLoading(true);
    const { error } = await authClient.updateUser({ name });
    setLoading(false);

    if (error) {
      toast.error(authErrorMessage(error, "তথ্য আপডেট করতে সমস্যা হয়েছে।"));
      return;
    }
    toast.success("প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!");
    router.push("/profile");
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="auth-figma-form">
      <AuthField
        key={session?.user.name}
        label="নাম (Name)"
        name="name"
        type="text"
        defaultValue={session?.user.name}
        placeholder="আপনার নতুন নাম লিখুন"
        autoComplete="name"
      />
      <button className="btn btn-primary w-full" type="submit" disabled={loading}>
        {loading ? "আপডেট হচ্ছে..." : "তথ্য আপডেট করুন"}
      </button>
    </form>
  );
}

export default function UpdateProfile() {
  return (
    <Shell>
      <AuthGuard>
        <div className="auth-figma-container">
          <div className="auth-header-block">
            <h1 className="auth-page-title">তথ্য আপডেট করুন</h1>
            <p className="auth-page-subtitle">আপনার অ্যাকাউন্টের প্রদর্শন নাম পরিবর্তন করুন।</p>
          </div>
          <div className="auth-figma-card">
            <UpdateForm />
          </div>
          <div className="auth-back-home">
            <Link href="/profile">← প্রোফাইলে ফিরে যান</Link>
          </div>
        </div>
      </AuthGuard>
    </Shell>
  );
}
