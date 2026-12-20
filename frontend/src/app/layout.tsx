import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Toaster } from "@/components/ui/sonner";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "vietnamese"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Dia chi that khi trien khai. metadataBase phai co thi Next moi dung duoc
// duong dan tuyet doi cho the Open Graph; thieu no thi anh chia se khong hien.
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const HSU_SITE = "https://www.hoasen.edu.vn";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  const locale = await getLocale();

  return {
    metadataBase: new URL(SITE),

    title: {
      default: t("title"),
      // Cac trang con chi dat tieu de rieng, phan duoi tu noi vao.
      template: `%s | ${locale === "en" ? "Hoa Sen University" : "Trường Đại học Hoa Sen"}`,
    },

    description: t("description"),

    keywords: [
      "thu vien Hoa Sen",
      "muon sach",
      "gia han sach",
      "tra cuu danh muc",
      "Dai hoc Hoa Sen",
      "thu vien truc tuyen",
    ],

    authors: [{ name: "Đại học Hoa Sen", url: HSU_SITE }],
    creator: "Đại học Hoa Sen",
    publisher: "Đại học Hoa Sen",

    applicationName: "Thu vien Hoa Sen",
    category: "education",

    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_US" : "vi_VN",
      url: SITE,
      siteName: "Đại học Hoa Sen",
      title: t("title"),
      description: t("description"),
      images: [
        {
          url: "/hoa-sen-og.png",
          width: 3000,
          height: 1687,
          alt: "trường đại học hoa sen",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: ["/hoa-sen-og.png"],
    },

    icons: {
      icon: "/hoa-sen-favicon.png",
      apple: "/hoa-sen-favicon.png",
    },

    formatDetection: {
      telephone: false,
      email: false,
      address: false,
    },

    alternates: {
      canonical: "/",
      languages: { vi: "/", en: "/" },
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Khong khoa zoom: khoa lai la chan nguoi can phong to chu
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

// Du lieu co cau truc cho co so tim kiem. Khai bao day la mot thu vien va
// mot ung dung web, kem vai cau hoi thuong gap.
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Library",
      "@id": `${SITE}/#library`,
      name: "Thu vien Dai hoc Hoa Sen",
      url: HSU_SITE,
      logo: `${SITE}/hoa-sen-university-logo.png`,
      sameAs: [HSU_SITE],
      parentOrganization: {
        "@type": "CollegeOrUniversity",
        name: "Đại học Hoa Sen",
        url: HSU_SITE,
      },
      areaServed: { "@type": "City", name: "Thanh pho Ho Chi Minh" },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE}/#app`,
      name: "He thong muon tra sach",
      url: SITE,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      inLanguage: "vi-VN",
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Sinh vien duoc muon bao nhieu quyen cung luc?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sinh vien muon toi da 3 quyen, giang vien va thu thu toi da 10 quyen.",
          },
        },
        {
          "@type": "Question",
          name: "Gia han duoc bao nhieu lan?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Moi phieu gia han toi da 2 lan, moi lan chon tu 1 den 7 ngay. Sach da co nguoi dat truoc hoac da qua han thi khong gia han duoc.",
          },
        },
        {
          "@type": "Question",
          name: "Phi tra tre tinh nhu the nao?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Tuan dau 5.000 dong mot ngay, tu ngay thu tam la 10.000 dong mot ngay, toi da 150.000 dong. Qua 30 ngay tinh la mat sach, 200.000 dong.",
          },
        },
      ],
    },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          // Du lieu nay do minh tu dat trong file, khong lay tu nguoi dung
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider>
          {children}
          <SiteFooter />
          <Toaster position="top-right" closeButton richColors />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
