import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE),

  title: {
    default: "Thu vien Hoa Sen - He thong muon tra sach",
    // Cac trang con chi dat tieu de rieng, phan duoi tu noi vao
    template: "%s | Thu vien Hoa Sen",
  },

  description:
    "Tra cuu danh muc, muon sach va gia han truc tuyen tai Thu vien Dai hoc "
    + "Hoa Sen. Sinh vien muon toi da 3 quyen, giang vien 10 quyen, gia han "
    + "2 lan moi lan 7 ngay.",

  keywords: [
    "thu vien Hoa Sen",
    "muon sach",
    "gia han sach",
    "tra cuu danh muc",
    "Dai hoc Hoa Sen",
    "thu vien truc tuyen",
  ],

  authors: [{ name: "Dai hoc Hoa Sen" }],
  creator: "Dai hoc Hoa Sen",
  publisher: "Dai hoc Hoa Sen",

  applicationName: "Thu vien Hoa Sen",
  category: "education",

  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE,
    siteName: "Thu vien Hoa Sen",
    title: "Thu vien Hoa Sen - He thong muon tra sach",
    description:
      "Tra cuu danh muc, muon sach va gia han truc tuyen tai Thu vien Dai "
      + "hoc Hoa Sen.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Thu vien Hoa Sen - He thong muon tra sach",
    description:
      "Tra cuu danh muc, muon sach va gia han truc tuyen tai Thu vien Dai "
      + "hoc Hoa Sen.",
  },

  // Day la phan mem dung de hoc kiem thu, khong nen nam trong ket qua tim
  // kiem. Bo dong nay khi trien khai that.
  robots: {
    index: false,
    follow: false,
  },

  alternates: {
    canonical: "/",
  },

  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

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
      url: SITE,
      parentOrganization: {
        "@type": "CollegeOrUniversity",
        name: "Dai hoc Hoa Sen",
        url: "https://www.hoasen.edu.vn",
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
            text: "Moi phieu gia han toi da 2 lan, moi lan them 7 ngay. Sach da co nguoi dat truoc hoac da qua han thi khong gia han duoc.",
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          // Du lieu nay do minh tu dat trong file, khong lay tu nguoi dung
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
