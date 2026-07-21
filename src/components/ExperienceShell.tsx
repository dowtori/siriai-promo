"use client";

import Link from "next/link";
import type { Company, Segment } from "@/lib/types";
import SiriMark from "./SiriMark";
import ListView from "./ListView";
import BilingualLead from "./BilingualLead";
import { INQUIRY_URL, HOMEPAGE_URL, PORTFOLIO_URL } from "@/lib/links";

export default function ExperienceShell({
  segment,
  company,
}: {
  segment: Segment;
  company: Company;
}) {
  const accent = segment.accent;
  const shellStyle = {
    ["--color-accent"]: accent.base,
    ["--color-accent-deep"]: accent.deep,
    ["--color-accent-soft"]: accent.soft,
    ["--accent"]: accent.base,
  } as React.CSSProperties;

  return (
    // pt-3: 헤더의 margin-top이 main 밖으로 상쇄돼 main 자체가 밀려나면서
    // min-h-dvh와 합쳐져 12px 스크롤이 생겼다. 패딩으로 상쇄를 막는다.
    <main style={shellStyle} className="relative min-h-dvh pt-3">
      {/* floating glass nav */}
      <header className="glass sticky top-3 z-30 mx-3 rounded-[16px] md:mx-6 md:top-4">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 md:px-5">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="처음으로" className="text-ink-3 transition-colors hover:text-ink">
              ←
            </Link>
            <a
              href={HOMEPAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="SIRIAI 홈페이지"
              className="transition-opacity hover:opacity-70"
            >
              <SiriMark withWordmark={false} height={17} />
            </a>
            <span className="hidden h-4 w-px bg-line sm:block" />
            <span className="font-display text-[0.98rem] font-medium leading-none">
              {company.brand}
            </span>
            <span
              className="rounded-full px-2.5 py-1 font-display text-[0.58rem] font-medium hairline-sm"
              style={{ background: accent.tint, color: accent.deep }}
            >
              {segment.label}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <ViewToggle accent={accent.base} />
            <a
              href={INQUIRY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ink hidden rounded-full px-4 py-2 text-sm sm:inline-flex"
            >
              문의하기
            </a>
          </div>
        </div>
      </header>

      {/* view — 리스트 단일 뷰 (비주얼은 포트폴리오로 아웃랜딩) */}
      <div className="relative mt-3">
        <ListView segment={segment} company={company} />
      </div>

      {/* mobile sticky CTA */}
      <div className="glass sticky bottom-0 z-20 mx-3 mb-3 rounded-[14px] p-2 sm:hidden">
        <a
          href={INQUIRY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ink w-full justify-center rounded-full py-3 text-sm"
        >
          문의하기 →
        </a>
      </div>

      {/* conversion bridge */}
      <section className="relative border-t border-line bg-paper">
        <div className="relative z-10 mx-auto flex min-h-[34vh] max-w-5xl flex-col items-center justify-center px-6 py-12 text-center md:px-12">
          <p className="kicker" style={{ color: accent.base }}>
            SIRIAI&nbsp;&times;&nbsp;{company.brand}
          </p>
          <BilingualLead
            className="mt-6 font-display text-[clamp(1.8rem,4vw,3rem)] leading-[1.06] tracking-[-0.025em]"
            lines={[
              { en: "The simplest way,", ko: "가장 쉬운 방법으로," },
              { en: "to the most inspired collaboration.", ko: "가장 감각적인 협업을 진행할 수 있습니다." },
            ]}
          />
          <p className="mx-auto mt-6 max-w-md text-[0.95rem] leading-relaxed text-ink-2 text-pretty">
            세그먼트에 맞춘 크리에이터 라인업과 비주얼·데이터 운영까지 — 시리아이(
            <span className="font-jp">しりあい</span>)가 한 팀처럼 움직입니다.
          </p>
          <a
            href={INQUIRY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ink mt-9 px-[1.5em] py-[0.86em] text-[max(13px,0.849vw)]"
          >
            캠페인 문의하기
            <svg viewBox="0 0 15 15" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg">
              <path
                d="M4 11L11 4M11 4H5.5M11 4V9.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
        <footer
          className="relative z-10 border-t border-line bg-paper py-6 text-center kicker"
          style={{ fontSize: 9 }}
        >
          SIRIAI — Creator Intelligence for Beauty · INTERCHARM 2026 · Booth&nbsp;C-24
        </footer>
      </section>
    </main>
  );
}

/* ── view toggle ─────────────────────────────────────────────
   리스트(현재 뷰) · 비주얼(포트폴리오 새 창). 순서: 리스트 → 비주얼. */

function ViewToggle({ accent }: { accent: string }) {
  return (
    <div className="relative flex rounded-full border border-line bg-white/45 p-1">
      <span
        className="relative z-10 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.8rem]"
        style={{ background: accent, color: "#fff" }}
        aria-current="page"
      >
        <RowsIcon />
        <span>리스트</span>
      </span>
      <a
        href={PORTFOLIO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="relative z-10 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.8rem] transition-colors hover:text-ink"
        style={{ color: "var(--color-ink-2)" }}
        aria-label="비주얼 포트폴리오 (새 창)"
      >
        <GridIcon />
        <span>비주얼</span>
        <OutIcon />
      </a>
    </div>
  );
}

function GridIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <rect x="9" y="1.5" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <rect x="1.5" y="9" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <rect x="9" y="9" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function RowsIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
      <line x1="2" y1="4" x2="14" y2="4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="2" y1="8" x2="14" y2="8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="2" y1="12" x2="14" y2="12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function OutIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 15 15" fill="none" aria-hidden className="opacity-70">
      <path
        d="M4 11L11 4M11 4H5.5M11 4V9.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
