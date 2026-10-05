"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/trip/ui";
import { createClient } from "@/lib/supabase/client";

export function AuthPanel({ nextPath }: { nextPath: string }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function sendLink() {
    const supabase = createClient();
    if (!supabase) return;
    const address = email.trim();
    if (!address.includes("@")) {
      toast.error("請輸入 Email");
      return;
    }
    setPending(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: address,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    setPending(false);
    if (error) {
      toast.error("寄信失敗，請稍後再試");
      return;
    }
    setSent(true);
    toast.success("登入信已寄出");
  }

  async function verifyCode() {
    const supabase = createClient();
    if (!supabase) return;
    setPending(true);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email",
    });
    setPending(false);
    if (error) {
      toast.error("驗證碼不正確");
      return;
    }
    toast.success("已登入");
  }

  return (
    <div className="rounded-[22px] border border-[#E7E0D6] bg-white p-4 shadow-[0_8px_24px_rgba(80,56,36,0.05)]">
      <h2 className="text-lg font-semibold">用 Email 登入</h2>
      <p className="mt-1 text-sm leading-relaxed text-[#8A8178]">
        我們會寄一封登入連結，也可以直接輸入信裡的 6 位數驗證碼。
      </p>
      <form
        className="mt-4 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (sent && code.trim()) {
            void verifyCode();
            return;
          }
          void sendLink();
        }}
      >
        <Field label="Email">
          <Input
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@email.com"
          />
        </Field>
        {sent ? (
          <Field label="驗證碼">
            <Input
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="6 位數"
              maxLength={8}
            />
          </Field>
        ) : null}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "請稍候" : sent ? "驗證並進入" : "寄出登入信"}
        </Button>
        {sent ? (
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={pending}
            onClick={() => void sendLink()}
          >
            重新寄送
          </Button>
        ) : null}
      </form>
    </div>
  );
}
