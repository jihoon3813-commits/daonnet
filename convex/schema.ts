import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // 관리자 계정 설정 테이블
  adminSettings: defineTable({
    username: v.string(),
    password: v.string(),
    updatedAt: v.number(),
  }).index("by_username", ["username"]),

  // 이메일 기반 일반 회원 테이블
  users: defineTable({
    email: v.string(),
    password: v.string(),
    name: v.optional(v.string()), // 회원 성함
    phone: v.optional(v.string()), // 연락처
    address: v.optional(v.string()), // 주소
    zonecode: v.optional(v.string()), // 우편번호
    role: v.optional(v.string()), // "user" | "admin"
    agreeThirdParty: v.optional(v.boolean()), // 제3자 정보 제공 동의(선택)
    createdAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_phone", ["phone"]),

  // 온라인 계약 & 상담 신청 테이블
  consultations: defineTable({
    productSet: v.string(), // "Set2" | "Set1"
    productName: v.string(),
    amount: v.number(),
    healthFood: v.string(),
    paymentMethod: v.string(),
    customerName: v.string(),
    phone: v.string(),
    address: v.string(),
    preferredPark: v.optional(v.string()),
    status: v.string(), // "신청접수" | "상담진행중" | "계약완료" | "보증서발급"
    notes: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_phone", ["phone"])
    .index("by_status", ["status"])
    .index("by_created_at", ["createdAt"]),

  // 전국 추모공원 DB
  memorialParks: defineTable({
    region: v.string(),
    regionLabel: v.string(),
    loc: v.string(),
    name: v.string(),
    type: v.string(),
    addr: v.string(),
    desc: v.string(),
    featured: v.optional(v.boolean()),
    phone: v.optional(v.string()),
    website: v.optional(v.string()), // 공식 홈페이지 링크
    supportBenefit: v.string(),
    imageStorageId: v.optional(v.id("_storage")), // 업로드된 이미지 스토리지 ID
    imageUrl: v.optional(v.string()), // 외부 URL 또는 직접 입력 URL
    order: v.optional(v.number()),
    createdAt: v.optional(v.number()),
  })
    .index("by_region", ["region"])
    .index("by_type", ["type"]),

  // 회원 모바일 보증서
  certificates: defineTable({
    certNumber: v.string(),
    customerName: v.string(),
    phone: v.string(),
    productName: v.string(),
    guaranteeAmount: v.number(),
    funeralAmount: v.number(),
    memorialTier: v.string(),
    points: v.number(),
    issuedDate: v.string(),
    status: v.string(),
  }).index("by_phone", ["phone"]),

  // 사이트 설정 (푸터 내용 및 개인정보 동의 내용)
  siteSettings: defineTable({
    companyName: v.string(),
    department: v.string(),
    callCenterTitle: v.string(),
    callCenterPhone: v.string(),
    mallName: v.string(),
    mallUrl: v.string(),
    callCenterSubtext: v.string(),
    noticeText: v.string(),
    copyright: v.string(),
    privacyTitle: v.string(),
    privacySummary: v.string(),
    privacyPolicy: v.string(),
    termsOfService: v.optional(v.string()),
    updatedAt: v.optional(v.number()),
  }),

  // 최상단 얇은 가로 배너 설정
  topBannerSettings: defineTable({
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
    updatedAt: v.number(),
  }),

  // 히어로 섹션 설정
  heroSettings: defineTable({
    bgImageStorageId: v.optional(v.id("_storage")),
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
    updatedAt: v.number(),
  }),

  // 메인 3:4 팝업 관리
  popups: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_isActive", ["isActive"])
    .index("by_createdAt", ["createdAt"]),
});
