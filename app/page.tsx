"use client";

import Image from "next/image";
import { toBangla } from "./data";
import { BanglaDate, ProductGrid, Shell, SkeletonGrid, useProducts } from "./ui";

export default function Home() {
  const { items, loading } = useProducts();

  const rising = items.filter((item) => item.change > 0).sort((a, b) => b.change - a.change);
  const falling = items.filter((item) => item.change < 0).sort((a, b) => a.change - b.change);
  const steady = items.length - rising.length - falling.length;

  return (
    <Shell>
      <section className="home-hero">
        <div className="home-hero-media">
          <Image
            src="/hero-banner.jpg"
            alt="ঝুড়িভর্তি শাকসবজি, টমেটো, চাল, মাছ ও মসলা"
            fill
            preload
            sizes="(max-width: 900px) 100vw, 60vw"
          />
        </div>
        <div className="home-hero-inner">
          <div className="home-hero-copy">
            <p className="home-hero-eyebrow"><BanglaDate /></p>
            <h1>আজকের বাজারের দাম এক নজরে</h1>
            <p className="home-hero-text">
              চাল, ডাল, তেল, সবজি, মাছ, মাংস, ডিম ও মসলার দাম। কোন বাজারে কত, গতকালের তুলনায় কমল না বাড়ল, সব এক জায়গায়।
            </p>
            <a href="#সব-পণ্য" className="btn btn-primary home-hero-cta" id="cta-explore-products">
              সব পণ্য দেখুন
            </a>
          </div>
        </div>
      </section>

      <div className="home-body">
        <section className="market-pulse" aria-label="আজকের বাজারের অবস্থা">
          {loading ? (
            <div className="skeleton market-pulse-loading" />
          ) : (
            <>
              <ul>
                <li className="up"><strong>{toBangla(rising.length)}টি</strong> পণ্যের দাম বেড়েছে</li>
                <li className="flat"><strong>{toBangla(steady)}টি</strong> অপরিবর্তিত</li>
                <li className="down"><strong>{toBangla(falling.length)}টি</strong> পণ্যের দাম কমেছে</li>
              </ul>
              <div className="market-pulse-bar" aria-hidden="true">
                <span className="up" style={{ flexGrow: rising.length }} />
                <span className="flat" style={{ flexGrow: steady }} />
                <span className="down" style={{ flexGrow: falling.length }} />
              </div>
            </>
          )}
        </section>

        <div className="trend-pair">
          <section className="market-section trend-panel rise">
            <h2 className="section-title">আজ দাম বেড়েছে <span aria-hidden="true">▲</span></h2>
            {loading ? <SkeletonGrid count={6} /> : <ProductGrid items={rising.slice(0, 6)} />}
          </section>

          <section className="market-section trend-panel fall">
            <h2 className="section-title">আজ দাম কমেছে <span aria-hidden="true">▼</span></h2>
            {loading ? <SkeletonGrid count={6} /> : <ProductGrid items={falling.slice(0, 6)} />}
          </section>
        </div>

        <section className="market-section all-section" id="সব-পণ্য">
          <h2 className="section-title">সব পণ্য</h2>
          <p className="section-subtitle">
            দেশের প্রধান বাজারগুলো থেকে সংগৃহীত {toBangla(items.length)}টি নিত্যপ্রয়োজনীয় পণ্যের আজকের দাম। বিস্তারিত দেখতে কার্ডে ক্লিক করুন।
          </p>
          {loading ? <SkeletonGrid count={12} /> : <ProductGrid items={items} />}
        </section>
      </div>
    </Shell>
  );
}
