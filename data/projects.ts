export type ContentBlock =
  | { type: "heading"; text: string }
  | { type: "text"; text: string }
  | { type: "image"; src: string; alt: string; caption?: string };

export type ProjectCta = {
  label: string;
  href: string;
};

export type ProjectGalleryView = {
  id: string;
  label: string;
  blocks: ContentBlock[];
};

export type Project = {
  slug: string;
  meta: string;
  title: string;
  description: string;
  tag: string;
  tagStyle: string;
  frame: string;
  /** Shown on the homepage Selected Project section. */
  featured?: boolean;
  /** Homepage card thumbnail; falls back to heroImage */
  cardImage?: string;
  heroImage?: string;
  heroAlt?: string;
  /** External links at the bottom of the project page (open in a new tab). */
  ctas?: ProjectCta[];
  /** @deprecated Prefer `ctas`. */
  ctaUrl?: string;
  /** @deprecated Prefer `ctas`. */
  ctaLabel?: string;
  /** Tabbed gallery sections (e.g. UX / UI) with fade transitions. */
  galleryViews?: ProjectGalleryView[];
  /** Optional link shown beside gallery tabs (e.g. product landing page). */
  exploreUrl?: string;
  exploreLabel?: string;
  /**
   * Product-style split hero (text left / visual right).
   * Falls back to the default stacked title layout when omitted.
   */
  heroLayout?: "default" | "product";
  /** Right-side visual for product hero (e.g. phone mockups). */
  heroVisual?: string;
  /** Multiple right-side visuals for product hero (e.g. overlapping phones). */
  heroVisuals?: string[];
  /** Large product headline; falls back to `title` when omitted. */
  heroHeadline?: string;
  /** Small version / status pill next to the product name. */
  heroBadge?: string;
  /** Tiny caption under CTAs (platforms, availability, etc.). */
  heroSupportNote?: string;
  /** Primary CTA in product hero; falls back to exploreUrl. */
  heroPrimaryCta?: ProjectCta;
  /** Secondary CTA in product hero. */
  heroSecondaryCta?: ProjectCta;
  content: ContentBlock[];
};

import { localizeProject } from "./project-locale";
import type { Locale } from "@/lib/i18n/types";
import { createTranslator } from "@/lib/i18n/messages";

export function getProjectCtas(project: Project, locale: Locale = "en"): ProjectCta[] {
  const t = createTranslator(locale);
  if (project.ctas?.length) return project.ctas;
  if (project.ctaUrl) {
    return [{ label: project.ctaLabel ?? t("projects.visitProject"), href: project.ctaUrl }];
  }
  return [];
}

export const projects: Project[] = [
  // Replace each `ctaUrl` (and optional `ctaLabel`) with your Figma, prototype, or live product link.
  {
    slug: "kodo",
    featured: true,
    meta: "Operational System · Ongoing",
    title: "Kodo",
    description:
      "Kodo is an action-oriented anomaly handling tool for engineering teams — see status clearly, take the next step, and get stuck problems moving again.",
    tag: "In production",
    cardImage: "/images/kodo/maincover2.png",
    tagStyle: "bg-[#e8f0e8] text-[#3d5c3d]",
    frame: "from-[#eef4fb] via-[#f5efe8] to-[#ebe3d7]",
    ctaUrl: "https://www.figma.com/proto/nCNYgTe4ToqNBNj1ieR09o/Kodo-%E5%8B%95?page-id=0%3A1&node-id=132-2015&p=f&viewport=3746%2C-6802%2C0.66&t=2LpxXALoJ6Rek1xc-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=132%3A2015&show-proto-sidebar=1",
    ctaLabel: "Prototype",
    heroLayout: "product",
    heroVisual: "/images/kodo/UI Intro3-transparent.png",
    heroHeadline: "Let problems\nstart moving.",
    heroBadge: "v1.4.0 now available",
    heroSupportNote: "A real product case covering product thinking, design decisions, and delivery",
    heroPrimaryCta: {
      label: "Explore Kodo",
      href: "https://oreory-studio.vercel.app/kodo",
    },
    heroSecondaryCta: {
      label: "Web demo",
      href: "https://kodo-phi.vercel.app/",
    },
    galleryViews: [
      {
        id: "ux",
        label: "UX",
        blocks: [
          {
            type: "image",
            src: "/images/kodo/Kodo 端到端產品設計流程.png",
            alt: "Kodo 端到端產品設計流程",
            caption: "端到端產品設計流程",
          },
          {
            type: "image",
            src: "/images/kodo/introduce-kodo.png",
            alt: "Kodo 動 — 介紹",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/c7.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/c8.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/c9.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/c10.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/c11.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/kodoux.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/kodo persona.png",
            alt: "Kodo 動 — Persona",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/kodo異常狀態功能地圖.png",
            alt: "Kodo 動 — 異常狀態功能地圖",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/kodo mixpanel.png",
            alt: "Kodo 動 — Mixpanel",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/kodo sql.png",
            alt: "Kodo 動 — SQL",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/kodo statistic conclusion.png",
            alt: "Kodo 動 — Statistic Conclusion",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/FunctionalMap.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          
        ],
      },
      {
        id: "ui",
        label: "UI",
        blocks: [
          {
            type: "image",
            src: "/images/kodo/Kodo 品牌識別與 Logo 規範 Infographic.png",
            alt: "Kodo 品牌識別與 Logo 規範",
            caption: "品牌識別與 Logo 規範",
          },
          {
            type: "image",
            src: "/images/kodo/Kodo 設計系統與 Token 架構.png",
            alt: "Kodo 設計系統與 Token 架構",
            caption: "設計系統與 Token 架構",
          },
          {
            type: "image",
            src: "/images/kodo/Kodo 設計準則與決策總覽.png",
            alt: "Kodo 設計準則與決策總覽",
            caption: "設計準則與決策總覽",
          },
          {
            type: "image",
            src: "/images/kodo/Kodo AI 協作產品設計案例研究.png",
            alt: "Kodo AI 協作產品設計案例研究",
            caption: "AI 協作產品設計案例研究",
          },
          {
            type: "image",
            src: "/images/kodo/Kodo例外情境與團隊協作.png",
            alt: "Kodo例外情境與團隊協作",
            caption: "例外情境與團隊協作",
          },
          {
            type: "image",
            src: "/images/kodo/Kodo 響應式設計與工程交付.png",
            alt: "Kodo 響應式設計與工程交付",
            caption: "響應式設計與工程交付",
          },
          {
            type: "image",
            src: "/images/kodo/新首頁.png",
            alt: "Kodo 動 — 首頁",
            caption: "首頁",
          },
          {
            type: "image",
            src: "/images/kodo/新專案.png",
            alt: "Kodo 動 — 專案",
            caption: "專案",
          },
          {
            type: "image",
            src: "/images/kodo/新專案詳細.png",
            alt: "Kodo 動 — 專案詳細",
            caption: "專案詳細",
          },
          {
            type: "image",
            src: "/images/kodo/新專注.png",
            alt: "Kodo 動 — 專注",
            caption: "專注",
          },
          {
            type: "image",
            src: "/images/kodo/新專注詳細.png",
            alt: "Kodo 動 — 專注詳細",
            caption: "專注詳細",
          },
          {
            type: "image",
            src: "/images/kodo/新成長.png",
            alt: "Kodo 動 — 成長",
            caption: "成長",
          },
          {
            type: "image",
            src: "/images/kodo/UI Intro1.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/UI Intro2.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/UI Intro4.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
          {
            type: "image",
            src: "/images/kodo/UI Intro5.png",
            alt: "Kodo 動 — UX overview",
            caption: "Kodo Projects",
          },
        ],
      },
    ],
    content: [],
  },
  {
    slug: "Tripow",
    featured: false,
    meta: "Travel Platform · Social discovery",
    title: "Tripow",
    description:
      "A social travel platform for trip planning, attraction discovery, and capturing shared travel experiences around the world.",
    tag: "EXPLORING",
    tagStyle: "bg-[#e8f0e8] text-[#3d5c3d]",
    cardImage: "/images/tripowcover.png",
    heroImage: "/images/tripow.png",
    heroAlt: "Tripow — travel planning and discovery",
    frame: "from-[#fbf6ef] via-[#f0e8dc] to-[#e5ddd3]",
    ctaUrl: "https://www.figma.com/proto/Rm8C1jdOUo8yEUKe2urcul/Tripow-Mandarin-version?page-id=390%3A15612&node-id=390-16129&p=f&viewport=493%2C78%2C0.04&t=0kVm024iGvj4dprE-1&scaling=contain&content-scaling=fixed&starting-point-node-id=390%3A16129&show-proto-sidebar=1",
    ctaLabel: "Prototype",
    content: [
      {
        type: "image",
        src: "/images/tripow1.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow2.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow3.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow4.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow5.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow6.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow7.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow8.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow9.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow10.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow11.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow12.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow13.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow14.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow15.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow16.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow17.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow18.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow19.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow20.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow21.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      {
        type: "image",
        src: "/images/tripow22.png",
        alt: "Checkout summary screen",
        caption: "tripow in your life",
      },
      
    ],
  },
  {
    slug: "Together",
    featured: false,
    meta: "Relationship App · Couples & memories",
    title: "Together",
    description:
      "A lifestyle app for couples to record memories, track meaningful moments, and strengthen connection through shared daily experiences.",
    tag: "Exploring",
    tagStyle: "bg-[#f5ebe0] text-[#8b5c2a]",
    cardImage: "/images/togethercover.png",
    heroImage: "/images/together.png",
    heroAlt: "Together — couples lifestyle and memories",
    frame: "from-[#f3f0eb] via-[#eae4dc] to-[#ddd5cb]",
    ctas: [
      {
        label: "Prototype",
        href: "https://www.figma.com/proto/J86AaalT7zYvGdMB8ggTc2/Togethr-%E5%85%B1%E4%BC%B4?page-id=5%3A38&node-id=313-1914&p=f&viewport=2273%2C713%2C0.12&t=Tu9qJPmBzNoRksO0-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=344%3A1245",
      },
      {
        label: "切版用",
        href: "https://tigers56797.github.io/togethermain",
      },
    ],
    content: [
      // {
      //   type: "heading",
      //   text: "Why signals, not charts",
      // },
      // {
      //   type: "text",
      //   text: "Operations teams do not need another wall of metrics. They need a narrative: what shifted, whether it is expected, and what action is available now.",
      // },
      // {
      //   type: "heading",
      //   text: "Information hierarchy",
      // },
      // {
      //   type: "text",
      //   text: "The layout reads top-to-bottom like an editorial page—headline signal, supporting context, then drill-down. Density stays high, but the eye always has a place to land first.",
      // },
      {
        type: "image",
        src: "/images/together1.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together2.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together3.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together4.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together5.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together6.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together7.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together8.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together9.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together10.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together11.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together12.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together13.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },
      {
        type: "image",
        src: "/images/together14.png",
        alt: "Signals dashboard overview",
        caption: "Primary signal, context strip, and action row.",
      },

      
    ],
  },
  {
    slug: "project-placeholder",
    meta: "E-commerce",
    title: "Lolly E-Commerce",
    description: "preparing..",
    tag: "Exploring",
    tagStyle: "bg-[#ebe6df] text-[#7a726a]",
    frame: "from-[#f3f0eb] via-[#eae4dc] to-[#ddd5cb]",
    heroImage: "/images/lollycover.png",
    heroAlt: "Lolly E-Commerce",
    content: [
      
      {
        type: "image",
        src: "/images/lolly1.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly3.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly4.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly5.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly6.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly7.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly8.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly9.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly10.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly11.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly12.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },
      {
        type: "image",
        src: "/images/lolly13.png",
        alt: "Lolly E-Commerce preview",
        caption: "Lolly E-Commerce",
      },

    ],
  },
  {
    slug: "client-digital",
    meta: "Investment & Financial",
    title: "Good Stock",
    description:
      "preparing..",
    tag: "EXPLORING",
    tagStyle: "bg-[#f5ebe0] text-[#8b5c2a]",
    frame: "from-[#fbf6ef] via-[#f0e8dc] to-[#e5ddd3]",
    cardImage: "/images/stockcover.png",
    heroImage: "/images/stock01.png",
    heroAlt: "Financial",
    content: [
      {
        type: "image",
        src: "/images/stock1.png",
        alt: "Lolly E-Commerce preview",
        caption: "good stock",
      },
      {
        type: "image",
        src: "/images/stock2.png",
        alt: "Lolly E-Commerce preview",
        caption: "good stock",
      },
      {
        type: "image",
        src: "/images/stock3.png",
        alt: "Lolly E-Commerce preview",
        caption: "good stock",
      },
      {
        type: "image",
        src: "/images/stock4.png",
        alt: "Lolly E-Commerce preview",
        caption: "good stock",
      },
      {
        type: "image",
        src: "/images/stock5.png",
        alt: "Lolly E-Commerce preview",
        caption: "good stock",
      },
      {
        type: "image",
        src: "/images/stock6.png",
        alt: "Lolly E-Commerce preview",
        caption: "good stock",
      },
      {
        type: "image",
        src: "/images/stock07.png",
        alt: "Lolly E-Commerce preview",
        caption: "good stock",
      },
      {
        type: "image",
        src: "/images/stock8.png",
        alt: "Lolly E-Commerce preview",
        caption: "good stock",
      },
      {
        type: "image",
        src: "/images/stock9.png",
        alt: "Lolly E-Commerce preview",
        caption: "good stock",
      },
    ],
  },
  {
    slug: "moss",
    meta: "Fan & Ticket Management",
    title: "Moss",
    description:
      "A fan and ticket management system for collecting memories, tickets, and support moments into one personal fan-life record.",
    tag: "EXPLORING",
    tagStyle: "bg-[#eee8f8] text-[#5a4a7a]",
    frame: "from-[#f4f0fa] via-[#ebe4f4] to-[#e2dae8]",
    cardImage: "/images/mosscover.jpg",
    heroLayout: "product",
    heroVisuals: [
      "/images/mosstransparent1.png",
      "/images/mosstransparent2.png",
    ],
    heroAlt: "Moss — fan and ticket management",
    heroHeadline: "Every passion\ndeserves keeping.",
    heroBadge: "Coming soon",
    heroSupportNote: "Fan life · tickets · memories · support",
    galleryViews: [
      {
        id: "ux",
        label: "UX",
        blocks: [
          {
            type: "image",
            src: "/images/mo01.png",
            alt: "Moss — UX 01",
            caption: "Moss",
          },
          {
            type: "image",
            src: "/images/mo02.png",
            alt: "Moss — UX 02",
            caption: "Moss",
          },
          {
            type: "image",
            src: "/images/mo03.png",
            alt: "Moss — UX 03",
            caption: "Moss",
          },
          {
            type: "image",
            src: "/images/mo04.png",
            alt: "Moss — UX 04",
            caption: "Moss",
          },
          {
            type: "image",
            src: "/images/mo05.png",
            alt: "Moss — UX 05",
            caption: "Moss",
          },
          {
            type: "image",
            src: "/images/mo06.png",
            alt: "Moss — UX 06",
            caption: "Moss",
          },
          {
            type: "image",
            src: "/images/mo07.png",
            alt: "Moss — UX 07",
            caption: "Moss",
          },
          {
            type: "image",
            src: "/images/mo08.png",
            alt: "Moss — UX 08",
            caption: "Moss",
          },
        ],
      },
      {
        id: "ui",
        label: "UI",
        blocks: [
          {
            type: "image",
            src: "/images/mo001.png",
            alt: "Moss — UI 001",
            caption: "Moss",
          },
        ],
      },
    ],
    content: [],
  },
  {
    slug: "tsumu",
    featured: true,
    meta: "FinTech · Personal Finance",
    title: "TSUMU",
    description:
      "Turns complex financial information into a clear, intuitive, and sustainable asset-management experience, so people can understand where they stand and build a long-term growth strategy.",
    tag: "Case study",
    tagStyle: "bg-[#e8f0e8] text-[#3d5c3d]",
    frame: "from-[#f3f0eb] via-[#eae4dc] to-[#ddd5cb]",
    cardImage: "/養錢作品/封面.png",
    heroLayout: "product",
    heroVisuals: ["/images/tsumu/hero-home.jpg", "/images/tsumu/hero-net-worth.png"],
    heroHeadline: "慢慢養錢，\n財富自由。",
    heroSupportNote: "Product Designer & Developer",
    heroPrimaryCta: {
      label: "Open the app",
      href: "https://tsumu-dusky.vercel.app/",
    },
    heroSecondaryCta: {
      label: "Official site",
      href: "https://oreory-studio.vercel.app/tsumu",
    },
    heroAlt: "TSUMU 養錢",
    content: [],
  },
  {
    slug: "travel-journal",
    featured: true,
    meta: "Travel Tech · Smart Travel Management",
    title: "Travel Journal",
    description:
      "An all-in-one travel management platform that brings itineraries, maps, tickets, expenses, travel preparations and memories together in one seamless experience.",
    tag: "Case study",
    tagStyle: "bg-[#e7efe8] text-[#2f5d4a]",
    frame: "from-[#f7f1e6] via-[#efe4d4] to-[#d9e4d8]",
    cardImage: "/images/travel-journal/cover.png",
    heroLayout: "product",
    heroVisual: "/images/travel-journal/cover.png",
    heroHeadline: "把每一次出發，\n收藏成故事。",
    heroSupportNote: "Product Designer & Developer",
    heroPrimaryCta: {
      label: "Open the app",
      href: "https://tabi-journal-ocean.antiquewatermelon17.chatgpt.site",
    },
    heroSecondaryCta: {
      label: "Official site",
      href: "https://oreory-studio.vercel.app/travel-journal",
    },
    heroAlt: "行旅手帳 Travel Journal",
    content: [],
  },
];

const homepageOrder = ["tsumu", "kodo", "travel-journal"];
const listOrder = ["tsumu", "travel-journal"];

function orderProjects(list: Project[], order: string[]) {
  const head = order
    .map((slug) => list.find((project) => project.slug === slug))
    .filter((project): project is Project => Boolean(project));
  const rest = list.filter((project) => !order.includes(project.slug));
  return [...head, ...rest];
}

export function getFeaturedProjects(locale: Locale = "en"): Project[] {
  return orderProjects(
    projects.filter((p) => p.featured),
    homepageOrder,
  ).map((p) => localizeProject(p, locale));
}

export function getAllProjects(locale: Locale = "en"): Project[] {
  return orderProjects(projects, listOrder).map((p) => localizeProject(p, locale));
}

export function getProjectBySlug(slug: string, locale: Locale = "en"): Project | undefined {
  const project = projects.find((p) => p.slug === slug);
  return project ? localizeProject(project, locale) : undefined;
}

export function getAllProjectSlugs(): string[] {
  return projects.map((p) => p.slug);
}
