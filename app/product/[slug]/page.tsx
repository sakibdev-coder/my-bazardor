"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { money, toBangla } from "../../data";
import { AuthGuard, BackHome, ChangeBadge, Price, Shell, SkeletonGrid, useProducts } from "../../ui";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const { items, loading } = useProducts();

  const product = useMemo(() => {
    if (!slug) return null;
    return items.find((item) => item.slug === slug || String(item.id) === slug) || null;
  }, [items, slug]);

  const diff = useMemo(() => {
    if (!product) return 0;
    if (product.yesterday && product.yesterday !== product.price) {
      return Math.abs(product.price - product.yesterday);
    }
    if (product.change) {
      return Math.max(1, Math.round(product.price * (Math.abs(product.change) / 100)));
    }
    return 0;
  }, [product]);

  const sortedMarkets = useMemo(() => {
    if (!product?.markets?.length) return [];
    return [...product.markets].sort((a, b) => a.avg - b.avg);
  }, [product]);

  return (
    <Shell>
      <AuthGuard>
        {loading ? (
          <div aria-busy="true" aria-label="লোড হচ্ছে...">
            <div className="panel detail-hero">
              <div className="detail-hero-info">
                <div className="skeleton detail-icon" />
                <div>
                  <div className="skeleton line" />
                  <div className="skeleton short" />
                </div>
              </div>
            </div>
            <SkeletonGrid count={3} />
          </div>
        ) : !product ? (
          <div className="not-found" role="status">
            <span className="not-found-code" aria-hidden="true">৪০৪</span>
            <h1>পণ্যটি খুঁজে পাওয়া যায়নি</h1>
            <p>অনুগ্রহ করে লিংকটি সঠিক কি না যাচাই করুন অথবা মূল তালিকায় ফিরে যান।</p>
            <BackHome />
          </div>
        ) : (
          <>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">হোম</Link>
              <span aria-hidden="true">›</span>
              <Link href={`/category/${product.category}`}>{product.categoryLabel}</Link>
              <span aria-hidden="true">›</span>
              <span aria-current="page">{product.name}</span>
            </nav>

            <section className="panel detail-hero">
              <div className="detail-hero-info">
                <div className="detail-icon" aria-hidden="true">{product.emoji || "🛒"}</div>
                <div>
                  <h1>{product.name}</h1>
                  <p className="detail-unit">
                    {product.unit} · <span className="category-tag">{product.categoryLabel}</span>
                  </p>
                  <p className="detail-diff">
                    গতকালের তুলনায় আজ দাম{" "}
                    <strong>
                      {product.dir === "up" ? "বেড়েছে" : product.dir === "down" ? "কমেছে" : "অপরিবর্তিত"}
                    </strong>
                    {diff > 0 ? ` · ${toBangla(diff)} টাকা` : ""}
                  </p>
                </div>
              </div>
              <div className="detail-price-box">
                <small>আজকের দাম</small>
                <strong>{toBangla(product.price.toLocaleString("en-US"))}</strong>
                <small>টাকা / {product.unitShort}</small>
                <ChangeBadge change={product.change} />
              </div>
            </section>

            <section className="panel detail-body">
              <h2>দামের সারসংক্ষেপ</h2>
              <div className="summary-grid">
                <div className="summary-card low">
                  <small>সর্বনিম্ন দাম</small>
                  <Price value={product.minPrice} />
                  <small>সবচেয়ে কম দামের বাজার</small>
                </div>
                <div className="summary-card high">
                  <small>সর্বাধিক দাম</small>
                  <Price value={product.maxPrice} />
                  <small>সবচেয়ে বেশি দামের বাজার</small>
                </div>
                <div className="summary-card low">
                  <small>গড় দাম</small>
                  <Price value={product.avgPrice} />
                  <small>প্রতি {product.unitShort}-এর হিসাবে</small>
                </div>
              </div>

              <h2>বাজারভিত্তিক আজকের দাম</h2>
              <div className="market-table-wrap">
                <table className="market-table">
                  <thead>
                    <tr>
                      <th>বাজার</th>
                      <th>বিভাগ</th>
                      <th className="num">সর্বনিম্ন</th>
                      <th className="num">সর্বাধিক</th>
                      <th className="num">গড়</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedMarkets.map((m, index) => (
                      <tr key={`${m.market}-${index}`}>
                        <td>{m.market}</td>
                        <td>{m.division}</td>
                        <td className="num">{money(m.min)}</td>
                        <td className="num">{money(m.max)}</td>
                        <td className="num"><strong>{money(m.avg)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </AuthGuard>
    </Shell>
  );
}
