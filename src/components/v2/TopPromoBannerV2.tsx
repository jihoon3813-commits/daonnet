"use client";

import React, { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { X, ArrowRight } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { useDaon } from "@/context/DaonContext";

export default function TopPromoBannerV2() {
  const banner = useQuery(api.marketing.getTopBanner);
  const { openContract, openCert, openLookup } = useDaon();
  const [dismissed, setDismissed] = useState(false);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
  }, []);

  if (!banner || !banner.isActive || dismissed || now === null) {
    return null;
  }

  if (banner.startAt && now < banner.startAt) {
    return null;
  }
  if (banner.endAt && now > banner.endAt) {
    return null;
  }

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const url = (banner.linkUrl || "").trim();
    if (!url) {
      e.preventDefault();
      return;
    }

    if (url === "action:contract") {
      e.preventDefault();
      openContract();
      return;
    }
    if (url === "action:cert") {
      e.preventDefault();
      openCert();
      return;
    }
    if (url === "action:lookup") {
      e.preventDefault();
      openLookup();
      return;
    }
    if (url.startsWith("#")) {
      e.preventDefault();
      const target = document.getElementById(url.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <div
      className="w-full py-2 px-3 sm:px-5 text-[11px] sm:text-[12px] border-b border-black/15 relative z-40 transition-colors"
      style={{
        backgroundColor: banner.bgColor || "#0e222c",
        color: banner.textColor || "#f7f5ef",
      }}
    >
      <div className="max-w-[1400px] mx-auto flex items-center justify-center sm:justify-between gap-2.5 pr-6 sm:pr-0">
        <div className="flex items-center justify-center sm:justify-start gap-2 min-w-0 flex-wrap text-center sm:text-left">
          {banner.badgeText && (
            <span
              className="px-2 py-0.5 text-[10px] font-bold tracking-wide rounded-full shrink-0 border"
              style={{
                color: banner.accentColor || "#d9bc86",
                borderColor: `${banner.accentColor || "#d9bc86"}66`,
                backgroundColor: `${banner.accentColor || "#d9bc86"}1a`,
              }}
            >
              {banner.badgeText}
            </span>
          )}
          <span className="font-medium leading-snug break-keep">{banner.text}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {banner.linkText && banner.linkUrl && (
            <a
              href={banner.linkUrl}
              target={banner.openInNewTab ? "_blank" : undefined}
              rel={banner.openInNewTab ? "noopener noreferrer" : undefined}
              onClick={handleLinkClick}
              className="inline-flex items-center gap-1 font-bold underline underline-offset-4 hover:opacity-80 transition whitespace-nowrap"
              style={{ color: banner.accentColor || "#d9bc86" }}
            >
              <span>{banner.linkText}</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </a>
          )}

          {banner.closable !== false && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="상단 배너 닫기"
              className="absolute right-2.5 sm:static p-1 rounded hover:bg-white/10 transition cursor-pointer opacity-75 hover:opacity-100"
              style={{ color: banner.textColor || "#f7f5ef" }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
