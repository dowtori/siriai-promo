"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { submitInquiry } from "@/lib/actions";
import SiriMark from "./SiriMark";

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  brand: string;
  code: string;
  accent: string;
}

export default function InquiryModal({ open, onClose, brand, code, accent }: InquiryModalProps) {
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const data = new FormData(e.currentTarget);
    data.set("code", code);
    const res = await submitInquiry(data);
    setPending(false);
    setMessage(res.message);
    if (res.ok) setDone(true);
  }

  const handleClose = useCallback(() => {
    onClose();
    // reset after the exit animation
    setTimeout(() => {
      setDone(false);
      setMessage("");
    }, 350);
  }, [onClose]);

  // Escape to close + lock background scroll while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, handleClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
            onClick={handleClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="문의하기"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-[24px] border border-line bg-paper-2 p-7 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] md:p-9"
          >
            <button
              onClick={handleClose}
              aria-label="닫기"
              className="absolute right-5 top-5 text-muted transition-colors hover:text-ink"
            >
              ✕
            </button>

            <AnimatePresence mode="wait">
              {done ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-8 text-center"
                >
                  <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full" style={{ background: accent }}>
                    <span className="text-2xl text-white">✓</span>
                  </div>
                  <h3 className="font-display text-2xl font-medium">문의가 접수되었습니다</h3>
                  <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
                    {message}
                  </p>
                  <button
                    onClick={handleClose}
                    className="mt-7 rounded-[2px] border border-line px-6 py-3 text-sm transition-colors hover:border-ink"
                  >
                    닫기
                  </button>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <SiriMark />
                  <h3 className="mt-5 font-display text-[1.7rem] font-medium leading-tight tracking-[-0.022em]">
                    캠페인 협업, 시작해볼까요?
                  </h3>
                  <p className="mt-2 text-sm text-ink-soft">
                    {brand}에 맞춘 제안서를 준비해 회신드리겠습니다.
                  </p>

                  <form onSubmit={onSubmit} className="mt-6 space-y-4">
                    <Field label="담당자명" name="name" placeholder="홍길동" required />
                    <Field
                      label="회사명"
                      name="company"
                      defaultValue={brand}
                      placeholder="브랜드명"
                    />
                    <Field
                      label="이메일"
                      name="email"
                      type="email"
                      placeholder="you@brand.com"
                      required
                    />
                    <div>
                      <label className="font-mono text-[0.58rem] hairline-sm text-muted uppercase">
                        문의 내용
                      </label>
                      <textarea
                        name="message"
                        rows={3}
                        placeholder="관심 있는 세그먼트나 캠페인 규모를 알려주세요."
                        className="mt-2 w-full resize-none rounded-[14px] border border-line bg-white/[0.04] px-3.5 py-3 text-sm outline-none transition focus:border-ink focus:bg-white/[0.07] focus:shadow-[0_0_0_4px_rgba(244,244,243,0.08)]"
                      />
                    </div>

                    {message && !done && (
                      <p className="text-[0.8rem]" style={{ color: accent }}>
                        {message}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={pending}
                      className="btn-ink flex w-full items-center justify-center gap-2 rounded-full px-5 py-4 text-sm disabled:opacity-60"
                    >
                      {pending ? "전송 중…" : "문의 보내기"}
                    </button>
                    <p className="text-center font-mono text-[0.56rem] text-muted">
                      코드 {code} · 제출 시 회신을 위한 정보 수집에 동의하게 됩니다.
                    </p>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="font-mono text-[0.58rem] hairline-sm text-muted uppercase">
        {label}
        {required && <span className="ml-1 text-accent">*</span>}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        autoComplete="off"
        className="mt-2 w-full rounded-[14px] border border-line bg-white/[0.04] px-3.5 py-3 text-sm outline-none transition focus:border-ink focus:bg-white/[0.07] focus:shadow-[0_0_0_4px_rgba(244,244,243,0.08)]"
      />
    </div>
  );
}
