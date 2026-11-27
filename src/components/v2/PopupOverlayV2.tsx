"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { X, ArrowUpRight, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { useDaon } from "@/context/DaonContext";

const STORAGE_PREFIX = "daon_popup_hide_";

export default function PopupOverlayV2() {
  const activePopups = useQuery(api.marketing.listActivePopups);
  const { openContract, openCert, openLookup } = useDaon();

  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(0);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const currentTime = Date.now();
    setNow(currentTime);
    setMounted(true);

    // localStorage에서 다시 보지 않기 만료 체크
    const dismissed: string[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(STORAGE_PREFIX)) {
          const val = Number(localStorage.getItem(key) || "0");
          if (val > currentTime) {
            dismissed.push(key.replace(STORAGE_PREFIX, ""));
          } else {
            localStorage.removeItem(key);
          }
        }
      }
    } catch {
      // ignore localStorage errors
    }
    setHiddenIds(dismissed);
  }, []);

  const visiblePopups = useMemo(() => {
    if (!mounted || !activePopups || activePopups.length === 0) return [];
    return activePopups.filter((p) => {
      if (hiddenIds.includes(p._id)) return false;
      if (!p.alwaysShow) {
        if (p.startAt && now < p.startAt) return false;
        if (p.endAt && now > p.endAt) return false;
      }
      return true;
    });
  }, [mounted, activePopups, hiddenIds, now]);

  useEffect(() => {
    if (currentIndex >= visiblePopups.length && visiblePopups.length > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, visiblePopups.length]);

  if (!mounted || visiblePopups.length === 0) {
    return null;
  }

  const currentPopup = visiblePopups[currentIndex] || visiblePopups[0];
  if (!currentPopup) return null;

  const dismissForSession = (id: string) => {
    setHiddenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const dismissWithDuration = (id: string, days: 1 | 7) => {
    const expireAt = Date.now() + days * 24 * 60 * 60 * 1000;
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${id}`, String(expireAt));
    } catch {
      // ignore
    }
    dismissForSession(id);
  };

  const handleActionLink = (e?: React.MouseEvent) => {
    const url = (currentPopup.linkUrl || "").trim();
    if (!url) return;

    if (url === "action:contract") {
      e?.preventDefault();
      dismissForSession(currentPopup._id);
      openContract();
      return;
    }
    if (url === "action:cert") {
      e?.preventDefault();
      dismissForSession(currentPopup._id);
      openCert();
      return;
    }
    if (url === "action:lookup") {
      e?.preventDefault();
      dismissForSession(currentPopup._id);
      openLookup();
      return;
    }
    if (url.startsWith("#")) {
      e?.preventDefault();
      dismissForSession(currentPopup._id);
      const target = document.getElementById(url.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    if (currentPopup.openInNewTab) {
      e?.preventDefault();
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      dismissForSession(currentPopup._id);
    }
  };

  const isTransparent = Boolean(currentPopup.transparentBg);
  const hasTextContent =
    !isTransparent &&
    Boolean(currentPopup.subtitle || currentPopup.bodyText || !currentPopup.displayImageUrl);

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={currentPopup.title}
    >
      <div className="w-full max-w-[360px] sm:max-w-[405px] flex flex-col items-center animate-scale-up">
        {/* 다중 팝업 인디케이터 */}
        {visiblePopups.length > 1 && (
          <div className="w-full flex items-center justify-between mb-2 px-1 text-white/90 text-[11px]">
            <span className="bg-black/50 border border-white/15 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
              안내 {currentIndex + 1} / {visiblePopups.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => (prev - 1 + visiblePopups.length) % visiblePopups.length)
                }
                aria-label="이전 팝업"
                className="p-1 rounded-full bg-black/50 hover:bg-black/75 border border-white/15 transition cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => (prev + 1) % visiblePopups.length)}
                aria-label="다음 팝업"
                className="p-1 rounded-full bg-black/50 hover:bg-black/75 border border-white/15 transition cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 가운데 3:4 비율 팝업 카드 */}
        <div
          className={`relative w-full aspect-[3/4] max-h-[72vh] rounded-2xl overflow-hidden flex flex-col justify-between ${
            isTransparent
              ? "border-0 shadow-none"
              : "shadow-[0_24px_60px_rgba(0,0,0,0.55)] border border-white/20"
          }`}
          style={{
            backgroundColor: isTransparent ? "transparent" : currentPopup.bgColor || "#172c37",
          }}
        >
          {/* 배경 이미지 */}
          {currentPopup.displayImageUrl && (
            <img
              src={currentPopup.displayImageUrl}
              alt={currentPopup.title}
              className={`absolute inset-0 w-full h-full ${
                isTransparent
                  ? "object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
                  : "object-cover"
              }`}
            />
          )}

          {/* 텍스트 가독성 오버레이 (불투명 모드에서만 적용) */}
          {!isTransparent && (hasTextContent || (currentPopup.linkText && currentPopup.linkUrl)) && (
            <div
              className={`absolute inset-0 pointer-events-none ${
                hasTextContent
                  ? "bg-gradient-to-t from-black/90 via-black/45 to-black/30"
                  : "bg-gradient-to-t from-black/75 via-transparent to-transparent"
              }`}
            />
          )}

          {/* 상단 닫기(X) 버튼 */}
          <div className="relative z-10 flex items-start justify-between p-3.5">
            {!isTransparent && currentPopup.subtitle ? (
              <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider bg-[#d9bc86] text-[#172c37] shadow-sm">
                {currentPopup.subtitle}
              </span>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={() => dismissForSession(currentPopup._id)}
              aria-label="팝업 닫기"
              className="p-1.5 rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/20 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 하단 콘텐츠 + 링크 바로가기 버튼 */}
          <div className="relative z-10 p-5 sm:p-6 mt-auto space-y-3 text-white">
            {hasTextContent && (
              <div className="space-y-1.5">
                <h3
                  className="text-xl sm:text-2xl font-semibold leading-snug break-keep drop-shadow-sm"
                  style={{ fontFamily: "'Noto Serif KR', Georgia, serif" }}
                >
                  {currentPopup.title}
                </h3>
                {currentPopup.bodyText && (
                  <p className="text-xs sm:text-[13px] text-[#e7eae6] leading-relaxed whitespace-pre-line break-keep">
                    {currentPopup.bodyText}
                  </p>
                )}
              </div>
            )}

            {currentPopup.linkUrl && (
              <a
                href={currentPopup.linkUrl}
                target={currentPopup.openInNewTab ? "_blank" : undefined}
                rel={currentPopup.openInNewTab ? "noopener noreferrer" : undefined}
                onClick={handleActionLink}
                className="w-full py-3 px-4 rounded-xl bg-[#d9bc86] hover:bg-[#e5cba0] text-[#172c37] font-bold text-xs sm:text-[13px] flex items-center justify-between gap-2 shadow-lg transition cursor-pointer"
              >
                <span>{currentPopup.linkText || "자세히 보기"}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </a>
            )}
          </div>
        </div>

        {/* 하단 다시 안보기(하루 / 일주일) 및 닫기 바 */}
        <div className="w-full mt-2.5 px-3.5 py-2.5 rounded-xl bg-[#172c37]/95 border border-white/15 text-[#e3e6e5] flex items-center justify-between gap-2 text-[11px] shadow-xl">
          <div className="flex items-center gap-2 flex-wrap">
            {(currentPopup.dismissMode === "1day" || currentPopup.dismissMode === "both") && (
              <button
                type="button"
                onClick={() => dismissWithDuration(currentPopup._id, 1)}
                className="inline-flex items-center gap-1 text-[#cbd3cc] hover:text-[#d9bc86] transition cursor-pointer"
              >
                <Clock className="w-3 h-3 shrink-0" />
                <span>
                  {currentPopup.dismissMode === "both" ? "하루 보지 않기" : "오늘 하루 보지 않기"}
                </span>
              </button>
            )}

            {currentPopup.dismissMode === "both" && (
              <span className="text-white/25">|</span>
            )}

            {(currentPopup.dismissMode === "7days" || currentPopup.dismissMode === "both") && (
              <button
                type="button"
                onClick={() => dismissWithDuration(currentPopup._id, 7)}
                className="inline-flex items-center gap-1 text-[#cbd3cc] hover:text-[#d9bc86] transition cursor-pointer"
              >
                <Clock className="w-3 h-3 shrink-0" />
                <span>
                  {currentPopup.dismissMode === "both" ? "일주일 보지 않기" : "일주일 동안 보지 않기"}
                </span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => dismissForSession(currentPopup._id)}
            className="font-bold text-white hover:text-[#d9bc86] transition cursor-pointer shrink-0 pl-2 border-l border-white/15"
          >
            닫기 ✕
          </button>
        </div>
      </div>
    </div>
  );
}
