"use client";

import React, { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useDaon } from "@/context/DaonContext";

interface HeroSectionV2Props {
  onSearch: (region: string, type: string, keyword: string) => void;
}

const FALLBACK_HERO = {
  resolvedBgImageUrl: "/assets/forest.jpg",
  overlayOpacity: 85,
  eyebrowText: "A PLACE FOR EVERLASTING MEMORIES · 전국 56개 추모공원 특별지원",
  headlineLine1: "소중한 기억이\n평온히 머무는 곳,",
  headlineHighlight: "전국 어디든 다온넷과 함께.",
  description:
    "직영 안성 유토피아 추모관부터 전국 56개 주요 추모공원 봉안당(1단 기준) 특별지원은 물론, 10년 공증 497만 원 환급보증서와 249만 쇼핑포인트, 해피클래스 2박 3일 숙박권까지 하나로 담았습니다.",
  cta1Text: "추모공원 찾기",
  cta1Action: "link",
  cta1Link: "#memorial-parks",
  cta1OpenNewTab: false,
  cta2Text: "맞춤 상담·가입",
  cta2Action: "contract",
  cta2Link: "#premium-249",
  cta2OpenNewTab: false,
  cta3Text: "497만 모바일 보증서 보기 ↗",
  cta3Action: "cert",
  cta3Link: "#refund-guarantee",
  cta3OpenNewTab: false,
  highlights: [
    { label: "01 · 추모공원 지원", value: "봉안당 1단 기준", subtext: "전국 10~70% 할인" },
    { label: "02 · 10년 공증 환급", value: "4,970,000원", subtext: "2년 후 양도 가능" },
    { label: "03 · 후불장례 보증", value: "1,980,000원", subtext: "24시 의전 (1544-8826)" },
    { label: "04 · 포인트+지원금", value: "249만P + 50만원", subtext: "삼칠그라·2박3일 숙박" },
  ],
  verticalCaption: "마음을 담은 준비, 오래도록 이어지는 안심",
  tagline: "MEMORIAL PARK · 4,970,000 GUARANTEE · LIFE CARE · MEMBERSHIP",
};

export default function HeroSectionV2({ onSearch }: HeroSectionV2Props) {
  const { openContract, openCert, openLookup } = useDaon();
  const heroQuery = useQuery(api.marketing.getHeroSettings);
  const hero = heroQuery ?? FALLBACK_HERO;

  const [selectedRegion, setSelectedRegion] = useState("ALL");
  const [selectedType, setSelectedType] = useState("ALL");
  const [keyword, setKeyword] = useState("");

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(selectedRegion, selectedType, keyword);
    const target = document.getElementById("memorial-parks");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleCtaClick = (
    e: React.MouseEvent,
    action: string,
    link: string,
    openNewTab?: boolean
  ) => {
    if (action === "contract") {
      e.preventDefault();
      openContract();
      return;
    }
    if (action === "cert") {
      e.preventDefault();
      openCert();
      return;
    }
    if (action === "lookup") {
      e.preventDefault();
      openLookup();
      return;
    }
    if (link.startsWith("#")) {
      e.preventDefault();
      const target = document.getElementById(link.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    if (openNewTab) {
      e.preventDefault();
      window.open(link, "_blank", "noopener,noreferrer");
    }
  };

  const opacityRatio = Math.min(100, Math.max(0, hero.overlayOpacity ?? 85)) / 100;
  const startAlpha = (0.35 + opacityRatio * 0.6).toFixed(2);
  const endAlpha = (0.15 + opacityRatio * 0.5).toFixed(2);
  const bgUrl = hero.resolvedBgImageUrl || "/assets/forest.jpg";

  const headlineLines = (hero.headlineLine1 || "").split("\n");
  const highlights =
    hero.highlights && hero.highlights.length > 0 ? hero.highlights : FALLBACK_HERO.highlights;

  return (
    <>
      {/* 1. 에디토리얼 히어로 배너 */}
      <section
        id="home"
        className="relative text-white px-4 sm:px-[7%] lg:px-[8%] pt-6 sm:pt-14 lg:pt-20 pb-5 sm:pb-10 flex flex-col justify-between overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(10, 29, 27, ${startAlpha}), rgba(14, 32, 27, ${endAlpha}) 75%), url('${bgUrl}')`,
          backgroundPosition: "center 55%",
          backgroundSize: "cover",
        }}
      >
        <div className="max-w-[1200px] w-full mx-auto relative z-10">
          <div className="max-w-[760px]">
            {hero.eyebrowText && (
              <div className="text-[9px] sm:text-[10px] tracking-[1.5px] sm:tracking-[2.7px] text-[#e1c897] font-semibold mb-2 sm:mb-[17px] uppercase break-keep">
                {hero.eyebrowText}
              </div>
            )}

            <h1
              className="text-[22px] sm:text-[40px] lg:text-[50px] leading-[1.3] sm:leading-[1.4] tracking-[-0.8px] sm:tracking-[-1.8px] font-normal text-white m-0 mb-3 sm:mb-[22px]"
              style={{ fontFamily: "'Noto Serif KR', Georgia, serif" }}
            >
              {headlineLines.map((line, idx) => (
                <React.Fragment key={idx}>
                  {line}
                  <br />
                </React.Fragment>
              ))}
              {hero.headlineHighlight && (
                <span className="text-[#e1c897]">{hero.headlineHighlight}</span>
              )}
            </h1>

            {hero.description && (
              <p className="text-[#dde1d9] text-[11.5px] sm:text-[14.5px] leading-[1.7] sm:leading-[1.85] max-w-[630px] m-0 break-keep whitespace-pre-line">
                {hero.description}
              </p>
            )}

            {/* 액션 버튼 */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-[14px] mt-4 sm:mt-7">
              {hero.cta1Text && (
                <a
                  href={hero.cta1Link || "#memorial-parks"}
                  target={hero.cta1Action === "link" && hero.cta1OpenNewTab ? "_blank" : undefined}
                  rel={
                    hero.cta1Action === "link" && hero.cta1OpenNewTab
                      ? "noopener noreferrer"
                      : undefined
                  }
                  onClick={(e) =>
                    handleCtaClick(e, hero.cta1Action, hero.cta1Link, hero.cta1OpenNewTab)
                  }
                  className="bg-[#d9bc86] text-[#172c37] hover:bg-[#e5cba0] px-3 sm:px-[24px] py-2.5 sm:py-[14px] text-[11.5px] sm:text-[13px] font-bold inline-flex items-center justify-between gap-1.5 sm:gap-[24px] transition text-center cursor-pointer"
                >
                  <span>{hero.cta1Text}</span>
                  <span>↗</span>
                </a>
              )}

              {hero.cta2Text && (
                <a
                  href={hero.cta2Link || "#premium-249"}
                  target={hero.cta2Action === "link" && hero.cta2OpenNewTab ? "_blank" : undefined}
                  rel={
                    hero.cta2Action === "link" && hero.cta2OpenNewTab
                      ? "noopener noreferrer"
                      : undefined
                  }
                  onClick={(e) =>
                    handleCtaClick(e, hero.cta2Action, hero.cta2Link, hero.cta2OpenNewTab)
                  }
                  className="text-white border border-[#a2aaa2] hover:border-[#d9bc86] hover:text-[#d9bc86] px-3 sm:px-[24px] py-2.5 sm:py-[14px] text-[11.5px] sm:text-[13px] font-bold inline-flex items-center justify-between gap-1.5 sm:gap-[24px] transition cursor-pointer text-center"
                >
                  <span>{hero.cta2Text}</span>
                  <span>→</span>
                </a>
              )}

              {hero.cta3Text && (
                <a
                  href={hero.cta3Link || "#refund-guarantee"}
                  target={hero.cta3Action === "link" && hero.cta3OpenNewTab ? "_blank" : undefined}
                  rel={
                    hero.cta3Action === "link" && hero.cta3OpenNewTab
                      ? "noopener noreferrer"
                      : undefined
                  }
                  onClick={(e) =>
                    handleCtaClick(e, hero.cta3Action, hero.cta3Link, hero.cta3OpenNewTab)
                  }
                  className="col-span-2 sm:col-span-1 justify-center text-[#e1c897] border border-[#e1c897]/50 hover:border-[#e1c897] px-3 sm:px-[20px] py-2.5 sm:py-[14px] text-[11.5px] sm:text-[12px] font-medium inline-flex items-center gap-2 transition cursor-pointer"
                >
                  <span>{hero.cta3Text}</span>
                </a>
              )}
            </div>

            {/* 핵심 4대 보장 요약 라인 (에디토리얼 스타일) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-5 mt-4 sm:mt-8 pt-3 sm:pt-5 border-t border-white/20 max-w-[740px]">
              {highlights.map((item, idx) => (
                <div key={idx} className="p-2 sm:p-0 rounded-lg bg-black/20 sm:bg-transparent">
                  <div className="text-[9px] sm:text-[10px] tracking-[0.5px] sm:tracking-[1.5px] text-[#e1c897] uppercase">
                    {item.label}
                  </div>
                  <div
                    className={`text-[13.5px] sm:text-[18px] mt-0.5 sm:mt-1 break-keep ${
                      idx === 1 ? "text-[#d9bc86] font-medium" : "text-white font-normal"
                    }`}
                    style={{
                      fontFamily:
                        idx === 0 ? "'Noto Serif KR', Georgia, serif" : "Georgia, 'Noto Serif KR', serif",
                    }}
                  >
                    {item.value}
                  </div>
                  <div className="text-[9.5px] sm:text-[11px] text-[#c6cfc7] mt-0.5 break-keep">
                    {item.subtext}
                  </div>
                </div>
              ))}
            </div>

            {hero.tagline && (
              <div className="hidden sm:block text-[9px] tracking-[2px] text-[#c6cfc7] mt-6">
                {hero.tagline}
              </div>
            )}
          </div>
        </div>

        {/* 우측 세로 캡션 */}
        {hero.verticalCaption && (
          <div
            className="hidden md:block absolute right-[40px] top-[180px] text-[11px] tracking-[4px] text-[#ddd] select-none"
            style={{ writingMode: "vertical-rl" }}
          >
            {hero.verticalCaption}
          </div>
        )}

        {/* 하단 캡션 바 */}
        <div className="max-w-[1200px] w-full mx-auto mt-4 sm:mt-8 flex justify-between text-[9px] tracking-[1.5px] sm:tracking-[2px] text-[#cbd3cc] relative z-10">
          <span>01 — MEMORIAL CARE &amp; GUARANTEE</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </section>

      {/* 2. 하단 직결형 빠른 장지 검색 바 (.search-wrap 디자인 반영) */}
      <div className="relative z-10 max-w-[1200px] mx-auto -mt-[1px] px-4 sm:px-[7%] lg:px-[40px] py-4 sm:py-6 lg:py-7 bg-[#eae7dd] border-b border-[#dedfd7] flex flex-col lg:flex-row lg:items-center gap-3.5 sm:gap-5 lg:gap-[42px]">
        <div className="shrink-0">
          <small className="block text-[#8c744d] text-[9px] tracking-[1.6px] uppercase font-semibold">
            FIND YOUR PLACE · 전국 55개소 원스톱
          </small>
          <strong
            className="block text-[18px] lg:text-[20px] font-medium text-[#26373b] mt-1"
            style={{ fontFamily: "'Noto Serif KR', Georgia, serif" }}
          >
            어느 지역을 찾으시나요?
          </strong>
          <span className="block text-[11px] text-[#747b78] mt-0.5">
            사전 로얄석 선점 및 직계가족 자유 양도 가능
          </span>
        </div>

        <form
          onSubmit={handleQuickSearch}
          className="flex-1 grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-[18px] items-end"
        >
          <label className="block text-[10px] text-[#7b8079] tracking-[0.5px]">
            희망 권역 선택
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="block w-full mt-1 border-0 border-b border-[#c7c9bf] bg-transparent py-1.5 sm:py-[7px] px-[2px] text-[13px] sm:text-[14px] text-[#26373b] focus:outline-none focus:border-[#172c37]"
            >
              <option value="ALL">전국 전체 (55개 추모시설)</option>
              <option value="CAPITAL">수도권 (유토피아 직영 외 24곳)</option>
              <option value="CHUNG_GANG">충청·강원권 (15곳)</option>
              <option value="YEONGNAM">경상·영남권 (11곳)</option>
              <option value="HONAM_JEJU">전라·호남·제주권 (6곳)</option>
            </select>
          </label>

          <label className="block text-[10px] text-[#7b8079] tracking-[0.5px]">
            시설 구분
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="block w-full mt-1 border-0 border-b border-[#c7c9bf] bg-transparent py-1.5 sm:py-[7px] px-[2px] text-[13px] sm:text-[14px] text-[#26373b] focus:outline-none focus:border-[#172c37]"
            >
              <option value="ALL">모든 시설 유형</option>
              <option value="직영">다온넷 직영 (안성 유토피아)</option>
              <option value="재단">재단법인 추모공원</option>
              <option value="사설">프리미엄 사설 봉안당·수목장</option>
              <option value="공설">전국 시·군 공설 추모시설</option>
            </select>
          </label>

          <label className="block text-[10px] text-[#7b8079] tracking-[0.5px]">
            시설명 또는 지역명
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="예: 유토피아, 용인, 부산, 천안..."
              className="block w-full mt-1 border-0 border-b border-[#c7c9bf] bg-transparent py-1.5 sm:py-[7px] px-[2px] text-[13px] sm:text-[14px] text-[#26373b] placeholder:text-[#9a9f98] focus:outline-none focus:border-[#172c37]"
            />
          </label>

          <button
            type="submit"
            className="w-full bg-[#172c37] hover:bg-[#26373b] text-white px-4 py-2.5 sm:py-[14px] text-[12.5px] sm:text-[13px] font-semibold inline-flex items-center justify-between gap-3 transition cursor-pointer"
          >
            <span>시설 찾기</span>
            <span>⌕</span>
          </button>
        </form>
      </div>
    </>
  );
}
