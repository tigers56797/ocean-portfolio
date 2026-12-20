import type { Project, ProjectCta } from "./projects";
import type { Locale } from "@/lib/i18n/types";

type ProjectLocaleFields = Pick<Project, "meta" | "title" | "description" | "tag"> & {
  ctaLabel?: string;
  exploreLabel?: string;
  ctas?: ProjectCta[];
  heroHeadline?: string;
  heroBadge?: string;
  heroSupportNote?: string;
  heroPrimaryCta?: ProjectCta;
  heroSecondaryCta?: ProjectCta;
};

const zhProjects: Record<string, ProjectLocaleFields> = {
  kodo: {
    meta: "營運系統 · 進行中",
    title: "Kodo 動",
    description:
      "Kodo 是為工程團隊打造的行動導向異常處理工具，幫助你快速掌握狀態、採取下一步，讓卡住的問題重新開始前進。",
    tag: "已上線",
    ctaLabel: "原型",
    heroHeadline: "讓問題\n開始前進。",
    heroBadge: "v1.4.0 現已推出",
    heroSupportNote: "以實際產品案例呈現產品思考、設計決策與落地過程",
    heroPrimaryCta: {
      label: "探索 Kodo",
      href: "https://oreory-studio.vercel.app/kodo",
    },
    heroSecondaryCta: {
      label: "Web 版本測試",
      href: "https://kodo-phi.vercel.app/",
    },
  },
  Tripow: {
    meta: "旅遊平台 · 社交探索",
    title: "Tripow",
    description: "社交旅遊平台，用於行程規劃、景點探索，以及記錄世界各地的共享旅行體驗。",
    tag: "探索中",
    ctaLabel: "原型",
  },
  Together: {
    meta: "關係 App · 情侶與回憶",
    title: "Together 共伴",
    description: "為情侶打造的生活 App，記錄回憶、追蹤重要時刻，並透過共享日常強化連結。",
    tag: "探索中",
    ctas: [
      { label: "原型", href: "https://www.figma.com/proto/J86AaalT7zYvGdMB8ggTc2/Togethr-%E5%85%B1%E4%BC%B4?page-id=5%3A38&node-id=313-1914&p=f&viewport=2273%2C713%2C0.12&t=Tu9qJPmBzNoRksO0-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=344%3A1245" },
      { label: "切版用", href: "https://tigers56797.github.io/togethermain" },
    ],
  },
  "project-placeholder": {
    meta: "電商",
    title: "Lolly 電商",
    description: "準備中…",
    tag: "探索中",
  },
  "client-digital": {
    meta: "投資與金融",
    title: "Good Stock",
    description: "準備中…",
    tag: "探索中",
  },
  "travel-journal": {
    meta: "旅遊科技 · 智慧旅程管理",
    title: "行旅手帳",
    description:
      "整合旅遊規劃、地圖行程、票券管理、旅行記帳、出入境準備與旅途紀錄，讓分散的旅行資訊成為完整且連貫的旅行管理體驗。",
    tag: "案例研究",
    heroHeadline: "把每一次出發，\n收藏成故事。",
    heroSupportNote: "產品設計師與開發者",
    heroPrimaryCta: {
      label: "前往 App",
      href: "https://tabi-journal-ocean.antiquewatermelon17.chatgpt.site",
    },
    heroSecondaryCta: {
      label: "官方網站",
      href: "https://oreory-studio.vercel.app/travel-journal",
    },
  },
  tsumu: {
    meta: "金融科技 · 個人財務",
    title: "TSUMU 養錢",
    description:
      "將複雜的財務資訊轉化為清晰、直覺且可持續的資產管理體驗，協助使用者理解財務現況，建立長期資產成長策略。",
    tag: "案例研究",
    heroHeadline: "慢慢養錢，\n財富自由。",
    heroSupportNote: "產品設計師與開發者",
    heroPrimaryCta: {
      label: "前往 App",
      href: "https://tsumu-dusky.vercel.app/",
    },
    heroSecondaryCta: {
      label: "官方網站",
      href: "https://oreory-studio.vercel.app/tsumu",
    },
  },
  moss: {
    meta: "粉絲與票券管理",
    title: "Moss",
    description: "粉絲與票券管理系統，用來收藏回憶、票券與應援時刻，成為你的專屬粉絲人生紀錄本。",
    tag: "探索中",
    heroHeadline: "每一份熱愛\n都值得被好好珍藏",
    heroBadge: "即將推出",
    heroSupportNote: "粉絲人生 · 票券 · 回憶 · 應援",
  },
};

export function localizeProject(project: Project, locale: Locale): Project {
  if (locale === "en") return project;

  const overlay = zhProjects[project.slug];
  if (!overlay) return project;

  return {
    ...project,
    ...overlay,
    ctas: overlay.ctas ?? project.ctas,
    ctaLabel: overlay.ctaLabel ?? project.ctaLabel,
    heroPrimaryCta: overlay.heroPrimaryCta ?? project.heroPrimaryCta,
    heroSecondaryCta: overlay.heroSecondaryCta ?? project.heroSecondaryCta,
  };
}
