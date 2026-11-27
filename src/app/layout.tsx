import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DaonProvider } from "@/context/DaonContext";
import ConvexClientProvider from "@/components/ConvexClientProvider";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

const OG_IMAGE_URL =
  "https://res.cloudinary.com/lyjyvy54/image/upload/v1795757123/%EC%95%88%EA%B0%9C_%EC%86%8D_%EB%8B%A4%EC%98%A8%EB%84%B7_%EC%B6%94%EB%AA%A8%EA%B3%B5%EC%9B%90_pg7qxz.png";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.daonnet.net"),
  title: "다온넷(DAONNET) - 전국 추모공원 특별지원 & 프리미엄 라이프케어 멤버십",
  description:
    "전국 55개 추모공원 특별지원(봉안당 1단 기준), 10년 공증 497만원 환급보증서, 후불장례 198만원 이행보증, 249만 쇼핑포인트, 해피클래스 2박3일 무료숙박권까지 하나로 누리는 다온 프리미엄 249 라이프케어 멤버십",
  keywords: [
    "다온넷",
    "DAONNET",
    "추모공원",
    "봉안당",
    "유토피아추모관",
    "용인공원",
    "다온 프리미엄 249",
    "497만 환급보증",
    "후불장례",
    "해피클래스",
    "삼칠그라",
    "라이프케어",
  ],
  openGraph: {
    title: "다온넷(DAONNET) - 전국 추모공원 특별지원 & 프리미엄 라이프케어",
    description:
      "가입금액 249만원으로 환급보증서 497만원 발행, 봉안당 1단 지원 및 249만P 전용몰 혜택!",
    url: "https://www.daonnet.net",
    siteName: "다온넷(DAONNET)",
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1734,
        height: 907,
        alt: "다온넷(DAONNET) - 전국 추모공원 특별지원 & 프리미엄 라이프케어",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "다온넷(DAONNET) - 전국 추모공원 특별지원 & 프리미엄 라이프케어",
    description:
      "가입금액 249만원으로 환급보증서 497만원 발행, 봉안당 1단 지원 및 249만P 전용몰 혜택!",
    images: [OG_IMAGE_URL],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Serif+KR:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="antialiased selection:bg-[#C5A059] selection:text-white">
        <ConvexClientProvider>
          <DaonProvider>
            {children}
          </DaonProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
