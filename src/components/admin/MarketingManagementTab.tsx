"use client";

import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  LayoutTemplate,
  Megaphone,
  Sparkles,
  Image as ImageIcon,
  Plus,
  Edit,
  Trash2,
  Check,
  CheckCircle,
  AlertCircle,
  Eye,
  Clock,
  Link2,
  X,
  RotateCcw,
  Upload,
  ArrowUpRight,
} from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

type SubTab = "topBanner" | "hero" | "popups";

const BANNER_COLOR_PRESETS = [
  { name: "다온 네이비", bg: "#0e222c", text: "#f7f5ef", accent: "#d9bc86" },
  { name: "딥 포레스트", bg: "#143026", text: "#f7f5ef", accent: "#e1c897" },
  { name: "골드 브라운", bg: "#947b50", text: "#ffffff", accent: "#172c37" },
  { name: "버건디 와인", bg: "#6b1f2b", text: "#ffffff", accent: "#f3d9a4" },
  { name: "아이보리 라이트", bg: "#eae7dd", text: "#172c37", accent: "#947b50" },
];

const HERO_BG_PRESETS = [
  { label: "숲속 (기본)", url: "/assets/forest.jpg" },
  { label: "정원", url: "/assets/garden.jpg" },
  { label: "라이프 히어로", url: "/assets/lifestyle-hero.jpg" },
  { label: "바다", url: "/assets/sea.jpg" },
  { label: "숙박/스테이", url: "/assets/stay.jpg" },
];

const LINK_QUICK_PRESETS = [
  { label: "프리미엄 249", url: "#premium-249" },
  { label: "추모공원 찾기", url: "#memorial-parks" },
  { label: "497만 환급보증", url: "#refund-guarantee" },
  { label: "다온넷 전용몰", url: "#daon-mall" },
  { label: "가입·상담 모달", url: "action:contract" },
  { label: "보증서 모달", url: "action:cert" },
];

function toDatetimeLocalValue(ts?: number): string {
  if (!ts) return "";
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocalValue(val: string): number | undefined {
  if (!val) return undefined;
  const parsed = new Date(val).getTime();
  return Number.isNaN(parsed) ? undefined : parsed;
}

export default function MarketingManagementTab() {
  const [subTab, setSubTab] = useState<SubTab>("topBanner");
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Convex Queries & Mutations
  const topBannerData = useQuery(api.marketing.getTopBanner);
  const updateTopBanner = useMutation(api.marketing.updateTopBanner);
  const resetTopBanner = useMutation(api.marketing.resetTopBanner);

  const heroData = useQuery(api.marketing.getHeroSettings);
  const updateHeroSettings = useMutation(api.marketing.updateHeroSettings);
  const resetHeroSettings = useMutation(api.marketing.resetHeroSettings);

  const popups = useQuery(api.marketing.listPopups) || [];
  const generateUploadUrl = useMutation(api.marketing.generateUploadUrl);
  const createPopup = useMutation(api.marketing.createPopup);
  const updatePopup = useMutation(api.marketing.updatePopup);
  const togglePopupActive = useMutation(api.marketing.togglePopupActive);
  const deletePopup = useMutation(api.marketing.deletePopup);

  // ==========================================
  // 1. 상단 얇은 가로 배너 폼 상태
  // ==========================================
  const [bannerForm, setBannerForm] = useState({
    isActive: false,
    badgeText: "특별 안내",
    text: "",
    bgColor: "#0e222c",
    textColor: "#f7f5ef",
    accentColor: "#d9bc86",
    linkText: "자세히 보기",
    linkUrl: "#premium-249",
    openInNewTab: false,
    closable: true,
    alwaysShow: true,
    startLocal: "",
    endLocal: "",
  });
  const [isSavingBanner, setIsSavingBanner] = useState(false);

  useEffect(() => {
    if (topBannerData) {
      setBannerForm({
        isActive: Boolean(topBannerData.isActive),
        badgeText: topBannerData.badgeText || "",
        text: topBannerData.text || "",
        bgColor: topBannerData.bgColor || "#0e222c",
        textColor: topBannerData.textColor || "#f7f5ef",
        accentColor: topBannerData.accentColor || "#d9bc86",
        linkText: topBannerData.linkText || "",
        linkUrl: topBannerData.linkUrl || "",
        openInNewTab: Boolean(topBannerData.openInNewTab),
        closable: topBannerData.closable ?? true,
        alwaysShow: !topBannerData.startAt && !topBannerData.endAt,
        startLocal: toDatetimeLocalValue(topBannerData.startAt),
        endLocal: toDatetimeLocalValue(topBannerData.endAt),
      });
    }
  }, [topBannerData]);

  // ==========================================
  // 2. 히어로 섹션 폼 상태
  // ==========================================
  const [heroForm, setHeroForm] = useState({
    bgImageUrl: "/assets/forest.jpg",
    overlayOpacity: 85,
    eyebrowText: "",
    headlineLine1: "",
    headlineHighlight: "",
    description: "",
    cta1Text: "",
    cta1Action: "link",
    cta1Link: "#memorial-parks",
    cta1OpenNewTab: false,
    cta2Text: "",
    cta2Action: "contract",
    cta2Link: "#premium-249",
    cta2OpenNewTab: false,
    cta3Text: "",
    cta3Action: "cert",
    cta3Link: "#refund-guarantee",
    cta3OpenNewTab: false,
    highlights: [
      { label: "", value: "", subtext: "" },
      { label: "", value: "", subtext: "" },
      { label: "", value: "", subtext: "" },
      { label: "", value: "", subtext: "" },
    ],
    verticalCaption: "",
    tagline: "",
  });
  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [heroImagePreview, setHeroImagePreview] = useState<string>("/assets/forest.jpg");
  const [heroClearStorage, setHeroClearStorage] = useState(false);
  const [isSavingHero, setIsSavingHero] = useState(false);

  useEffect(() => {
    if (heroData) {
      setHeroForm({
        bgImageUrl: heroData.bgImageUrl || "/assets/forest.jpg",
        overlayOpacity: heroData.overlayOpacity ?? 85,
        eyebrowText: heroData.eyebrowText || "",
        headlineLine1: heroData.headlineLine1 || "",
        headlineHighlight: heroData.headlineHighlight || "",
        description: heroData.description || "",
        cta1Text: heroData.cta1Text || "",
        cta1Action: heroData.cta1Action || "link",
        cta1Link: heroData.cta1Link || "",
        cta1OpenNewTab: Boolean(heroData.cta1OpenNewTab),
        cta2Text: heroData.cta2Text || "",
        cta2Action: heroData.cta2Action || "contract",
        cta2Link: heroData.cta2Link || "",
        cta2OpenNewTab: Boolean(heroData.cta2OpenNewTab),
        cta3Text: heroData.cta3Text || "",
        cta3Action: heroData.cta3Action || "cert",
        cta3Link: heroData.cta3Link || "",
        cta3OpenNewTab: Boolean(heroData.cta3OpenNewTab),
        highlights:
          heroData.highlights && heroData.highlights.length === 4
            ? heroData.highlights
            : [
                { label: "", value: "", subtext: "" },
                { label: "", value: "", subtext: "" },
                { label: "", value: "", subtext: "" },
                { label: "", value: "", subtext: "" },
              ],
        verticalCaption: heroData.verticalCaption || "",
        tagline: heroData.tagline || "",
      });
      setHeroImagePreview(heroData.resolvedBgImageUrl || heroData.bgImageUrl || "/assets/forest.jpg");
      setHeroFile(null);
      setHeroClearStorage(false);
    }
  }, [heroData]);

  // ==========================================
  // 3. 팝업 등록/수정 모달 상태
  // ==========================================
  const [isPopupModalOpen, setIsPopupModalOpen] = useState(false);
  const [editingPopup, setEditingPopup] = useState<any | null>(null);
  const [popupForm, setPopupForm] = useState({
    title: "",
    subtitle: "",
    bodyText: "",
    imageUrl: "",
    bgColor: "#172c37",
    transparentBg: false,
    linkText: "자세히 보기",
    linkUrl: "#premium-249",
    openInNewTab: false,
    dismissMode: "both" as "1day" | "7days" | "both",
    alwaysShow: false,
    startLocal: "",
    endLocal: "",
    isActive: true,
    order: 1,
  });
  const [popupFile, setPopupFile] = useState<File | null>(null);
  const [popupImagePreview, setPopupImagePreview] = useState<string | null>(null);
  const [popupClearStorage, setPopupClearStorage] = useState(false);
  const [isSavingPopup, setIsSavingPopup] = useState(false);

  const showNotice = (type: "success" | "error", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  // 파일 업로드 헬퍼
  const uploadImageToConvex = async (file: File): Promise<Id<"_storage">> => {
    const uploadUrl = await generateUploadUrl();
    const res = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file,
    });
    if (!res.ok) {
      throw new Error("이미지 업로드에 실패했습니다.");
    }
    const { storageId } = await res.json();
    return storageId as Id<"_storage">;
  };

  // ==========================================
  // 핸들러: 상단 배너
  // ==========================================
  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerForm.text.trim()) {
      showNotice("error", "상단 배너 문구를 입력해주세요.");
      return;
    }
    setIsSavingBanner(true);
    try {
      const startAt = bannerForm.alwaysShow ? undefined : fromDatetimeLocalValue(bannerForm.startLocal);
      const endAt = bannerForm.alwaysShow ? undefined : fromDatetimeLocalValue(bannerForm.endLocal);
      const res = await updateTopBanner({
        isActive: bannerForm.isActive,
        badgeText: bannerForm.badgeText,
        text: bannerForm.text,
        bgColor: bannerForm.bgColor,
        textColor: bannerForm.textColor,
        accentColor: bannerForm.accentColor,
        linkText: bannerForm.linkText,
        linkUrl: bannerForm.linkUrl,
        openInNewTab: bannerForm.openInNewTab,
        closable: bannerForm.closable,
        startAt,
        endAt,
      });
      showNotice("success", res.message);
    } catch (err: any) {
      showNotice("error", err?.message || "상단 배너 저장 중 오류가 발생했습니다.");
    } finally {
      setIsSavingBanner(false);
    }
  };

  const handleResetBanner = async () => {
    if (!confirm("상단 배너 설정을 기본값으로 복원하시겠습니까?")) return;
    setIsSavingBanner(true);
    try {
      const res = await resetTopBanner({});
      showNotice("success", res.message);
    } catch (err: any) {
      showNotice("error", err?.message || "복원 실패");
    } finally {
      setIsSavingBanner(false);
    }
  };

  // ==========================================
  // 핸들러: 히어로 섹션
  // ==========================================
  const handleHeroFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHeroFile(file);
    setHeroClearStorage(false);
    setHeroImagePreview(URL.createObjectURL(file));
  };

  const handleSelectHeroPreset = (url: string) => {
    setHeroFile(null);
    setHeroClearStorage(true);
    setHeroForm((prev) => ({ ...prev, bgImageUrl: url }));
    setHeroImagePreview(url);
  };

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingHero(true);
    try {
      let uploadedStorageId: Id<"_storage"> | undefined = undefined;
      if (heroFile) {
        uploadedStorageId = await uploadImageToConvex(heroFile);
      }

      const res = await updateHeroSettings({
        bgImageStorageId: uploadedStorageId,
        clearStorageImage: heroClearStorage && !uploadedStorageId,
        bgImageUrl: heroForm.bgImageUrl,
        overlayOpacity: Number(heroForm.overlayOpacity),
        eyebrowText: heroForm.eyebrowText,
        headlineLine1: heroForm.headlineLine1,
        headlineHighlight: heroForm.headlineHighlight,
        description: heroForm.description,
        cta1Text: heroForm.cta1Text,
        cta1Action: heroForm.cta1Action,
        cta1Link: heroForm.cta1Link,
        cta1OpenNewTab: heroForm.cta1OpenNewTab,
        cta2Text: heroForm.cta2Text,
        cta2Action: heroForm.cta2Action,
        cta2Link: heroForm.cta2Link,
        cta2OpenNewTab: heroForm.cta2OpenNewTab,
        cta3Text: heroForm.cta3Text,
        cta3Action: heroForm.cta3Action,
        cta3Link: heroForm.cta3Link,
        cta3OpenNewTab: heroForm.cta3OpenNewTab,
        highlights: heroForm.highlights,
        verticalCaption: heroForm.verticalCaption,
        tagline: heroForm.tagline,
      });
      setHeroFile(null);
      setHeroClearStorage(false);
      showNotice("success", res.message);
    } catch (err: any) {
      showNotice("error", err?.message || "히어로 섹션 저장 중 오류가 발생했습니다.");
    } finally {
      setIsSavingHero(false);
    }
  };

  const handleResetHero = async () => {
    if (!confirm("히어로 섹션의 배경 이미지와 텍스트/버튼 설정을 기본값으로 복원하시겠습니까?")) return;
    setIsSavingHero(true);
    try {
      const res = await resetHeroSettings({});
      showNotice("success", res.message);
    } catch (err: any) {
      showNotice("error", err?.message || "복원 실패");
    } finally {
      setIsSavingHero(false);
    }
  };

  // ==========================================
  // 핸들러: 팝업 CRUD
  // ==========================================
  const handleOpenPopupModal = (popup?: any) => {
    if (popup) {
      setEditingPopup(popup);
      setPopupForm({
        title: popup.title || "",
        subtitle: popup.subtitle || "",
        bodyText: popup.bodyText || "",
        imageUrl: popup.imageUrl || "",
        bgColor: popup.bgColor || "#172c37",
        transparentBg: Boolean(popup.transparentBg),
        linkText: popup.linkText || "",
        linkUrl: popup.linkUrl || "",
        openInNewTab: Boolean(popup.openInNewTab),
        dismissMode: popup.dismissMode || "both",
        alwaysShow: Boolean(popup.alwaysShow),
        startLocal: toDatetimeLocalValue(popup.startAt),
        endLocal: toDatetimeLocalValue(popup.endAt),
        isActive: Boolean(popup.isActive),
        order: popup.order ?? 1,
      });
      setPopupImagePreview(popup.displayImageUrl || popup.imageUrl || null);
      setPopupFile(null);
      setPopupClearStorage(false);
    } else {
      const now = Date.now();
      const nextWeek = now + 7 * 24 * 60 * 60 * 1000;
      setEditingPopup(null);
      setPopupForm({
        title: "",
        subtitle: "SPECIAL EVENT",
        bodyText: "",
        imageUrl: "",
        bgColor: "#172c37",
        transparentBg: false,
        linkText: "혜택 자세히 보기",
        linkUrl: "#premium-249",
        openInNewTab: false,
        dismissMode: "both",
        alwaysShow: false,
        startLocal: toDatetimeLocalValue(now),
        endLocal: toDatetimeLocalValue(nextWeek),
        isActive: true,
        order: popups.length + 1,
      });
      setPopupImagePreview(null);
      setPopupFile(null);
      setPopupClearStorage(false);
    }
    setIsPopupModalOpen(true);
  };

  const handlePopupFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPopupFile(file);
    setPopupClearStorage(false);
    setPopupImagePreview(URL.createObjectURL(file));
  };

  const handleSavePopup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!popupForm.title.trim()) {
      alert("팝업 제목을 입력해주세요.");
      return;
    }

    setIsSavingPopup(true);
    try {
      let uploadedStorageId: Id<"_storage"> | undefined = undefined;
      if (popupFile) {
        uploadedStorageId = await uploadImageToConvex(popupFile);
      }

      const startAt = popupForm.alwaysShow ? undefined : fromDatetimeLocalValue(popupForm.startLocal);
      const endAt = popupForm.alwaysShow ? undefined : fromDatetimeLocalValue(popupForm.endLocal);

      if (editingPopup) {
        await updatePopup({
          id: editingPopup._id,
          title: popupForm.title,
          subtitle: popupForm.subtitle,
          bodyText: popupForm.bodyText,
          imageStorageId: uploadedStorageId,
          clearStorageImage: popupClearStorage && !uploadedStorageId,
          imageUrl: popupForm.imageUrl,
          bgColor: popupForm.bgColor,
          transparentBg: popupForm.transparentBg,
          linkText: popupForm.linkText,
          linkUrl: popupForm.linkUrl,
          openInNewTab: popupForm.openInNewTab,
          dismissMode: popupForm.dismissMode,
          alwaysShow: popupForm.alwaysShow,
          startAt,
          endAt,
          isActive: popupForm.isActive,
          order: Number(popupForm.order) || 1,
        });
        showNotice("success", "팝업이 수정되었습니다.");
      } else {
        await createPopup({
          title: popupForm.title,
          subtitle: popupForm.subtitle,
          bodyText: popupForm.bodyText,
          imageStorageId: uploadedStorageId,
          imageUrl: popupForm.imageUrl,
          bgColor: popupForm.bgColor,
          transparentBg: popupForm.transparentBg,
          linkText: popupForm.linkText,
          linkUrl: popupForm.linkUrl,
          openInNewTab: popupForm.openInNewTab,
          dismissMode: popupForm.dismissMode,
          alwaysShow: popupForm.alwaysShow,
          startAt,
          endAt,
          isActive: popupForm.isActive,
          order: Number(popupForm.order) || 1,
        });
        showNotice("success", "새 팝업이 등록되었습니다.");
      }
      setIsPopupModalOpen(false);
    } catch (err: any) {
      alert("저장 중 오류가 발생했습니다: " + (err?.message || ""));
    } finally {
      setIsSavingPopup(false);
    }
  };

  const handleTogglePopup = async (popup: any) => {
    try {
      await togglePopupActive({ id: popup._id, isActive: !popup.isActive });
    } catch {
      alert("상태 변경 실패");
    }
  };

  const handleDeletePopup = async (id: Id<"popups">, title: string) => {
    if (!confirm(`'${title}' 팝업을 삭제하시겠습니까?`)) return;
    try {
      await deletePopup({ id });
      showNotice("success", "팝업이 삭제되었습니다.");
    } catch {
      alert("삭제 실패");
    }
  };

  const getScheduleBadge = (popup: any) => {
    if (!popup.isActive) {
      return { label: "비활성", cls: "bg-gray-100 text-gray-500 border-gray-200" };
    }
    if (popup.alwaysShow) {
      return { label: "상시 노출중", cls: "bg-[#edf6f1] text-[#2d6e49] border-[#c4e4d1]" };
    }
    const now = Date.now();
    if (popup.startAt && now < popup.startAt) {
      return { label: "노출 예정", cls: "bg-[#edf4f8] text-[#1e5875] border-[#c4dce9]" };
    }
    if (popup.endAt && now > popup.endAt) {
      return { label: "기간 종료", cls: "bg-[#fdf2f2] text-[#c81e1e] border-[#f8b4b4]" };
    }
    return { label: "진행중", cls: "bg-[#edf6f1] text-[#2d6e49] border-[#c4e4d1]" };
  };

  const heroOverlayOpacity = Math.min(100, Math.max(0, heroForm.overlayOpacity ?? 85)) / 100;
  const previewStartAlpha = (0.35 + heroOverlayOpacity * 0.6).toFixed(2);
  const previewEndAlpha = (0.15 + heroOverlayOpacity * 0.5).toFixed(2);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 서브 탭 스위처 */}
      <div className="bg-white p-2 rounded-2xl border border-[#e5e4dc] shadow-[0_2px_8px_rgba(23,44,55,0.04)] flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSubTab("topBanner")}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            subTab === "topBanner"
              ? "bg-[#172c37] text-[#d9bc86] shadow-xs"
              : "text-[#525d61] hover:bg-[#f7f5ef]"
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>최상단 얇은 가로 배너</span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              bannerForm.isActive
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-white/10 text-gray-400"
            }`}
          >
            {bannerForm.isActive ? "ON" : "OFF"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab("hero")}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            subTab === "hero"
              ? "bg-[#172c37] text-[#d9bc86] shadow-xs"
              : "text-[#525d61] hover:bg-[#f7f5ef]"
          }`}
        >
          <LayoutTemplate className="w-4 h-4" />
          <span>히어로 섹션 관리</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab("popups")}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            subTab === "popups"
              ? "bg-[#172c37] text-[#d9bc86] shadow-xs"
              : "text-[#525d61] hover:bg-[#f7f5ef]"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>3:4 중앙 팝업 관리</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#947b50]/20 text-[#d9bc86]">
            {popups.length}개
          </span>
        </button>
      </div>

      {/* 알림 메시지 */}
      {notice && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 ${
            notice.type === "success"
              ? "bg-[#edf6f1] border border-[#c4e4d1] text-[#2d6e49]"
              : "bg-[#fdf2f2] border border-[#f8b4b4] text-[#c81e1e]"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span className="font-semibold">{notice.text}</span>
        </div>
      )}

      {/* =========================================
          SUB-TAB 1: 최상단 얇은 가로 배너 관리
      ========================================= */}
      {subTab === "topBanner" && (
        <form onSubmit={handleSaveBanner} className="space-y-5">
          <div className="bg-white p-5 sm:p-7 rounded-3xl border border-[#e5e4dc] shadow-[0_2px_8px_rgba(23,44,55,0.04)] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#eeebe3] pb-4">
              <div>
                <h3 className="text-base font-bold text-[#172c37]">최상단 얇은 가로 배너 설정</h3>
                <p className="text-xs text-[#747b78] mt-0.5">
                  웹사이트 맨 위에 얇은 띠 형태로 노출되는 공지·이벤트 배너의 색상, 문구, 바로가기를 관리합니다.
                </p>
              </div>

              <label className="inline-flex items-center gap-2.5 bg-[#fbfaf6] border border-[#dcd9ce] px-3.5 py-2 rounded-xl cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={bannerForm.isActive}
                  onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#172c37] cursor-pointer"
                />
                <span className="text-xs font-bold text-[#172c37]">
                  상단 배너 노출 {bannerForm.isActive ? "활성화됨" : "꺼짐"}
                </span>
              </label>
            </div>

            {/* 실시간 미리보기 */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#172c37]">
                <Eye className="w-3.5 h-3.5 text-[#947b50]" />
                <span>최상단 배너 실시간 미리보기</span>
              </div>
              <div
                className="w-full py-2.5 px-4 rounded-xl border border-black/10 flex items-center justify-between gap-3 text-xs transition-colors shadow-xs"
                style={{
                  backgroundColor: bannerForm.bgColor,
                  color: bannerForm.textColor,
                }}
              >
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  {bannerForm.badgeText && (
                    <span
                      className="px-2 py-0.5 text-[10px] font-bold rounded-full border shrink-0"
                      style={{
                        color: bannerForm.accentColor,
                        borderColor: `${bannerForm.accentColor}66`,
                        backgroundColor: `${bannerForm.accentColor}1a`,
                      }}
                    >
                      {bannerForm.badgeText}
                    </span>
                  )}
                  <span className="font-medium truncate">
                    {bannerForm.text || "배너 안내 문구를 입력하세요."}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {bannerForm.linkText && (
                    <span
                      className="font-bold underline underline-offset-4 whitespace-nowrap"
                      style={{ color: bannerForm.accentColor }}
                    >
                      {bannerForm.linkText} →
                    </span>
                  )}
                  {bannerForm.closable && <X className="w-3.5 h-3.5 opacity-75" />}
                </div>
              </div>
            </div>

            {/* 색상 프리셋 & 커스텀 피커 */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-[#26373b]">배너 컬러 테마 프리셋</label>
              <div className="flex flex-wrap gap-2">
                {BANNER_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() =>
                      setBannerForm({
                        ...bannerForm,
                        bgColor: preset.bg,
                        textColor: preset.text,
                        accentColor: preset.accent,
                      })
                    }
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#dcd9ce] bg-[#fbfaf6] hover:border-[#947b50] text-xs font-medium text-[#26373b] transition cursor-pointer"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: preset.bg }}
                    />
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">배경 색상</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bannerForm.bgColor}
                      onChange={(e) => setBannerForm({ ...bannerForm, bgColor: e.target.value })}
                      className="w-9 h-9 rounded-lg border border-[#dcd9ce] cursor-pointer bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={bannerForm.bgColor}
                      onChange={(e) => setBannerForm({ ...bannerForm, bgColor: e.target.value })}
                      className="flex-1 px-3 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">텍스트 색상</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bannerForm.textColor}
                      onChange={(e) => setBannerForm({ ...bannerForm, textColor: e.target.value })}
                      className="w-9 h-9 rounded-lg border border-[#dcd9ce] cursor-pointer bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={bannerForm.textColor}
                      onChange={(e) => setBannerForm({ ...bannerForm, textColor: e.target.value })}
                      className="flex-1 px-3 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">강조 / 바로가기 색상</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bannerForm.accentColor}
                      onChange={(e) => setBannerForm({ ...bannerForm, accentColor: e.target.value })}
                      className="w-9 h-9 rounded-lg border border-[#dcd9ce] cursor-pointer bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={bannerForm.accentColor}
                      onChange={(e) => setBannerForm({ ...bannerForm, accentColor: e.target.value })}
                      className="flex-1 px-3 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 문구 및 배지 */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#26373b] mb-1">
                  앞쪽 배지 라벨 (선택)
                </label>
                <input
                  type="text"
                  value={bannerForm.badgeText}
                  onChange={(e) => setBannerForm({ ...bannerForm, badgeText: e.target.value })}
                  placeholder="예: 특별 안내, EVENT"
                  className="w-full px-3.5 py-2.5 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-[#26373b] mb-1">
                  배너 본문 텍스트 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={bannerForm.text}
                  onChange={(e) => setBannerForm({ ...bannerForm, text: e.target.value })}
                  placeholder="예: 다온 프리미엄 249 가입 시 10년 공증 497만원 환급보증서 즉시 발급"
                  required
                  className="w-full px-3.5 py-2.5 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                />
              </div>
            </div>

            {/* 바로가기 설정 */}
            <div className="p-4 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-bold text-[#172c37] flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-[#947b50]" />
                  <span>바로가기 링크 설정</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {LINK_QUICK_PRESETS.map((p) => (
                    <button
                      key={p.url}
                      type="button"
                      onClick={() => setBannerForm({ ...bannerForm, linkUrl: p.url })}
                      className="px-2 py-1 rounded-lg bg-white border border-[#dcd9ce] hover:border-[#947b50] text-[10px] font-semibold text-[#26373b] cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                    바로가기 버튼 문구
                  </label>
                  <input
                    type="text"
                    value={bannerForm.linkText}
                    onChange={(e) => setBannerForm({ ...bannerForm, linkText: e.target.value })}
                    placeholder="예: 자세히 보기 (비우면 버튼 미노출)"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                    이동 URL 또는 섹션 앵커
                  </label>
                  <input
                    type="text"
                    value={bannerForm.linkUrl}
                    onChange={(e) => setBannerForm({ ...bannerForm, linkUrl: e.target.value })}
                    placeholder="예: #premium-249, https://..., action:contract"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-1.5 text-xs text-[#26373b] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bannerForm.openInNewTab}
                    onChange={(e) => setBannerForm({ ...bannerForm, openInNewTab: e.target.checked })}
                    className="accent-[#172c37]"
                  />
                  <span>새 창에서 열기</span>
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs text-[#26373b] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bannerForm.closable}
                    onChange={(e) => setBannerForm({ ...bannerForm, closable: e.target.checked })}
                    className="accent-[#172c37]"
                  />
                  <span>우측 닫기(✕) 버튼 표시</span>
                </label>
              </div>
            </div>

            {/* 노출 기간 설정 */}
            <div className="p-4 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#172c37] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#947b50]" />
                  <span>배너 노출 기간 설정</span>
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172c37] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bannerForm.alwaysShow}
                    onChange={(e) => setBannerForm({ ...bannerForm, alwaysShow: e.target.checked })}
                    className="accent-[#172c37]"
                  />
                  <span>기간 제한 없이 상시 노출</span>
                </label>
              </div>

              {!bannerForm.alwaysShow && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#525d61] mb-1">시작 일시</label>
                    <input
                      type="datetime-local"
                      value={bannerForm.startLocal}
                      onChange={(e) => setBannerForm({ ...bannerForm, startLocal: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#525d61] mb-1">종료 일시</label>
                    <input
                      type="datetime-local"
                      value={bannerForm.endLocal}
                      onChange={(e) => setBannerForm({ ...bannerForm, endLocal: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 저장 버튼 */}
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleResetBanner}
                disabled={isSavingBanner}
                className="px-4 py-2.5 rounded-xl border border-[#dcd9ce] hover:bg-[#f4efe4] text-xs font-bold text-[#26373b] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>기본값 복원</span>
              </button>
              <button
                type="submit"
                disabled={isSavingBanner}
                className="px-6 py-2.5 bg-[#172c37] hover:bg-[#26373b] text-[#d9bc86] font-bold text-xs rounded-xl transition shadow-md disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{isSavingBanner ? "저장 중..." : "상단 배너 저장하기"}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* =========================================
          SUB-TAB 2: 히어로 섹션 관리
      ========================================= */}
      {subTab === "hero" && (
        <form onSubmit={handleSaveHero} className="space-y-5">
          <div className="bg-white p-5 sm:p-7 rounded-3xl border border-[#e5e4dc] shadow-[0_2px_8px_rgba(23,44,55,0.04)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#eeebe3] pb-4">
              <div>
                <h3 className="text-base font-bold text-[#172c37]">히어로 섹션 통합 관리</h3>
                <p className="text-xs text-[#747b78] mt-0.5">
                  메인 페이지 첫 화면의 배경 이미지, 헤드라인 및 설명 문구, 바로가기 버튼, 4대 핵심 요약 카드를 수정합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetHero}
                disabled={isSavingHero}
                className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-[#dcd9ce] hover:bg-[#f4efe4] text-xs font-bold text-[#26373b] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#947b50]" />
                <span>히어로 기본값 복원</span>
              </button>
            </div>

            {/* 히어로 실시간 축소 미리보기 */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#172c37]">
                <Eye className="w-3.5 h-3.5 text-[#947b50]" />
                <span>히어로 섹션 실시간 미리보기</span>
              </div>
              <div
                className="rounded-2xl p-5 sm:p-7 text-white overflow-hidden relative border border-[#223947]"
                style={{
                  backgroundImage: `linear-gradient(90deg, rgba(10, 29, 27, ${previewStartAlpha}), rgba(14, 32, 27, ${previewEndAlpha}) 75%), url('${heroImagePreview || "/assets/forest.jpg"}')`,
                  backgroundPosition: "center 55%",
                  backgroundSize: "cover",
                }}
              >
                <div className="max-w-2xl space-y-2.5">
                  <div className="text-[9px] tracking-[2px] text-[#e1c897] font-semibold uppercase">
                    {heroForm.eyebrowText}
                  </div>
                  <div
                    className="text-xl sm:text-2xl leading-snug"
                    style={{ fontFamily: "'Noto Serif KR', Georgia, serif" }}
                  >
                    {heroForm.headlineLine1.split("\n").map((line, i) => (
                      <React.Fragment key={i}>
                        {line}
                        <br />
                      </React.Fragment>
                    ))}
                    <span className="text-[#e1c897]">{heroForm.headlineHighlight}</span>
                  </div>
                  <p className="text-[11px] text-[#dde1d9] leading-relaxed line-clamp-3">
                    {heroForm.description}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {heroForm.cta1Text && (
                      <span className="bg-[#d9bc86] text-[#172c37] px-3 py-1.5 text-[11px] font-bold">
                        {heroForm.cta1Text} ↗
                      </span>
                    )}
                    {heroForm.cta2Text && (
                      <span className="border border-[#a2aaa2] text-white px-3 py-1.5 text-[11px] font-bold">
                        {heroForm.cta2Text} →
                      </span>
                    )}
                    {heroForm.cta3Text && (
                      <span className="border border-[#e1c897]/50 text-[#e1c897] px-3 py-1.5 text-[11px] font-medium">
                        {heroForm.cta3Text}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 1) 배경 이미지 설정 */}
            <div className="p-4 sm:p-5 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-4">
              <div className="text-xs font-bold text-[#172c37] flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#947b50]" />
                <span>1. 히어로 배경 이미지 & 어두움 조절</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {HERO_BG_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => handleSelectHeroPreset(preset.url)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      heroImagePreview === preset.url
                        ? "bg-[#172c37] text-[#d9bc86] border-[#172c37]"
                        : "bg-white text-[#26373b] border-[#dcd9ce] hover:border-[#947b50]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                    새 배경 이미지 파일 업로드 (권장: 가로 1920px 이상)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleHeroFileChange}
                    className="text-xs text-[#747b78] file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#172c37] file:text-[#d9bc86] hover:file:bg-[#26373b] cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                    또는 이미지 경로 / URL 직접 입력
                  </label>
                  <input
                    type="text"
                    value={heroForm.bgImageUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHeroForm({ ...heroForm, bgImageUrl: val });
                      if (!heroFile) {
                        setHeroClearStorage(true);
                        setHeroImagePreview(val);
                      }
                    }}
                    placeholder="/assets/forest.jpg 또는 https://..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold text-[#525d61] mb-1">
                  <span>배경 음영(오버레이) 강도</span>
                  <span className="text-[#172c37]">{heroForm.overlayOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={heroForm.overlayOpacity}
                  onChange={(e) =>
                    setHeroForm({ ...heroForm, overlayOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-[#172c37] cursor-pointer"
                />
              </div>
            </div>

            {/* 2) 텍스트 영역 수정 */}
            <div className="p-4 sm:p-5 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-4">
              <div className="text-xs font-bold text-[#172c37]">2. 히어로 텍스트 영역 수정</div>

              <div>
                <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                  상단 영문·서브 라벨 (Eyebrow)
                </label>
                <input
                  type="text"
                  value={heroForm.eyebrowText}
                  onChange={(e) => setHeroForm({ ...heroForm, eyebrowText: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                    메인 헤드라인 (흰색 영역 · 줄바꿈 가능)
                  </label>
                  <textarea
                    rows={3}
                    value={heroForm.headlineLine1}
                    onChange={(e) => setHeroForm({ ...heroForm, headlineLine1: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                    메인 헤드라인 마지막 강조 줄 (골드 색상)
                  </label>
                  <input
                    type="text"
                    value={heroForm.headlineHighlight}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, headlineHighlight: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                  히어로 본문 설명 문구
                </label>
                <textarea
                  rows={3}
                  value={heroForm.description}
                  onChange={(e) => setHeroForm({ ...heroForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                    우측 세로 캡션
                  </label>
                  <input
                    type="text"
                    value={heroForm.verticalCaption}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, verticalCaption: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#525d61] mb-1">
                    하단 영문 태그라인
                  </label>
                  <input
                    type="text"
                    value={heroForm.tagline}
                    onChange={(e) => setHeroForm({ ...heroForm, tagline: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                  />
                </div>
              </div>
            </div>

            {/* 3) 바로가기 버튼 3개 수정 */}
            <div className="p-4 sm:p-5 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-4">
              <div className="text-xs font-bold text-[#172c37]">
                3. 히어로 바로가기 버튼 수정 (문구 비울 시 해당 버튼 숨김)
              </div>

              {[1, 2, 3].map((num) => {
                const textKey = `cta${num}Text` as keyof typeof heroForm;
                const actionKey = `cta${num}Action` as keyof typeof heroForm;
                const linkKey = `cta${num}Link` as keyof typeof heroForm;
                const newTabKey = `cta${num}OpenNewTab` as keyof typeof heroForm;

                return (
                  <div
                    key={num}
                    className="p-3.5 bg-white border border-[#e5e4dc] rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                  >
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold text-[#525d61] mb-1">
                        버튼 {num} 문구
                      </label>
                      <input
                        type="text"
                        value={String(heroForm[textKey] || "")}
                        onChange={(e) => setHeroForm({ ...heroForm, [textKey]: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold text-[#525d61] mb-1">
                        클릭 동작
                      </label>
                      <select
                        value={String(heroForm[actionKey] || "link")}
                        onChange={(e) => setHeroForm({ ...heroForm, [actionKey]: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-lg"
                      >
                        <option value="link">URL / 섹션 이동</option>
                        <option value="contract">가입·상담 모달 열기</option>
                        <option value="cert">모바일 보증서 모달 열기</option>
                        <option value="lookup">내 신청조회 모달 열기</option>
                      </select>
                    </div>
                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-bold text-[#525d61] mb-1">
                        이동 URL / 앵커 (URL 이동 시)
                      </label>
                      <input
                        type="text"
                        value={String(heroForm[linkKey] || "")}
                        onChange={(e) => setHeroForm({ ...heroForm, [linkKey]: e.target.value })}
                        disabled={heroForm[actionKey] !== "link"}
                        placeholder="#memorial-parks 또는 https://..."
                        className="w-full px-2.5 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-lg disabled:opacity-50"
                      />
                    </div>
                    <div className="sm:col-span-2 pb-1.5">
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[#26373b] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(heroForm[newTabKey])}
                          onChange={(e) =>
                            setHeroForm({ ...heroForm, [newTabKey]: e.target.checked })
                          }
                          disabled={heroForm[actionKey] !== "link"}
                          className="accent-[#172c37]"
                        />
                        <span>새창</span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 4) 하단 4대 요약 배지 */}
            <div className="p-4 sm:p-5 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-3">
              <div className="text-xs font-bold text-[#172c37]">4. 핵심 4대 보장 요약 라인 수정</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {heroForm.highlights.map((h, idx) => (
                  <div key={idx} className="p-3 bg-white border border-[#e5e4dc] rounded-xl space-y-2">
                    <div className="text-[10px] font-bold text-[#947b50]">카드 #{idx + 1}</div>
                    <input
                      type="text"
                      value={h.label}
                      onChange={(e) => {
                        const next = [...heroForm.highlights];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setHeroForm({ ...heroForm, highlights: next });
                      }}
                      placeholder="상단 라벨"
                      className="w-full px-2.5 py-1.5 text-[11px] bg-[#fbfaf6] border border-[#dcd9ce] rounded-lg"
                    />
                    <input
                      type="text"
                      value={h.value}
                      onChange={(e) => {
                        const next = [...heroForm.highlights];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setHeroForm({ ...heroForm, highlights: next });
                      }}
                      placeholder="강조 수치/문구"
                      className="w-full px-2.5 py-1.5 text-xs font-bold bg-[#fbfaf6] border border-[#dcd9ce] rounded-lg"
                    />
                    <input
                      type="text"
                      value={h.subtext}
                      onChange={(e) => {
                        const next = [...heroForm.highlights];
                        next[idx] = { ...next[idx], subtext: e.target.value };
                        setHeroForm({ ...heroForm, highlights: next });
                      }}
                      placeholder="보조 설명"
                      className="w-full px-2.5 py-1.5 text-[11px] bg-[#fbfaf6] border border-[#dcd9ce] rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSavingHero}
                className="px-7 py-3 bg-[#172c37] hover:bg-[#26373b] text-[#d9bc86] font-bold text-xs rounded-xl transition shadow-md disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{isSavingHero ? "저장 중..." : "히어로 섹션 변경사항 저장"}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* =========================================
          SUB-TAB 3: 3:4 중앙 팝업 관리
      ========================================= */}
      {subTab === "popups" && (
        <div className="space-y-4 sm:space-y-5">
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#e5e4dc] shadow-[0_2px_8px_rgba(23,44,55,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#172c37]">
                메인 화면 3:4 중앙 팝업 관리
              </h3>
              <p className="text-[11px] sm:text-xs text-[#747b78] mt-1">
                전체 화면 음영 배경 가운데에 3:4 비율로 노출되는 팝업을 등록합니다. 링크 바로가기, 다시 안보기(하루/일주일), 노출 기간을 설정할 수 있습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenPopupModal()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#947b50] hover:bg-[#836c44] text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>새 팝업 등록</span>
            </button>
          </div>

          {/* 팝업 목록 카드 그리드 */}
          {popups.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-[#e5e4dc] text-center space-y-3">
              <p className="text-xs text-[#747b78]">등록된 팝업이 아직 없습니다.</p>
              <button
                type="button"
                onClick={() => handleOpenPopupModal()}
                className="px-4 py-2 bg-[#172c37] text-[#d9bc86] rounded-xl text-xs font-bold cursor-pointer"
              >
                첫 번째 3:4 팝업 만들기 +
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {popups.map((popup: any) => {
                const statusBadge = getScheduleBadge(popup);
                return (
                  <div
                    key={popup._id}
                    className="bg-white rounded-2xl border border-[#e5e4dc] shadow-[0_2px_8px_rgba(23,44,55,0.04)] overflow-hidden flex flex-col"
                  >
                    <div className="p-4 flex gap-4">
                      {/* 3:4 썸네일 */}
                      <div
                        className="w-24 aspect-[3/4] rounded-xl overflow-hidden shrink-0 border border-[#e5e4dc] relative flex items-center justify-center text-white"
                        style={{
                          backgroundColor: popup.transparentBg
                            ? "#e5e7eb"
                            : popup.bgColor || "#172c37",
                          backgroundImage: popup.transparentBg
                            ? "linear-gradient(45deg, #f3f4f6 25%, transparent 25%), linear-gradient(-45deg, #f3f4f6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f3f4f6 75%), linear-gradient(-45deg, transparent 75%, #f3f4f6 75%)"
                            : undefined,
                          backgroundSize: popup.transparentBg ? "12px 12px" : undefined,
                          backgroundPosition: popup.transparentBg
                            ? "0 0, 0 6px, 6px -6px, -6px 0px"
                            : undefined,
                        }}
                      >
                        {popup.displayImageUrl ? (
                          <img
                            src={popup.displayImageUrl}
                            alt={popup.title}
                            className={`w-full h-full ${
                              popup.transparentBg ? "object-contain" : "object-cover"
                            }`}
                          />
                        ) : (
                          <div className="p-2 text-center text-[10px] leading-snug opacity-85">
                            {popup.title}
                          </div>
                        )}
                      </div>

                      {/* 정보 */}
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 flex-wrap">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadge.cls}`}
                            >
                              {statusBadge.label}
                            </span>
                            {popup.transparentBg && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                투명 배경
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-[#747b78] font-mono">
                            순서 #{popup.order ?? 1}
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-[#172c37] truncate">{popup.title}</h4>

                        <div className="text-[11px] text-[#525d61] space-y-1">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#947b50] shrink-0" />
                            <span className="truncate">
                              {popup.alwaysShow
                                ? "상시 노출"
                                : `${popup.startAt ? new Date(popup.startAt).toLocaleDateString("ko-KR") : "즉시"} ~ ${popup.endAt ? new Date(popup.endAt).toLocaleDateString("ko-KR") : "무기한"}`}
                            </span>
                          </div>
                          <div>
                            다시 안보기:{" "}
                            <strong className="text-[#172c37]">
                              {popup.dismissMode === "1day"
                                ? "하루(1일)"
                                : popup.dismissMode === "7days"
                                ? "일주일(7일)"
                                : "하루 / 일주일 선택"}
                            </strong>
                          </div>
                          {popup.linkUrl && (
                            <div className="truncate text-[#947b50] font-semibold">
                              링크: {popup.linkText || "바로가기"} ({popup.linkUrl})
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-2.5 bg-[#fbfaf6] border-t border-[#eeebe3] flex items-center justify-between mt-auto">
                      <button
                        type="button"
                        onClick={() => handleTogglePopup(popup)}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                          popup.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200"
                        }`}
                      >
                        {popup.isActive ? "노출 켜짐" : "노출 꺼짐"}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenPopupModal(popup)}
                          className="p-1.5 text-[#525d61] hover:text-[#172c37] hover:bg-[#eae7dd] rounded-lg transition cursor-pointer"
                          title="수정"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePopup(popup._id, popup.title)}
                          className="p-1.5 text-[#9aa09d] hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================
          팝업 등록 / 수정 모달 (실시간 3:4 미리보기 포함)
      ========================================= */}
      {isPopupModalOpen && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-4xl w-full p-4 sm:p-7 shadow-2xl border border-[#e5e4dc] max-h-[92vh] overflow-y-auto animate-scale-up">
            <div className="flex justify-between items-center pb-3 border-b border-[#eeebe3] mb-5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#172c37]">
                  {editingPopup ? "3:4 중앙 팝업 수정" : "새 3:4 중앙 팝업 등록"}
                </h3>
                <p className="text-[11px] sm:text-xs text-[#747b78] mt-0.5">
                  전체 음영 배경 중앙에 3:4 비율로 노출되는 팝업 내용과 다시 안보기·기간을 설정합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPopupModalOpen(false)}
                className="text-[#747b78] hover:text-[#172c37] p-1.5 rounded-full hover:bg-[#f4efe4] transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePopup} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* 좌측: 설정 폼 */}
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#26373b] mb-1">
                      팝업 제목 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={popupForm.title}
                      onChange={(e) => setPopupForm({ ...popupForm, title: e.target.value })}
                      placeholder="예: 다온 프리미엄 249 특별 프로모션"
                      required
                      className="w-full px-3 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl focus:outline-none focus:border-[#947b50]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#26373b] mb-1">노출 순서</label>
                    <input
                      type="number"
                      min={1}
                      value={popupForm.order}
                      onChange={(e) =>
                        setPopupForm({ ...popupForm, order: Number(e.target.value) || 1 })
                      }
                      className="w-full px-3 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl"
                    />
                  </div>
                </div>

                <div className="p-3.5 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-2">
                  <label className="block text-xs font-bold text-[#26373b]">
                    팝업 배경 스타일 (텍스트 vs 이미지만 노출)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPopupForm({ ...popupForm, transparentBg: false })}
                      className={`py-2.5 px-3 rounded-xl border text-left transition cursor-pointer ${
                        !popupForm.transparentBg
                          ? "bg-[#172c37] text-[#d9bc86] border-[#172c37]"
                          : "bg-white text-[#26373b] border-[#dcd9ce] hover:border-[#947b50]"
                      }`}
                    >
                      <div className="text-xs font-bold">불투명 (배경색 + 텍스트)</div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          !popupForm.transparentBg ? "text-[#cbd3cc]" : "text-[#747b78]"
                        }`}
                      >
                        제목·본문 등 텍스트가 있을 때
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPopupForm({ ...popupForm, transparentBg: true })}
                      className={`py-2.5 px-3 rounded-xl border text-left transition cursor-pointer ${
                        popupForm.transparentBg
                          ? "bg-[#172c37] text-[#d9bc86] border-[#172c37]"
                          : "bg-white text-[#26373b] border-[#dcd9ce] hover:border-[#947b50]"
                      }`}
                    >
                      <div className="text-xs font-bold">투명 (배경·음영 없음)</div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          popupForm.transparentBg ? "text-[#cbd3cc]" : "text-[#747b78]"
                        }`}
                      >
                        이미지만 깔끔하게 띄울 때
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#26373b] mb-1">
                      상단 배지 라벨 (선택)
                    </label>
                    <input
                      type="text"
                      value={popupForm.subtitle}
                      onChange={(e) => setPopupForm({ ...popupForm, subtitle: e.target.value })}
                      disabled={popupForm.transparentBg}
                      placeholder={
                        popupForm.transparentBg
                          ? "투명 모드에서는 미노출"
                          : "예: SPECIAL EVENT (이미지 전용 시 비움)"
                      }
                      className="w-full px-3 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#26373b] mb-1">
                      카드 배경색 {popupForm.transparentBg ? "(투명 모드)" : "(불투명 시)"}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={popupForm.bgColor}
                        onChange={(e) => setPopupForm({ ...popupForm, bgColor: e.target.value })}
                        disabled={popupForm.transparentBg}
                        className="w-9 h-9 rounded-lg border border-[#dcd9ce] cursor-pointer p-0.5 disabled:opacity-40"
                      />
                      <input
                        type="text"
                        value={popupForm.transparentBg ? "transparent" : popupForm.bgColor}
                        onChange={(e) => setPopupForm({ ...popupForm, bgColor: e.target.value })}
                        disabled={popupForm.transparentBg}
                        className="flex-1 px-3 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl font-mono disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#26373b] mb-1">
                    본문 안내 문구 (선택 — 투명/이미지 전용 사용 시 비워두세요)
                  </label>
                  <textarea
                    rows={3}
                    value={popupForm.bodyText}
                    onChange={(e) => setPopupForm({ ...popupForm, bodyText: e.target.value })}
                    disabled={popupForm.transparentBg}
                    placeholder={
                      popupForm.transparentBg
                        ? "투명 모드에서는 텍스트 오버레이 없이 이미지만 노출됩니다."
                        : "이미지에 이미 텍스트가 있다면 비워두면 깔끔한 3:4 포스터로 노출됩니다."
                    }
                    className="w-full px-3 py-2 text-xs bg-[#fbfaf6] border border-[#dcd9ce] rounded-xl disabled:opacity-50"
                  />
                </div>

                {/* 3:4 이미지 업로드 */}
                <div className="p-3.5 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#26373b] flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5 text-[#947b50]" />
                      <span>팝업 이미지 (3:4 비율 권장)</span>
                    </label>
                    {popupImagePreview && (
                      <button
                        type="button"
                        onClick={() => {
                          setPopupFile(null);
                          setPopupImagePreview(null);
                          setPopupClearStorage(true);
                          setPopupForm({ ...popupForm, imageUrl: "" });
                        }}
                        className="text-[11px] text-red-600 hover:underline cursor-pointer"
                      >
                        이미지 제거
                      </button>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePopupFileChange}
                    className="text-xs text-[#747b78] file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#172c37] file:text-[#d9bc86] hover:file:bg-[#26373b] cursor-pointer"
                  />
                  <input
                    type="text"
                    value={popupForm.imageUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPopupForm({ ...popupForm, imageUrl: val });
                      if (!popupFile) {
                        setPopupClearStorage(true);
                        setPopupImagePreview(val || null);
                      }
                    }}
                    placeholder="또는 이미지 URL 직접 입력 (https://... 또는 /assets/...)"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl"
                  />
                </div>

                {/* 링크 바로가기 버튼 */}
                <div className="p-3.5 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-1.5">
                    <span className="text-xs font-bold text-[#26373b]">링크 바로가기 버튼 설정</span>
                    <div className="flex flex-wrap gap-1">
                      {LINK_QUICK_PRESETS.slice(0, 5).map((p) => (
                        <button
                          key={p.url}
                          type="button"
                          onClick={() => setPopupForm({ ...popupForm, linkUrl: p.url })}
                          className="px-2 py-0.5 rounded bg-white border border-[#dcd9ce] text-[10px] hover:border-[#947b50] cursor-pointer"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={popupForm.linkText}
                      onChange={(e) => setPopupForm({ ...popupForm, linkText: e.target.value })}
                      placeholder="버튼 문구 (예: 자세히 보기)"
                      className="px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl"
                    />
                    <input
                      type="text"
                      value={popupForm.linkUrl}
                      onChange={(e) => setPopupForm({ ...popupForm, linkUrl: e.target.value })}
                      placeholder="링크 URL (비우면 버튼 미노출)"
                      className="px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#26373b] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={popupForm.openInNewTab}
                      onChange={(e) => setPopupForm({ ...popupForm, openInNewTab: e.target.checked })}
                      className="accent-[#172c37]"
                    />
                    <span>새 창으로 열기</span>
                  </label>
                </div>

                {/* 다시 안보기 선택 */}
                <div className="p-3.5 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-2">
                  <label className="block text-xs font-bold text-[#26373b]">
                    다시 안보기 옵션 (하루 / 일주일)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: "1day", label: "하루 (1일)" },
                      { value: "7days", label: "일주일 (7일)" },
                      { value: "both", label: "하루·일주일 모두" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setPopupForm({
                            ...popupForm,
                            dismissMode: opt.value as "1day" | "7days" | "both",
                          })
                        }
                        className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          popupForm.dismissMode === opt.value
                            ? "bg-[#172c37] text-[#d9bc86] border-[#172c37]"
                            : "bg-white text-[#26373b] border-[#dcd9ce] hover:border-[#947b50]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 기간 설정 & 활성화 */}
                <div className="p-3.5 bg-[#fbfaf6] border border-[#e5e4dc] rounded-2xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#26373b]">노출 기간 설정</span>
                    <div className="flex items-center gap-4">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={popupForm.alwaysShow}
                          onChange={(e) =>
                            setPopupForm({ ...popupForm, alwaysShow: e.target.checked })
                          }
                          className="accent-[#172c37]"
                        />
                        <span>상시 노출</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172c37] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={popupForm.isActive}
                          onChange={(e) =>
                            setPopupForm({ ...popupForm, isActive: e.target.checked })
                          }
                          className="accent-[#172c37]"
                        />
                        <span>팝업 활성화</span>
                      </label>
                    </div>
                  </div>

                  {!popupForm.alwaysShow && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-[#525d61] mb-1">
                          노출 시작 일시
                        </label>
                        <input
                          type="datetime-local"
                          value={popupForm.startLocal}
                          onChange={(e) =>
                            setPopupForm({ ...popupForm, startLocal: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#525d61] mb-1">
                          노출 종료 일시
                        </label>
                        <input
                          type="datetime-local"
                          value={popupForm.endLocal}
                          onChange={(e) => setPopupForm({ ...popupForm, endLocal: e.target.value })}
                          className="w-full px-3 py-2 text-xs bg-white border border-[#dcd9ce] rounded-xl"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 우측: 실시간 3:4 팝업 미리보기 (음영 배경 + 가운데 3:4) */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="text-xs font-bold text-[#172c37] mb-2 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#947b50]" />
                  <span>화면 음영 + 가운데 3:4 팝업 미리보기</span>
                </div>
                <div className="flex-1 bg-black/75 rounded-2xl p-5 flex flex-col items-center justify-center min-h-[420px]">
                  <div className="w-full max-w-[260px] flex flex-col items-center">
                    <div
                      className={`relative w-full aspect-[3/4] rounded-2xl overflow-hidden flex flex-col justify-between ${
                        popupForm.transparentBg
                          ? "border-0 shadow-none"
                          : "shadow-2xl border border-white/20"
                      }`}
                      style={{
                        backgroundColor: popupForm.transparentBg
                          ? "transparent"
                          : popupForm.bgColor || "#172c37",
                      }}
                    >
                      {popupImagePreview && (
                        <img
                          src={popupImagePreview}
                          alt="미리보기"
                          className={`absolute inset-0 w-full h-full ${
                            popupForm.transparentBg
                              ? "object-contain drop-shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
                              : "object-cover"
                          }`}
                        />
                      )}
                      {!popupForm.transparentBg &&
                        (popupForm.subtitle ||
                          popupForm.bodyText ||
                          !popupImagePreview ||
                          popupForm.linkUrl) && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20 pointer-events-none" />
                        )}

                      <div className="relative z-10 flex justify-between items-start p-3">
                        {!popupForm.transparentBg && popupForm.subtitle ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#d9bc86] text-[#172c37]">
                            {popupForm.subtitle}
                          </span>
                        ) : (
                          <span />
                        )}
                        <span className="p-1 rounded-full bg-black/50 text-white">
                          <X className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <div className="relative z-10 p-4 mt-auto space-y-2.5 text-white">
                        {!popupForm.transparentBg &&
                          (popupForm.subtitle || popupForm.bodyText || !popupImagePreview) && (
                            <div className="space-y-1">
                              <div
                                className="text-base font-semibold leading-snug"
                                style={{ fontFamily: "'Noto Serif KR', Georgia, serif" }}
                              >
                                {popupForm.title || "팝업 제목"}
                              </div>
                              {popupForm.bodyText && (
                                <div className="text-[11px] text-[#e7eae6] line-clamp-3 whitespace-pre-line">
                                  {popupForm.bodyText}
                                </div>
                              )}
                            </div>
                          )}
                        {popupForm.linkUrl && (
                          <div className="w-full py-2 px-3 rounded-lg bg-[#d9bc86] text-[#172c37] font-bold text-[11px] flex items-center justify-between">
                            <span>{popupForm.linkText || "자세히 보기"}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="w-full mt-2 px-3 py-2 rounded-xl bg-[#172c37] border border-white/15 text-[#e3e6e5] flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-1.5">
                        {(popupForm.dismissMode === "1day" || popupForm.dismissMode === "both") && (
                          <span>
                            {popupForm.dismissMode === "both" ? "하루 보지 않기" : "오늘 하루 보지 않기"}
                          </span>
                        )}
                        {popupForm.dismissMode === "both" && <span className="text-white/30">|</span>}
                        {(popupForm.dismissMode === "7days" || popupForm.dismissMode === "both") && (
                          <span>
                            {popupForm.dismissMode === "both" ? "일주일 보지 않기" : "일주일 동안 보지 않기"}
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-white">닫기 ✕</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-12 pt-3 border-t border-[#eeebe3] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPopupModalOpen(false)}
                  className="px-4 py-2.5 border border-[#dcd9ce] rounded-xl text-xs font-semibold text-[#26373b] hover:bg-[#f4efe4] cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSavingPopup}
                  className="px-6 py-2.5 bg-[#172c37] hover:bg-[#26373b] text-[#d9bc86] font-bold text-xs rounded-xl transition shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {isSavingPopup ? "저장 중..." : editingPopup ? "팝업 수정 완료" : "팝업 등록하기"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
