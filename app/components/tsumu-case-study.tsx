"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const imageDir = "/養錢作品";

type CaseImage = {
  file: string;
  width: number;
  height: number;
  phone?: boolean;
};

type CaseSection = {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  images: CaseImage[];
  /** 收合時顯示的檔名。省略則顯示全部。 */
  preview?: string[];
  phone?: boolean;
};

const wide = { width: 1672, height: 941 };
const slide = { width: 1920, height: 1080 };

function shot(file: string, size: { width: number; height: number } = wide): CaseImage {
  return { file, ...size };
}

const sections: CaseSection[] = [
  {
    id: "overview",
    title: "專案總覽",
    subtitle: "Project Overview",
    summary: "了解養錢的產品定位與核心價值。",
    images: [shot("1.png"), shot("2.png")],
  },
  {
    id: "strategy",
    title: "產品策略與 UX",
    subtitle: "Product & UX Strategy",
    summary: "從使用者研究、需求規劃到產品體驗設計。",
    images: [shot("3.png"), shot("4.png"), shot("5a.png"), shot("5b.png"), shot("6a.png"), shot("6b.png")],
    preview: ["3.png", "4.png"],
  },
  {
    id: "ui",
    title: "UI 與系統設計",
    subtitle: "UI & System Design",
    summary: "展示核心介面、設計系統與後台管理體驗。",
    images: [
      shot("7a.png"),
      shot("7b.png"),
      shot("7C.png", slide),
      shot("7d.png", slide),
      shot("8a.png"),
      shot("8b.png"),
      shot("ui1.png", { width: 1024, height: 576 }),
      shot("ui2.png", { width: 1024, height: 576 }),
      shot("9a.png"),
      shot("9b.png"),
    ],
    preview: ["7a.png", "7b.png"],
  },
  {
    id: "data",
    title: "數據分析",
    subtitle: "Data Analytics",
    summary: "從資料品質、行為追蹤到營運洞察。",
    images: [
      shot("10a.png"),
      shot("10b.png"),
      shot("11a.png"),
      shot("11b.png"),
      shot("12a.png"),
      shot("12b.png"),
      shot("13a.png"),
      shot("13b.png"),
      shot("14.png", slide),
      shot("15.png"),
    ],
    preview: ["10a.png", "14.png"],
  },
  {
    id: "ai",
    title: "AI 與系統開發",
    subtitle: "AI & Development",
    summary: "展示 AI 協作、流程自動化及系統測試。",
    images: [shot("16.png"), shot("17.png")],
  },
  {
    id: "outcomes",
    title: "專案成果",
    subtitle: "Project Outcomes",
    summary: "整合產品成果、未來方向與品牌價值。",
    images: [shot("18.png"), shot("19.png")],
  },
];

export const travelJournalSections: CaseSection[] = [
  {
    id: "overview",
    title: "專案總覽",
    subtitle: "Project Overview",
    summary: "從封面與全部旅程首頁，看見行旅手帳如何把分散的旅行資訊收在一起。",
    images: [{ file: "cover.png", width: 1672, height: 941 }],
  },
  {
    id: "features",
    title: "核心功能設計",
    subtitle: "Core Features",
    summary: "地圖與每日行程、票券，是旅途中最常被打開的兩個入口。",
    phone: true,
    images: [
      { file: "itinerary.png", width: 434, height: 952, phone: true },
      { file: "tickets.png", width: 428, height: 952, phone: true },
    ],
  },
  {
    id: "management",
    title: "旅行管理體驗",
    subtitle: "Travel Management Experience",
    summary: "出入境準備與旅行記帳，把行前清單和旅途花費放回同一趟旅程。",
    phone: true,
    images: [
      { file: "immigration.png", width: 436, height: 948, phone: true },
      { file: "expenses.png", width: 434, height: 944, phone: true },
    ],
  },
  {
    id: "ui",
    title: "UI 與系統設計",
    subtitle: "UI & System Design",
    summary: "旅遊日誌與旅行備忘錄延續同一套導覽，方便之後補上分析圖卡。",
    phone: true,
    images: [
      { file: "journal.png", width: 436, height: 944, phone: true },
      { file: "memo.png", width: 430, height: 952, phone: true },
    ],
  },
];

function srcOf(dir: string, file: string) {
  return `${dir}/${file}`;
}

export function TsumuCaseStudy({
  sections: sectionList = sections,
  imageDir: dir = imageDir,
  navLabel = "養錢章節",
  imagesOnly = false,
}: {
  sections?: CaseSection[];
  imageDir?: string;
  navLabel?: string;
  imagesOnly?: boolean;
} = {}) {
  const allImages = sectionList.flatMap((section) => section.images);
  const [activeId, setActiveId] = useState(sectionList[0].id);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const nodes = sectionList
      .map((section) => sectionRefs.current[section.id])
      .filter((node): node is HTMLElement => Boolean(node));
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const next = visible[0]?.target.getAttribute("data-section");
        if (next) setActiveId(next);
      },
      { rootMargin: "-28% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [sectionList]);

  function scrollToSection(id: string) {
    setActiveId(id);
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="mt-16 md:mt-20">
      {imagesOnly ? null : (
      <nav
        aria-label={navLabel}
        className="sticky top-[4.75rem] z-40 -mx-5 mb-12 border-b border-[#ebe3d7]/80 bg-[#fffdf8]/92 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8 md:top-[5.25rem] lg:-mx-10 lg:px-10 xl:-mx-12 xl:px-12 2xl:-mx-14 2xl:px-14"
      >
        <div className="flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {sectionList.map((section, index) => {
            const isActive = section.id === activeId;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                className={`relative shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-colors sm:px-5 ${
                  isActive ? "text-white" : "text-[#5c5c5c] hover:text-[#2a2622]"
                }`}
                aria-current={isActive ? "true" : undefined}
              >
                {isActive ? <span className="absolute inset-0 rounded-full bg-[#1a1a1a]" aria-hidden /> : null}
                <span className="relative z-10">
                  {String(index + 1).padStart(2, "0")} {section.title}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      )}

      {imagesOnly ? (
        <div className="flex flex-col gap-10">
          {sectionList
            .flatMap((section) => section.images)
            .filter((image) => !image.phone)
            .map((image) => (
              <CaseFigure
                key={image.file}
                image={image}
                imageDir={dir}
                priority
                onOpen={() => setLightbox(allImages.findIndex((item) => item.file === image.file))}
              />
            ))}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {sectionList
              .flatMap((section) => section.images)
              .filter((image) => image.phone)
              .map((image) => (
                <CaseFigure
                  key={image.file}
                  image={image}
                  imageDir={dir}
                  className="mx-auto w-full max-w-[16rem]"
                  onOpen={() => setLightbox(allImages.findIndex((item) => item.file === image.file))}
                />
              ))}
          </div>
        </div>
      ) : (
      <div className="flex flex-col gap-16 md:gap-20">
        {sectionList.map((section) => {
          return (
            <section
              key={section.id}
              id={section.id}
              data-section={section.id}
              ref={(node) => {
                sectionRefs.current[section.id] = node;
              }}
              className="scroll-mt-36 md:scroll-mt-40"
            >
              {imagesOnly ? null : (
              <header className="mb-8 max-w-3xl">
                <h2 className="font-serif text-3xl font-medium tracking-tight text-[#2a2622] md:text-4xl">
                  {section.title}
                </h2>
                <p className="mt-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[#8b7355]">
                  {section.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#6f6760] md:text-base">{section.summary}</p>
              </header>
              )}

              <div className={section.phone ? "grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col"}>
                {section.images.map((image, imageIndex) => (
                  <CaseFigure
                    key={image.file}
                    image={image}
                    imageDir={dir}
                    className={section.phone || image.phone ? "mx-auto w-full max-w-[16rem]" : "mt-10 first:mt-0 md:mt-12"}
                    priority={section.id === "overview" && imageIndex === 0}
                    onOpen={() => setLightbox(allImages.findIndex((item) => item.file === image.file))}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
      )}

      {lightbox !== null ? (
        <CaseLightbox
          index={lightbox}
          images={allImages}
          imageDir={dir}
          onChange={setLightbox}
          onClose={() => setLightbox(null)}
        />
      ) : null}
    </div>
  );
}

function CaseFigure({
  image,
  imageDir,
  priority = false,
  className = "",
  onOpen,
}: {
  image: CaseImage;
  imageDir: string;
  priority?: boolean;
  className?: string;
  onOpen: () => void;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.18, once: false });

  return (
    <motion.figure
      ref={ref}
      className={`mx-auto w-full max-w-7xl 2xl:max-w-[88rem] ${className}`}
      initial={reduced ? false : { opacity: 0, scale: 0.94 }}
      animate={
        reduced || inView
          ? { opacity: 1, scale: 1 }
          : { opacity: 0, scale: 0.94 }
      }
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <button
        type="button"
        onClick={onOpen}
        className="block w-full overflow-hidden rounded-[1.25rem] bg-[#f7f3ed] ring-1 ring-[#ebe3d7]/90 md:rounded-[1.5rem]"
      >
        <Image
          src={srcOf(imageDir, image.file)}
          alt={`${image.file.replace(".png", "")}`}
          width={image.width}
          height={image.height}
          priority={priority}
          quality={90}
          sizes="(max-width: 768px) 100vw, (max-width: 1536px) 1280px, 1408px"
          className="h-auto w-full object-contain"
        />
      </button>
    </motion.figure>
  );
}

function CaseLightbox({
  index,
  images,
  imageDir,
  onChange,
  onClose,
}: {
  index: number;
  images: CaseImage[];
  imageDir: string;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const image = images[index];
  const allImages = images;
  const [scale, setScale] = useState(1);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    setScale(1);
  }, [index]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onChange((index + 1) % allImages.length);
      if (event.key === "ArrowLeft") onChange((index - 1 + allImages.length) % allImages.length);
    }
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [index, onChange, onClose]);

  if (!image || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-[#1a1816]/92"
      role="dialog"
      aria-modal="true"
      aria-label={image.file}
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-4 py-3 text-sm text-[#fffdf8]" onClick={(event) => event.stopPropagation()}>
        <span>
          {index + 1} / {allImages.length}
        </span>
        <div className="flex items-center gap-2">
          <button type="button" className="rounded-full border border-white/30 px-3 py-1.5" onClick={() => setScale((value) => Math.max(1, value - 0.5))}>
            −
          </button>
          <button type="button" className="rounded-full border border-white/30 px-3 py-1.5" onClick={() => setScale((value) => Math.min(3, value + 0.5))}>
            +
          </button>
          <button
            type="button"
            className="inline-flex min-h-10 items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#1a1816]"
            onClick={onClose}
          >
            關閉
          </button>
        </div>
      </div>
      <div
        className="relative min-h-0 flex-1 overflow-auto"
        onClick={(event) => event.stopPropagation()}
        onTouchStart={(event) => {
          touchStart.current = event.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (scale !== 1 || touchStart.current === null) return;
          const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStart.current;
          if (delta > 48) onChange((index - 1 + allImages.length) % allImages.length);
          if (delta < -48) onChange((index + 1) % allImages.length);
        }}
      >
        <div className="flex min-h-full items-center justify-center p-4">
          {/* Lightbox 使用原檔，放大時保留圖內文字清晰度。 */}
          <img
            src={srcOf(imageDir, image.file)}
            alt={image.file}
            width={image.width}
            height={image.height}
            style={{ transform: `scale(${scale})` }}
            className="h-auto max-h-[82vh] w-auto max-w-full origin-center object-contain transition-transform duration-200"
          />
        </div>
      </div>
      <div className="flex justify-between px-4 py-3" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="rounded-full border border-white/30 px-4 py-2 text-sm text-[#fffdf8]" onClick={() => onChange((index - 1 + allImages.length) % allImages.length)}>
          上一張
        </button>
        <button type="button" className="rounded-full border border-white/30 px-4 py-2 text-sm text-[#fffdf8]" onClick={() => onChange((index + 1) % allImages.length)}>
          下一張
        </button>
      </div>
    </div>,
    document.body,
  );
}
