import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { TripToaster } from "@/components/ui/toaster";
import "./trip.css";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-trip-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "旅程",
  description: "和旅伴一起排行程。",
};

export const viewport: Viewport = {
  themeColor: "#F6F1EA",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function TripLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${sans.variable} trip-app min-h-dvh bg-[#E8E1D6] text-[#2C2824]`}>
      <div className="mx-auto min-h-dvh w-full max-w-[900px] bg-[#F6F1EA]">
        {children}
      </div>
      <TripToaster />
    </div>
  );
}
