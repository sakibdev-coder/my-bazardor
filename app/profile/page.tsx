"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { AuthGuard, Shell, UserAvatar, useSignOut } from "../ui";

export default function Profile() {
  const { data: session } = authClient.useSession();
  const signOut = useSignOut();
  const user = session?.user;

  return (
    <Shell>
      <AuthGuard>
        <div className="profile-page">
          <h1>আমার প্রোফাইল</h1>
          <p className="profile-subtitle">আপনার অ্যাকাউন্টের তথ্য এখানে দেখুন।</p>

          <section className="panel profile-card">
            {user && <UserAvatar user={user} />}
            <div className="profile-meta">
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
            </div>
            <button type="button" className="btn btn-signout" onClick={signOut}>
              <span aria-hidden="true">↩</span> সাইন আউট
            </button>
          </section>

          <section className="panel profile-info">
            <h2>তথ্য</h2>
            <dl>
              <div><dt>নাম</dt><dd>{user?.name}</dd></div>
              <div><dt>ইমেইল</dt><dd>{user?.email}</dd></div>
            </dl>
            <Link className="btn btn-primary w-full" href="/profile/update" id="btn-update-profile-info">
              তথ্য আপডেট করুন
            </Link>
          </section>
        </div>
      </AuthGuard>
    </Shell>
  );
}
