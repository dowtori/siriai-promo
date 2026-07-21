import type {
  Segment,
  SegmentId,
  Creator,
  CreatorTier,
  Metric,
  CategorySlice,
  FollowerBucket,
} from "./types";
import { INFLUENCERS, POOL, type Influencer } from "./influencers";

/* ──────────────────────────────────────────────────────────────
   2 세그먼트: 뷰티(색조) / 스킨케어.
   로스터·차트·다운로드 데이터는 전부 lib/influencers.ts 의 실측값을 사용한다.
   팔로워·ER·도달·오디언스 등 어떤 수치도 난수로 생성하지 않는다.
─────────────────────────────────────────────────────────────── */

function fmtK(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return Math.round(n / 1_000) + "K";
  return String(Math.round(n));
}

/** 팔로워 규모 → 티어. NANO <1만 · MICRO 1만~10만 · MACRO 10만~100만 · MEGA 100만+ */
function tierOf(followers: number): CreatorTier {
  if (followers >= 1_000_000) return "MEGA";
  if (followers >= 100_000) return "MACRO";
  if (followers >= 10_000) return "MICRO";
  return "NANO";
}

const TIER_ORDER: CreatorTier[] = ["NANO", "MICRO", "MACRO", "MEGA"];
const AGE_ORDER = ["13-17", "18-24", "25-34", "35-44", "45-54", "55-64", "65-"];

function buildSegmentData(list: Influencer[]) {
  // 로스터 — 팔로워 내림차순 정렬 후 순위 부여
  const ranked = list
    .map((inf) => ({
      handle: inf.handle,
      photo: inf.photos[0] ?? "",
      fullName: inf.fullName,
      url: inf.url,
      category: inf.category,
      followers: fmtK(inf.followers),
      followersRaw: inf.followers,
      validFollowers: inf.validFollowers,
      er: inf.er,
      avgReach: inf.avgReach,
      avgReachStr: fmtK(inf.avgReach),
      avgFeedLikes: inf.avgFeedLikes,
      avgVideoViews: inf.avgVideoViews,
      avgVideoLikes: inf.avgVideoLikes,
      avgComments: inf.avgComments,
      audienceGender: inf.audienceGender,
      audienceAge: inf.audienceAge,
      cpr: inf.cpr,
      adCost: inf.adCost,
      tier: tierOf(inf.followers),
    }))
    .sort((a, b) => b.followersRaw - a.followersRaw);

  const creators: Creator[] = ranked.map((c, i) => ({ ...c, rank: i + 1 }));

  // 합산 도달 = 예상 평균 도달의 합
  const reachSum = list.reduce((s, i) => s + i.avgReach, 0);
  // 평균 인게이지먼트 = ER 평균
  const avgEng = list.length ? list.reduce((s, i) => s + i.er, 0) / list.length : 0;
  // 여성 오디언스 비중 = 오디언스 성별이 '여성'인 크리에이터 비율
  const femaleShare = list.length
    ? (list.filter((i) => i.audienceGender.trim() === "여성").length / list.length) * 100
    : 0;

  // 티어 분포 (실측 팔로워 기준)
  const followers: FollowerBucket[] = TIER_ORDER.map((t) => ({
    label: t,
    value: list.filter((i) => tierOf(i.followers) === t).length,
  }));

  // 오디언스 연령 분포
  const ageCounts = new Map<string, number>();
  list.forEach((i) => {
    const a = i.audienceAge?.trim() || "기타";
    ageCounts.set(a, (ageCounts.get(a) ?? 0) + 1);
  });
  const total = list.length || 1;
  const audienceAges: CategorySlice[] = [...ageCounts.entries()]
    .sort((a, b) => {
      const ia = AGE_ORDER.indexOf(a[0]);
      const ib = AGE_ORDER.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    })
    .map(([name, count]) => ({ name, pct: Math.round((count / total) * 100) }));

  return { creators, reach: fmtK(reachSum), avgEng, femaleShare, followers, audienceAges };
}

const bd = buildSegmentData(INFLUENCERS.beauty);
const sd = buildSegmentData(INFLUENCERS.skincare);

function metrics(d: ReturnType<typeof buildSegmentData>, poolCount: number): Metric[] {
  return [
    { label: "네트워크 크리에이터", value: String(poolCount), unit: "명", caption: "매칭 가능 풀 규모" },
    {
      label: "로스터 합산 도달",
      value: d.reach,
      delta: `선별 ${d.creators.length}인`,
      caption: "선별 크리에이터 예상 도달 합산",
    },
    { label: "평균 인게이지먼트", value: d.avgEng.toFixed(1), unit: "%", caption: "선별 로스터 ER 기준" },
    {
      label: "여성 오디언스 비중",
      value: d.femaleShare.toFixed(0),
      unit: "%",
      caption: "오디언스 성별 기준",
    },
  ];
}

const beauty: Segment = {
  id: "beauty",
  label: "뷰티 · 색조",
  kicker: "SEGMENT — COLOR & MAKEUP",
  thesis:
    "색조·메이크업 브랜드를 위한 크리에이터 라인업입니다. 발색과 무드를 직관적으로 전달하는 색조 전문 크리에이터로 신제품의 첫인상을 설계합니다.",
  accent: {
    base: "#e62e61",
    deep: "#ffd3df",
    soft: "rgba(230, 46, 97, 0.30)",
    tint: "rgba(230, 46, 97, 0.14)",
  },
  reach: bd.reach,
  metrics: metrics(bd, POOL.beauty),
  audienceAges: bd.audienceAges,
  followers: bd.followers,
  creators: bd.creators,
};

const skincare: Segment = {
  id: "skincare",
  label: "스킨케어",
  kicker: "SEGMENT — SKINCARE & DERMA",
  thesis:
    "스킨케어·더마 브랜드를 위한 신뢰 기반 라인업입니다. 루틴·성분 콘텐츠에 강한 크리에이터의 진정성으로 효능 메시지에 근거를 부여하고 재구매로 연결합니다.",
  accent: {
    base: "#ffc70d",
    deep: "#ffeaa0",
    soft: "rgba(255, 199, 13, 0.30)",
    tint: "rgba(255, 199, 13, 0.14)",
  },
  reach: sd.reach,
  metrics: metrics(sd, POOL.skincare),
  audienceAges: sd.audienceAges,
  followers: sd.followers,
  creators: sd.creators,
};

export const SEGMENTS: Record<SegmentId, Segment> = { beauty, skincare };

export function getSegment(id: SegmentId): Segment {
  return SEGMENTS[id];
}

/* ──────────────────────────────────────────────────────────────
   구분(시트 D열)이 비어 있는 브랜드 — 카테고리를 단정하는 노출 문구를 중립으로.
   로스터/차트/데이터는 스킨케어 것을 그대로 쓰되, 카피만 중립화한다.
─────────────────────────────────────────────────────────────── */
const NEUTRAL_COPY = {
  label: "추천 라인업",
  kicker: "SIRIAI — CURATED SELECTION",
  thesis:
    "브랜드의 감도에 맞춰 선별한 크리에이터 라인업입니다. 카테고리와 타깃을 공유해 주시면, 더 정밀하게 맞춘 라인업으로 다시 제안드립니다.",
} as const;

/** 회사에 맞는 세그먼트.
 *  - '네트워크 크리에이터(매칭 가능 풀)' 지표는 브랜드별 사전 산정값(company.poolSize)으로 덮어쓴다.
 *    값은 서버에서만 결정되어 렌더 페이로드에 최종 숫자로만 실린다(생성 로직은 클라이언트로 가지 않음).
 *  - 구분값이 없으면 노출 문구를 중립으로 덮어쓴다(로스터/차트 데이터는 동일). */
export function getSegmentForCompany(company: {
  segment: SegmentId;
  gubun: string;
  poolSize: number;
}): Segment {
  const base = getSegment(company.segment);
  const metrics = base.metrics.map((m, i) =>
    i === 0 ? { ...m, value: String(company.poolSize) } : m,
  );
  const withPool: Segment = { ...base, metrics };
  if (company.gubun.trim()) return withPool;
  return { ...withPool, ...NEUTRAL_COPY };
}
