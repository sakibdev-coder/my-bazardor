"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Toaster, toast } from "react-hot-toast";
import {
  categories,
  formatChange,
  getBanglaDate,
  money,
  normalizeProduct,
  Product,
  products,
} from "./data";
import { authClient, SOCIAL_LOGIN_KEY } from "@/lib/auth-client";

const subscribeToNothing = () => () => {};

/** False during server rendering and hydration, true afterwards. */
function useMounted() {
  return useSyncExternalStore(subscribeToNothing, () => true, () => false);
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("bn-BD", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(date);
}

/** Current time, or null until the browser has taken over from the prerendered HTML. */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return now;
}

export function LiveDateTime() {
  const now = useNow();
  return (
    <small className="live-date-time">
      {now ? (
        <>আজ {getBanglaDate(now)}<span className="live-time"> · {formatTime(now)}</span></>
      ) : (
        "তারিখ লোড হচ্ছে..."
      )}
    </small>
  );
}

export function BanglaDate() {
  const now = useNow();
  return <span>{now ? `আজ ${getBanglaDate(now)}` : "আজকের বাজারদর"}</span>;
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useMounted();
  const { data, isPending } = authClient.useSession();
  const user = data?.user;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const { items } = useProducts();

  // Close the account menu on an outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // On small screens the category row scrolls, so bring the active link into view.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>(".active");
    if (nav && active) nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);

  useEffect(() => {
    if (!user) return;
    const provider = sessionStorage.getItem(SOCIAL_LOGIN_KEY);
    if (!provider) return;
    sessionStorage.removeItem(SOCIAL_LOGIN_KEY);
    toast.success(`${provider} দিয়ে সফলভাবে লগইন হয়েছে!`);
  }, [user]);

  const signOut = async () => {
    setMenuOpen(false);
    const { error } = await authClient.signOut();
    if (error) {
      toast.error("সাইন আউট করা যায়নি। আবার চেষ্টা করুন।");
      return;
    }
    toast.success("আপনি সফলভাবে সাইন আউট করেছেন");
    router.push("/");
  };

  const tickerList = items.length ? items : products;

  return (
    <header className="site-header">
      {/* 1. Top Navbar Row: Logo + Date on Left | Profile Dropdown on Right */}
      <div className="nav-top-row">
        <div className="nav-top-inner">
          <Link href="/" className="brand" aria-label="বাজার দর হোমপেজ">
            <span className="brand-icon-box" aria-hidden="true">🛒</span>
            <div className="brand-text-col">
              <strong className="brand-title">বাজার দর</strong>
              <LiveDateTime />
            </div>
          </Link>

          <div className="auth-nav">
            {!mounted || isPending ? (
              <div className="skeleton auth-nav-skeleton" aria-label="লোড হচ্ছে..." />
            ) : user ? (
              <div className="user-dropdown-wrap" ref={menuRef}>
                <button
                  type="button"
                  className="user-menu-btn"
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-expanded={menuOpen}
                  id="user-profile-menu-button"
                >
                  <div className="user-avatar-circle">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- provider avatars come from varying hosts
                      <img src={user.image} alt="" referrerPolicy="no-referrer" />
                    ) : (
                      user.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="user-menu-name">{user.name}</span>
                  <span className="user-menu-chevron" aria-hidden="true">▾</span>
                </button>

                {menuOpen && (
                  <div className="user-dropdown-menu">
                    <div className="dropdown-header">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </div>
                    <Link
                      href="/profile"
                      className="dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span aria-hidden="true">👤</span> আমার প্রোফাইল
                    </Link>
                    <Link
                      href="/profile/update"
                      className="dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span aria-hidden="true">✏️</span> তথ্য আপডেট করুন
                    </Link>
                    <div className="dropdown-divider" />
                    <button
                      type="button"
                      onClick={signOut}
                      className="dropdown-item dropdown-logout"
                    >
                      <span aria-hidden="true">🚪</span> সাইন আউট
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="guest-auth-buttons">
                <Link href="/signin" className="btn btn-sm sm:btn-md nav-signin">
                  সাইন ইন
                </Link>
                <Link href="/signup" className="btn btn-sm sm:btn-md nav-signup">
                  সাইন আপ
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Middle Row: Centered Category Navigation */}
      <div className="nav-categories-row">
        <nav ref={navRef} className="centered-category-nav" aria-label="ক্যাটাগরি নেভিগেশন">
          <Link
            className={`cat-nav-link ${pathname === "/" ? "active" : ""}`}
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
          >
            <span className="cat-dot">🏠</span>
            <span>হোম</span>
          </Link>
          {categories.map((category) => {
            const isActive = pathname === `/category/${category.slug}`;
            return (
              <Link
                key={category.slug}
                className={`cat-nav-link ${isActive ? "active" : ""}`}
                href={`/category/${category.slug}`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="cat-dot">{category.icon}</span>
                <span>{category.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* 3. Third Row: Marquee Price Ticker with vertical divider borders */}
      <div className="ticker" aria-label="লাইভ বাজারদর স্ক্রল">
        <div className="ticker-track">
          {[...tickerList, ...tickerList].map((product, index) => {
            const changeInfo = formatChange(product.change);
            return (
              <span key={`${product.id}-${index}`} className="ticker-cell">
                <span className="ticker-icon" aria-hidden="true">{product.emoji}</span>
                <span className="ticker-title">{product.name}</span>
                <span className="ticker-val">
                  {money(product.price)}/{product.unitShort}
                </span>
                <span className={`ticker-delta ${changeInfo.dir}`}>
                  {changeInfo.badge}
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-main">
          <div>
            <Link href="/" className="footer-logo"><span aria-hidden="true">🛒</span> বাজার দর</Link>
            <p>বাজার দর — প্রয়োজনীয় পণ্যের দাম এক নজরে।</p>
          </div>
          <p className="footer-disclaimer">সকল দাম সম্ভাব্য; বাজার অবস্থার ওপর নির্ভর করে পরিবর্তিত হয়।</p>
        </div>
        <div className="footer-bottom">
          <nav className="footer-links" aria-label="ফুটার ক্যাটাগরি">
            {categories.map((category) => (
              <Link key={category.slug} href={`/category/${category.slug}`}>{category.label}</Link>
            ))}
          </nav>
          <small>© ২০২৬ বাজার দর | সর্বস্বত্ব সংরক্ষিত</small>
        </div>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-layout">
      <Suspense fallback={<header className="site-header" />}>
        <Header />
      </Suspense>
      <main id="main-content">{children}</main>
      <Footer />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#ffffff",
            color: "#1e2925",
            border: "1px solid #d5ddce",
            borderRadius: "8px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            fontFamily: "inherit",
            fontSize: "14px",
            padding: "12px 16px",
          },
          success: {
            iconTheme: {
              primary: "#287b59",
              secondary: "#ffffff",
            },
          },
          error: {
            iconTheme: {
              primary: "#d65f58",
              secondary: "#ffffff",
            },
          },
        }}
      />
    </div>
  );
}

export function ChangeBadge({ change }: { change: number | { dir?: string; pct?: number } }) {
  const { badge, dir } = formatChange(change);
  return <span className={`change-badge ${dir}`}>{badge}</span>;
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="product-card"
      id={`product-${product.slug}`}
    >
      <div className="card-top-row">
        <div className="card-icon-box" aria-hidden="true">
          {product.emoji}
        </div>
        <div className="card-title-col">
          <h3 className="card-product-name">{product.name}</h3>
          <span className="card-unit-text">{product.unit}</span>
        </div>
      </div>

      <div className="card-bottom-row">
        <div className="card-price-col">
          <small className="card-price-label">আজকের দাম</small>
          <strong className="card-price-val">{money(product.price)}</strong>
        </div>
        <div className="card-badge-col">
          <ChangeBadge change={product.change} />
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <div className="product-grid">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="লোড হচ্ছে...">
      {Array.from({ length: count }).map((_, index) => (
        <div className="product-card" key={index}>
          <div className="card-top-row">
            <div className="skeleton icon" />
            <div className="card-title-col">
              <div className="skeleton line" />
              <div className="skeleton short" />
            </div>
          </div>
          <div className="card-bottom-row">
            <div className="skeleton price" />
            <div className="skeleton badge" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BackHome() {
  return (
    <Link className="btn btn-primary" href="/">
      হোম পেজে ফিরে যান <span aria-hidden="true">↗</span>
    </Link>
  );
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const mounted = useMounted();
  const { data: session, isPending } = authClient.useSession();
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (isPending) return;
    if (session) {
      wasSignedIn.current = true;
    } else if (wasSignedIn.current) {
      // Signed out while on this page: go home without the "sign in first" message.
      wasSignedIn.current = false;
      router.replace("/");
    } else {
      router.replace(`/signin?next=${encodeURIComponent(pathname)}&reason=auth`);
    }
  }, [session, isPending, pathname, router]);

  if (!mounted || !session) {
    return (
      <div className="loading-page" role="status" aria-label="লগইন যাচাই করা হচ্ছে...">
        <SkeletonGrid count={6} />
      </div>
    );
  }

  return <>{children}</>;
}

const API_BASE_URLS = [
  "https://openapi.programming-hero.com/api/bazardor",
  "https://api.api-store.workers.dev/api/bazardor",
  "https://api.abcz.workers.dev/api/bazardor",
];
const CACHE_MS = 60_000;

async function fetchProducts(): Promise<Product[]> {
  for (const baseUrl of API_BASE_URLS) {
    try {
      const response = await fetch(`${baseUrl}/products`, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) continue;
      const data = await response.json();
      if (Array.isArray(data) && data.length) return data.map(normalizeProduct);
    } catch {
      // Try the next API.
    }
  }
  return products; // Every API failed: show the bundled data.
}

let cache: { promise: Promise<Product[]>; at: number } | undefined;

/** Shares one request between the ticker and the page. */
function loadProducts() {
  if (!cache || Date.now() - cache.at > CACHE_MS) cache = { promise: fetchProducts(), at: Date.now() };
  return cache.promise;
}

export function useProducts() {
  const [items, setItems] = useState<Product[] | null>(null);

  useEffect(() => {
    let active = true;
    void loadProducts().then((loaded) => {
      if (active) setItems(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return { items: items ?? products, loading: items === null };
}
