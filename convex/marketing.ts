import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const DEFAULT_TOP_BANNER = {
  isActive: false,
  badgeText: "특별 안내",
  text: "다온 프리미엄 249 가입 시 10년 공증 497만원 환급보증서 및 249만 쇼핑포인트 즉시 지원",
  bgColor: "#0e222c",
  textColor: "#f7f5ef",
  accentColor: "#d9bc86",
  linkText: "자세히 보기 →",
  linkUrl: "#premium-249",
  openInNewTab: false,
  closable: true,
  startAt: undefined as number | undefined,
  endAt: undefined as number | undefined,
};

export const DEFAULT_HERO_SETTINGS = {
  bgImageUrl: "/assets/forest.jpg",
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
    {
      label: "01 · 추모공원 지원",
      value: "봉안당 1단 기준",
      subtext: "전국 10~70% 할인",
    },
    {
      label: "02 · 10년 공증 환급",
      value: "4,970,000원",
      subtext: "2년 후 양도 가능",
    },
    {
      label: "03 · 후불장례 보증",
      value: "1,980,000원",
      subtext: "24시 의전 (1544-8826)",
    },
    {
      label: "04 · 포인트+지원금",
      value: "249만P + 50만원",
      subtext: "삼칠그라·2박3일 숙박",
    },
  ],
  verticalCaption: "마음을 담은 준비, 오래도록 이어지는 안심",
  tagline: "MEMORIAL PARK · 4,970,000 GUARANTEE · LIFE CARE · MEMBERSHIP",
};

// 마케팅 이미지 업로드용 Signed URL 생성
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// ==========================================
// 1. 최상단 얇은 가로 배너 관리
// ==========================================
export const getTopBanner = query({
  args: {},
  handler: async (ctx) => {
    const saved = await ctx.db.query("topBannerSettings").first();
    if (!saved) {
      return {
        ...DEFAULT_TOP_BANNER,
        isCustomized: false,
      };
    }
    return {
      ...DEFAULT_TOP_BANNER,
      ...saved,
      isCustomized: true,
    };
  },
});

export const updateTopBanner = mutation({
  args: {
    isActive: v.boolean(),
    badgeText: v.optional(v.string()),
    text: v.string(),
    bgColor: v.string(),
    textColor: v.string(),
    accentColor: v.string(),
    linkText: v.optional(v.string()),
    linkUrl: v.optional(v.string()),
    openInNewTab: v.optional(v.boolean()),
    closable: v.optional(v.boolean()),
    startAt: v.optional(v.number()),
    endAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("topBannerSettings").first();
    const payload = {
      isActive: args.isActive,
      badgeText: args.badgeText?.trim() || undefined,
      text: args.text.trim(),
      bgColor: args.bgColor.trim() || DEFAULT_TOP_BANNER.bgColor,
      textColor: args.textColor.trim() || DEFAULT_TOP_BANNER.textColor,
      accentColor: args.accentColor.trim() || DEFAULT_TOP_BANNER.accentColor,
      linkText: args.linkText?.trim() || undefined,
      linkUrl: args.linkUrl?.trim() || undefined,
      openInNewTab: Boolean(args.openInNewTab),
      closable: args.closable ?? true,
      startAt: args.startAt,
      endAt: args.endAt,
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
    } else {
      await ctx.db.insert("topBannerSettings", payload);
    }

    return { success: true, message: "상단 배너 설정이 저장되었습니다." };
  },
});

export const resetTopBanner = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("topBannerSettings").first();
    const payload = {
      ...DEFAULT_TOP_BANNER,
      updatedAt: Date.now(),
    };
    if (existing) {
      await ctx.db.replace(existing._id, payload);
    } else {
      await ctx.db.insert("topBannerSettings", payload);
    }
    return { success: true, message: "상단 배너 설정이 기본값으로 복원되었습니다." };
  },
});

// ==========================================
// 2. 히어로 섹션 설정 관리
// ==========================================
export const getHeroSettings = query({
  args: {},
  handler: async (ctx) => {
    const saved = await ctx.db.query("heroSettings").first();
    if (!saved) {
      return {
        ...DEFAULT_HERO_SETTINGS,
        resolvedBgImageUrl: DEFAULT_HERO_SETTINGS.bgImageUrl,
        isCustomized: false,
      };
    }

    let resolvedBgImageUrl = saved.bgImageUrl || DEFAULT_HERO_SETTINGS.bgImageUrl;
    if (saved.bgImageStorageId) {
      const storageUrl = await ctx.storage.getUrl(saved.bgImageStorageId);
      if (storageUrl) {
        resolvedBgImageUrl = storageUrl;
      }
    }

    return {
      ...DEFAULT_HERO_SETTINGS,
      ...saved,
      resolvedBgImageUrl,
      isCustomized: true,
    };
  },
});

export const updateHeroSettings = mutation({
  args: {
    bgImageStorageId: v.optional(v.id("_storage")),
    clearStorageImage: v.optional(v.boolean()),
    bgImageUrl: v.optional(v.string()),
    overlayOpacity: v.optional(v.number()),
    eyebrowText: v.string(),
    headlineLine1: v.string(),
    headlineHighlight: v.string(),
    description: v.string(),
    cta1Text: v.string(),
    cta1Action: v.string(),
    cta1Link: v.string(),
    cta1OpenNewTab: v.optional(v.boolean()),
    cta2Text: v.string(),
    cta2Action: v.string(),
    cta2Link: v.string(),
    cta2OpenNewTab: v.optional(v.boolean()),
    cta3Text: v.string(),
    cta3Action: v.string(),
    cta3Link: v.string(),
    cta3OpenNewTab: v.optional(v.boolean()),
    highlights: v.array(
      v.object({
        label: v.string(),
        value: v.string(),
        subtext: v.string(),
      })
    ),
    verticalCaption: v.string(),
    tagline: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("heroSettings").first();
    const { clearStorageImage, ...rest } = args;

    let finalStorageId = existing?.bgImageStorageId;
    if (args.bgImageStorageId) {
      if (existing?.bgImageStorageId && existing.bgImageStorageId !== args.bgImageStorageId) {
        try {
          await ctx.storage.delete(existing.bgImageStorageId);
        } catch {
          // ignore cleanup failure
        }
      }
      finalStorageId = args.bgImageStorageId;
    } else if (clearStorageImage) {
      if (existing?.bgImageStorageId) {
        try {
          await ctx.storage.delete(existing.bgImageStorageId);
        } catch {
          // ignore cleanup failure
        }
      }
      finalStorageId = undefined;
    }

    const payload = {
      ...rest,
      bgImageStorageId: finalStorageId,
      bgImageUrl: args.bgImageUrl?.trim() || DEFAULT_HERO_SETTINGS.bgImageUrl,
      overlayOpacity: args.overlayOpacity ?? 85,
      eyebrowText: args.eyebrowText.trim(),
      headlineLine1: args.headlineLine1,
      headlineHighlight: args.headlineHighlight,
      description: args.description.trim(),
      cta1Text: args.cta1Text.trim(),
      cta1Action: args.cta1Action,
      cta1Link: args.cta1Link.trim(),
      cta1OpenNewTab: Boolean(args.cta1OpenNewTab),
      cta2Text: args.cta2Text.trim(),
      cta2Action: args.cta2Action,
      cta2Link: args.cta2Link.trim(),
      cta2OpenNewTab: Boolean(args.cta2OpenNewTab),
      cta3Text: args.cta3Text.trim(),
      cta3Action: args.cta3Action,
      cta3Link: args.cta3Link.trim(),
      cta3OpenNewTab: Boolean(args.cta3OpenNewTab),
      verticalCaption: args.verticalCaption.trim(),
      tagline: args.tagline.trim(),
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
    } else {
      await ctx.db.insert("heroSettings", payload);
    }

    return { success: true, message: "히어로 섹션 설정이 저장되었습니다." };
  },
});

export const resetHeroSettings = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("heroSettings").first();
    if (existing?.bgImageStorageId) {
      try {
        await ctx.storage.delete(existing.bgImageStorageId);
      } catch {
        // ignore
      }
    }
    const payload = {
      ...DEFAULT_HERO_SETTINGS,
      updatedAt: Date.now(),
    };
    if (existing) {
      await ctx.db.replace(existing._id, payload);
    } else {
      await ctx.db.insert("heroSettings", payload);
    }
    return { success: true, message: "히어로 섹션이 기본값으로 복원되었습니다." };
  },
});

// ==========================================
// 3. 팝업 관리 (3:4 비율 중앙 오버레이 팝업)
// ==========================================
export const listPopups = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db
      .query("popups")
      .withIndex("by_createdAt")
      .order("desc")
      .take(50);

    const resolved = await Promise.all(
      items.map(async (p) => {
        let displayImageUrl = p.imageUrl || null;
        if (p.imageStorageId) {
          const storageUrl = await ctx.storage.getUrl(p.imageStorageId);
          if (storageUrl) {
            displayImageUrl = storageUrl;
          }
        }
        return {
          ...p,
          displayImageUrl,
        };
      })
    );

    return resolved.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  },
});

export const listActivePopups = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db
      .query("popups")
      .withIndex("by_isActive", (q) => q.eq("isActive", true))
      .take(20);

    const resolved = await Promise.all(
      items.map(async (p) => {
        let displayImageUrl = p.imageUrl || null;
        if (p.imageStorageId) {
          const storageUrl = await ctx.storage.getUrl(p.imageStorageId);
          if (storageUrl) {
            displayImageUrl = storageUrl;
          }
        }
        return {
          ...p,
          displayImageUrl,
        };
      })
    );

    return resolved.sort((a, b) => {
      const orderDiff = (a.order ?? 999) - (b.order ?? 999);
      if (orderDiff !== 0) return orderDiff;
      return b.createdAt - a.createdAt;
    });
  },
});

export const createPopup = mutation({
  args: {
    title: v.string(),
    subtitle: v.optional(v.string()),
    bodyText: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    bgColor: v.optional(v.string()),
    transparentBg: v.optional(v.boolean()),
    linkText: v.optional(v.string()),
    linkUrl: v.optional(v.string()),
    openInNewTab: v.optional(v.boolean()),
    dismissMode: v.union(v.literal("1day"), v.literal("7days"), v.literal("both")),
    alwaysShow: v.optional(v.boolean()),
    startAt: v.optional(v.number()),
    endAt: v.optional(v.number()),
    isActive: v.boolean(),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const id = await ctx.db.insert("popups", {
      title: args.title.trim(),
      subtitle: args.subtitle?.trim() || undefined,
      bodyText: args.bodyText?.trim() || undefined,
      imageStorageId: args.imageStorageId,
      imageUrl: args.imageUrl?.trim() || undefined,
      bgColor: args.bgColor?.trim() || "#172c37",
      transparentBg: Boolean(args.transparentBg),
      linkText: args.linkText?.trim() || undefined,
      linkUrl: args.linkUrl?.trim() || undefined,
      openInNewTab: Boolean(args.openInNewTab),
      dismissMode: args.dismissMode,
      alwaysShow: args.alwaysShow ?? false,
      startAt: args.startAt,
      endAt: args.endAt,
      isActive: args.isActive,
      order: args.order ?? 1,
      createdAt: now,
      updatedAt: now,
    });
    return { success: true, id };
  },
});

export const updatePopup = mutation({
  args: {
    id: v.id("popups"),
    title: v.string(),
    subtitle: v.optional(v.string()),
    bodyText: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    clearStorageImage: v.optional(v.boolean()),
    imageUrl: v.optional(v.string()),
    bgColor: v.optional(v.string()),
    transparentBg: v.optional(v.boolean()),
    linkText: v.optional(v.string()),
    linkUrl: v.optional(v.string()),
    openInNewTab: v.optional(v.boolean()),
    dismissMode: v.union(v.literal("1day"), v.literal("7days"), v.literal("both")),
    alwaysShow: v.optional(v.boolean()),
    startAt: v.optional(v.number()),
    endAt: v.optional(v.number()),
    isActive: v.boolean(),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("팝업을 찾을 수 없습니다.");
    }

    let finalStorageId = existing.imageStorageId;
    if (args.imageStorageId) {
      if (existing.imageStorageId && existing.imageStorageId !== args.imageStorageId) {
        try {
          await ctx.storage.delete(existing.imageStorageId);
        } catch {
          // ignore
        }
      }
      finalStorageId = args.imageStorageId;
    } else if (args.clearStorageImage) {
      if (existing.imageStorageId) {
        try {
          await ctx.storage.delete(existing.imageStorageId);
        } catch {
          // ignore
        }
      }
      finalStorageId = undefined;
    }

    await ctx.db.patch(args.id, {
      title: args.title.trim(),
      subtitle: args.subtitle?.trim() || undefined,
      bodyText: args.bodyText?.trim() || undefined,
      imageStorageId: finalStorageId,
      imageUrl: args.imageUrl?.trim() || undefined,
      bgColor: args.bgColor?.trim() || "#172c37",
      transparentBg: Boolean(args.transparentBg),
      linkText: args.linkText?.trim() || undefined,
      linkUrl: args.linkUrl?.trim() || undefined,
      openInNewTab: Boolean(args.openInNewTab),
      dismissMode: args.dismissMode,
      alwaysShow: args.alwaysShow ?? false,
      startAt: args.startAt,
      endAt: args.endAt,
      isActive: args.isActive,
      order: args.order ?? 1,
      updatedAt: Date.now(),
    });
    return { success: true };
  },
});

export const togglePopupActive = mutation({
  args: {
    id: v.id("popups"),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      isActive: args.isActive,
      updatedAt: Date.now(),
    });
    return { success: true };
  },
});

export const deletePopup = mutation({
  args: {
    id: v.id("popups"),
  },
  handler: async (ctx, args) => {
    const popup = await ctx.db.get(args.id);
    if (popup?.imageStorageId) {
      try {
        await ctx.storage.delete(popup.imageStorageId);
      } catch {
        // ignore
      }
    }
    await ctx.db.delete(args.id);
    return { success: true };
  },
});
