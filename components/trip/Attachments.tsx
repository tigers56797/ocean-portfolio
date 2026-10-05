"use client";

import { FileText, ImageIcon, Paperclip, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { cardClass } from "@/components/trip/ui";
import { useTrip } from "@/hooks/useTrip";
import { formatBytes } from "@/lib/trip/format";
import { signedAttachmentUrl } from "@/lib/trip/remote";

export function Attachments() {
  const { attachments, canEdit, addAttachment, deleteAttachment } = useTrip();
  const inputRef = useRef<HTMLInputElement>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const entries = await Promise.all(
        attachments.map(async (file) => {
          if (file.preview_url || !file.file_path || file.file_path.startsWith("local")) return null;
          const url = await signedAttachmentUrl(file.file_path);
          return url ? ([file.id, url] as const) : null;
        }),
      );
      if (cancelled) return;
      setUrls(Object.fromEntries(entries.filter((entry) => entry !== null)));
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [attachments]);

  function onFile(file: File | undefined) {
    if (!file) return;
    void addAttachment(file);
    if (inputRef.current) inputRef.current.value = "";
  }

  function openFile(fileId: string, previewUrl: string | undefined) {
    const url = previewUrl || urls[fileId];
    if (!url) {
      toast("這個檔案現在打不開");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-semibold">附加檔案</h2>
        {canEdit ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-[13px] font-semibold text-[#E36A45]"
          >
            <Plus className="mr-0.5 inline size-3.5" />
            新增
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,image/*"
        className="hidden"
        onChange={(event) => onFile(event.target.files?.[0])}
      />
      <div className={cardClass}>
        {attachments.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-[#8A8178]">
            可以放 PDF、圖片、電子機票或訂房確認
          </p>
        ) : (
          <ul className="divide-y divide-[#F0E9E0]">
            {attachments.map((file) => {
              const image = file.mime_type.startsWith("image/");
              const Icon = image ? ImageIcon : file.mime_type.includes("pdf") ? FileText : Paperclip;
              return (
                <li key={file.id} className="flex items-center gap-3 px-3.5 py-3">
                  <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#F6F1EA] text-[#6F6760]">
                    {image && (file.preview_url || urls[file.id]) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={file.preview_url || urls[file.id]} alt="" className="size-full object-cover" />
                    ) : (
                      <Icon className="size-5" />
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => openFile(file.id, file.preview_url)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate font-medium">{file.name}</p>
                    <p className="text-[13px] text-[#8A8178]">{formatBytes(file.size_bytes)}</p>
                  </button>
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() => deleteAttachment(file.id)}
                      className="grid size-8 place-items-center rounded-full text-[#8A8178]"
                      aria-label={`刪除${file.name}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
