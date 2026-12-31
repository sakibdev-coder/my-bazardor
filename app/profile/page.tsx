"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { AuthGuard, Shell } from "../ui";

export default function Profile() {
  const { data: session } = authClient.useSession();
  const userName = session?.user.name || "ব্যবহারকারী";
  const userEmail = session?.user.email;

  return (
    <Shell>
      <AuthGuard>
        <div className="profile-page">
          <div className="profile-header">
            <span className="eyebrow">আমার অ্যাকাউন্ট</span>
            <h1>ব্যবহারকারী প্রোফাইল</h1>
            <p>আপনার বাজারদর অ্যাকাউন্টের বিস্তারিত তথ্য ও সেটিংস</p>
          </div>

          <div className="profile-card">
            <div className="profile-card-left">
              <div className="avatar" aria-hidden="true">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="profile-meta">
                <span className="user-role-badge">✓ সদস্য</span>
                <h2 className="user-display-name">{userName}</h2>
                <p className="user-display-email">{userEmail}</p>
                <small className="user-join-info">অ্যাকাউন্ট স্ট্যাটাস: সক্রিয়</small>
              </div>
            </div>

            {/* Requirement C3: In My Profile route there will be an update button. On clicking it, Take user to another route */}
            <div className="profile-card-right">
              <Link
                className="btn btn-primary update-btn"
                href="/profile/update"
                id="btn-update-profile-info"
              >
                তথ্য আপডেট করুন <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <div className="profile-extra-sections">
            <div className="profile-info-box">
              <h3>🔒 নিরাপত্তা ও গোপনীয়তা</h3>
              <p>আপনার লগইন সেশন BetterAuth দিয়ে পরিচালিত হয়; পাসওয়ার্ড কখনো সরাসরি সংরক্ষণ করা হয় না।</p>
            </div>
            <div className="profile-info-box">
              <h3>📊 বাজারভিত্তিক দাম</h3>
              <p>যেকোনো পণ্যের কার্ডে ক্লিক করে বিভিন্ন বাজারের সর্বনিম্ন, সর্বাধিক ও গড় দাম দেখুন।</p>
            </div>
          </div>
        </div>
      </AuthGuard>
    </Shell>
  );
}