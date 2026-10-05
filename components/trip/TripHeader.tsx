"use client";

import { ChevronLeft, Copy, RotateCcw, Settings } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { MemberAvatars } from "@/components/trip/MemberAvatars";
import { Field } from "@/components/trip/ui";
import { useTrip } from "@/hooks/useTrip";
import { roleLabel, type TripRole } from "@/lib/trip/types";

export function TripHeader() {
  const tripState = useTrip();
  const {
    trip,
    members,
    onlineUserIds,
    canEdit,
    mode,
    role,
    currentUserId,
    updateTrip,
    resetDemo,
    signOut,
    setMemberRole,
    removeMember,
  } = tripState;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(trip?.title ?? "");
  const [destination, setDestination] = useState(trip?.destination ?? "");
  const [startDate, setStartDate] = useState(trip?.start_date ?? "");
  const [endDate, setEndDate] = useState(trip?.end_date ?? "");

  if (!trip) return null;

  const editingCount = members.filter(
    (member) => onlineUserIds.includes(member.user_id) && member.role !== "viewer",
  ).length;

  function openSettings() {
    setTitle(trip?.title ?? "");
    setDestination(trip?.destination ?? "");
    setStartDate(trip?.start_date ?? "");
    setEndDate(trip?.end_date ?? "");
    setOpen(true);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("已複製旅程連結");
    } catch {
      toast.error("無法複製連結");
    }
  }

  function saveSettings() {
    if (!title.trim()) {
      toast.error("請填旅程名稱");
      return;
    }
    if (!startDate || !endDate) {
      toast.error("請選擇日期");
      return;
    }
    if (endDate < startDate) {
      toast.error("回程要在出發之後");
      return;
    }
    updateTrip({ title, destination, start_date: startDate, end_date: endDate });
    setOpen(false);
  }

  return (
    <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-1">
      <div className="flex items-center justify-between">
        <Link
          href="/trip"
          className="inline-flex h-10 items-center gap-0.5 rounded-full border border-[#E7E0D6] bg-white pr-3 pl-2 text-[13px] font-semibold text-[#2C2824] shadow-[0_6px_16px_rgba(80,56,36,0.04)]"
        >
          <ChevronLeft className="size-5" />
          主頁
        </Link>
        <button
          type="button"
          onClick={openSettings}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-[#E7E0D6] bg-white text-[#6F6760] shadow-[0_6px_16px_rgba(80,56,36,0.04)]"
          aria-label="設定"
        >
          <Settings className="size-5" />
        </button>
      </div>
      <div className="mt-4">
        <p className="text-[12px] font-semibold tracking-[0.16em] text-[#E36A45]">旅程</p>
        <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-tight text-[#2C2824]">
          {trip.title}
        </h1>
        <div className="mt-3 flex items-center gap-2.5">
          <MemberAvatars members={members} onlineUserIds={onlineUserIds} />
          <p className="text-[13px] text-[#8A8178]">
            {members.length} 位旅伴
            {editingCount > 1 ? ` · ${editingCount} 人正在共同編輯` : ""}
          </p>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent title="旅程設定" description={trip.destination || "和旅伴一起編"}>
          <div className="space-y-4">
            <Field label="旅程名稱">
              <Input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                disabled={!canEdit}
              />
            </Field>
            <Field label="目的地">
              <Input
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                disabled={!canEdit}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="出發">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  disabled={!canEdit}
                />
              </Field>
              <Field label="回程">
                <Input
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  disabled={!canEdit}
                />
              </Field>
            </div>
            {canEdit ? (
              <Button type="button" className="w-full" onClick={saveSettings}>
                儲存
              </Button>
            ) : null}

            <div className="pt-2">
              <p className="mb-1 text-[13px] font-medium text-[#6F6760]">成員</p>
              <ul className="divide-y divide-[#F0E9E0]">
                {members.map((member) => {
                  const online = onlineUserIds.includes(member.user_id);
                  return (
                    <li key={member.id} className="flex items-center gap-3 py-3">
                      <span className="relative">
                        <MemberAvatars members={[member]} onlineUserIds={online ? [member.user_id] : []} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{member.display_name}</p>
                        {mode === "remote" && role === "owner" && member.role !== "owner" ? (
                          <select
                            value={member.role}
                            onChange={(event) =>
                              void setMemberRole(member.id, event.target.value as TripRole)
                            }
                            className="mt-1 h-8 rounded-xl border border-[#E7E0D6] bg-white px-2 text-[12px]"
                            aria-label={`${member.display_name}的權限`}
                          >
                            <option value="editor">可編輯</option>
                            <option value="viewer">僅檢視</option>
                          </select>
                        ) : (
                          <p className="text-[13px] text-[#8A8178]">{roleLabel(member.role)}</p>
                        )}
                      </div>
                      {mode === "remote" && role === "owner" && member.role !== "owner" ? (
                        <button
                          type="button"
                          className="text-[12px] font-medium text-[#B4412C]"
                          onClick={() => void removeMember(member.id)}
                        >
                          移除
                        </button>
                      ) : (
                        <span className="text-[12px] text-[#8A8178]">{online ? "線上" : "離線"}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <Button type="button" variant="outline" className="w-full" onClick={copyLink}>
              <Copy className="size-4" />
              複製連結
            </Button>

            {mode === "demo" ? (
              <div className="space-y-3 rounded-[20px] bg-[#F8F3EC] px-4 py-3">
                <p className="text-sm leading-relaxed text-[#6F6760]">
                  這是示範行程，變更會存在這台裝置。
                </p>
                <Button type="button" variant="ghost" className="w-full" onClick={resetDemo}>
                  <RotateCcw className="size-4" />
                  還原示範行程
                </Button>
              </div>
            ) : mode === "remote" ? (
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-[#8A8178]">
                  變更會同步到這個旅程，旅伴打開同一連結就能看到。
                </p>
                <Button type="button" variant="outline" className="w-full" onClick={() => void signOut()}>
                  登出
                </Button>
                {role !== "owner" ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => {
                      const mine = members.find((member) => member.user_id === currentUserId);
                      if (!mine) return;
                      void removeMember(mine.id).then((result) => {
                        if (result === "left") router.push("/trip");
                      });
                    }}
                  >
                    離開旅程
                  </Button>
                ) : null}
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[#8A8178]">
                這個行程存在這台裝置。登入後建立的旅程才會跟旅伴同步。
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
