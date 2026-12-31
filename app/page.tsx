"use client";

import { toBangla } from "./data";
import FruitBasket from "./fruit-basket";
import { BanglaDate, ProductGrid, Shell, SkeletonGrid, useProducts } from "./ui";

export default function Home() {
  const { items, loading } = useProducts();

  const rising = items.filter((item) => item.change > 0).sort((a, b) => b.change - a.change);
  const falling = items.filter((item) => item.change < 0).sort((a, b) => a.change - b.change);

  return (
    <Shell>
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="home-hero-eyebrow"><BanglaDate /></p>
          <h1>আজকের বাজারের দাম এক নজরে</h1>
          <p className="home-hero-text">
            চাল, ডাল, তেল, সবজি, মাছ, মাংস, ডিম ও মসলার দাম — বাজারভিত্তিক বিস্তারিত, গড়, সর্বনিম্ন-সর্বাধিক এবং দামের পরিবর্তন এক জায়গায়।
          </p>
          <a href="#সব-পণ্য" className="btn btn-primary" id="cta-explore-products">
            সব পণ্য দেখুন
          </a>
        </div>
        <FruitBasket />
      </section>

      <section className="market-section">
        <h2 className="section-title rise"><span aria-hidden="true">▲</span> আজ দাম বেড়েছে</h2>
        {loading ? <SkeletonGrid count={6} /> : <ProductGrid items={rising.slice(0, 6)} />}
      </section>

      <section className="market-section">
        <h2 className="section-title fall"><span aria-hidden="true">▼</span> আজ দাম কমেছে</h2>
        {loading ? <SkeletonGrid count={6} /> : <ProductGrid items={falling.slice(0, 6)} />}
      </section>

      <section className="market-section" id="সব-পণ্য">
        <h2 className="section-title">সব পণ্য</h2>
        <p className="section-subtitle">
          {loading ? "পণ্য লোড হচ্ছে..." : `মোট ${toBangla(items.length)}টি পণ্য দেখানো হচ্ছে`}
        </p>
        {loading ? <SkeletonGrid count={12} /> : <ProductGrid items={items} />}
      </section>
    </Shell>
  );
}
