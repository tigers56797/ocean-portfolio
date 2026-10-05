"use client";

import {
  Bookmark,
  ExternalLink,
  IdCard,
  Pencil,
  Plane,
  Plus,
  Ticket,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cardClass, Field } from "@/components/trip/ui";
import { useTrip } from "@/hooks/useTrip";
import type { ImportantDraft, ImportantItem, ImportantKind } from "@/lib/trip/types";

const kinds: { id: ImportantKind; label: string }[] = [
  { id: "entry", label: "入境" },
  { id: "ticket", label: "機票" },
  { id: "pass", label: "票券" },
  { id: "other", label: "其他" },
];

const icons = {
  entry: IdCard,
  ticket: Plane,
  pass: Ticket,
  other: Bookmark,
};

export function ImportantItems() {
  const { importantItems, canEdit, saveImportant, deleteImportant } = useTrip();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ImportantItem | null>(null);
  const [draft, setDraft] = useState<ImportantDraft>({
    title: "",
    kind: "other",
    note: "",
    url: "",
  });

  function openCreate() {
    setEditing(null);
    setDraft({ title: "", kind: "other", note: "", url: "" });
    setOpen(true);
  }

  function openEdit(item: ImportantItem) {
    setEditing(item);
    setDraft({
      title: item.title,
      kind: item.kind,
      note: item.note,
      url: item.url,
    });
    setOpen(true);
  }

  function save() {
    if (!draft.title.trim()) {
      toast.error("請填名稱");
      return;
    }
    saveImportant(
      {
        ...draft,
        title: draft.title.trim(),
        note: draft.note.trim(),
        url: draft.url.trim(),
      },
      editing?.id,
    );
    setOpen(false);
  }

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-semibold">重要內容</h2>
        {canEdit ? (
          <button type="button" onClick={openCreate} className="text-[13px] font-semibold text-[#E36A45]">
            <Plus className="mr-0.5 inline size-3.5" />
            新增
          </button>
        ) : null}
      </div>
      <div className={cardClass}>
        {importantItems.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-[#8A8178]">還沒有重要內容</p>
        ) : (
          <ul className="divide-y divide-[#F0E9E0]">
            {importantItems.map((item) => {
              const Icon = icons[item.kind];
              return (
                <li key={item.id} className="flex items-center gap-3 px-3.5 py-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#FDE8E1] text-[#E36A45]">
                    <Icon className="size-5" />
                  </span>
                  <button type="button" onClick={() => openEdit(item)} className="min-w-0 flex-1 text-left">
                    <p className="truncate font-medium">{item.title}</p>
                    {item.note ? (
                      <p className="truncate text-[13px] text-[#8A8178]">{item.note}</p>
                    ) : null}
                  </button>
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="grid size-8 place-items-center rounded-full text-[#8A8178]"
                      aria-label="開啟連結"
                    >
                      <ExternalLink className="size-4" />
                    </a>
                  ) : null}
                  {canEdit ? (
                    <>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="grid size-8 place-items-center rounded-full text-[#8A8178]"
                        aria-label={`編輯${item.title}`}
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteImportant(item.id)}
                        className="grid size-8 place-items-center rounded-full text-[#8A8178]"
                        aria-label={`刪除${item.title}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent title={editing ? "編輯內容" : "新增內容"}>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            <Field label="名稱">
              <Input
                value={draft.title}
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                placeholder="電子入境卡"
              />
            </Field>
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-[#6F6760]">類型</p>
              <div className="flex flex-wrap gap-2">
                {kinds.map((kind) => (
                  <button
                    key={kind.id}
                    type="button"
                    onClick={() => setDraft((current) => ({ ...current, kind: kind.id }))}
                    className={`h-9 rounded-full px-3 text-sm font-medium ${
                      draft.kind === kind.id
                        ? "bg-[#E36A45] text-white"
                        : "bg-[#F6F1EA] text-[#6F6760]"
                    }`}
                  >
                    {kind.label}
                  </button>
                ))}
              </div>
            </div>
            <Field label="備註">
              <Textarea
                value={draft.note}
                onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))}
                placeholder="核淮編號、使用方式"
              />
            </Field>
            <Field label="連結">
              <Input
                value={draft.url}
                onChange={(event) => setDraft((current) => ({ ...current, url: event.target.value }))}
                placeholder="https://"
                inputMode="url"
              />
            </Field>
            {canEdit ? (
              <Button type="submit" className="w-full">
                儲存
              </Button>
            ) : (
              <p className="text-sm text-[#8A8178]">你目前是檢視者，只能看。</p>
            )}
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
