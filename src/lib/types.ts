export type SegmentId = "beauty" | "skincare";

export type { Company } from "./companies";

/** 팔로워 규모 기준 티어.
 *  NANO <1만 · MICRO 1만~10만 · MACRO 10만~100만 · MEGA 100만+ */
export type CreatorTier = "NANO" | "MICRO" | "MACRO" | "MEGA";

export interface Creator {
  rank: number;
  handle: string;
  /** thumbnail photo path */
  photo: string;
  /** 이름(full-name) — 다운로드용 */
  fullName: string;
  /** 인스타그램 URL */
  url: string;
  /** 실측 카테고리(뷰티/패션/일상 등) — 다운로드용, 프론트 표에는 노출하지 않음 */
  category: string;
  /** 포맷된 팔로워 문자열 (예: 34K) */
  followers: string;
  /** 팔로워 원값 — 정렬·합계·다운로드용 */
  followersRaw: number;
  /** 예상 유효 팔로워 수 */
  validFollowers: number;
  /** 인게이지먼트율(%) */
  er: number;
  /** 예상 평균 도달 수 */
  avgReach: number;
  /** 포맷된 예상 도달 문자열 */
  avgReachStr: string;
  avgFeedLikes: number;
  avgVideoViews: number;
  avgVideoLikes: number;
  avgComments: number;
  /** 오디언스 성별 (여성/남성/빈값) */
  audienceGender: string;
  /** 오디언스 연령대 (예: 25-34) */
  audienceAge: string;
  /** 예상 CPR */
  cpr: number;
  /** 예상 광고비(원) */
  adCost: number;
  tier: CreatorTier;
}

export interface Metric {
  label: string;
  value: string;
  unit?: string;
  delta?: string;
  caption: string;
}

/** 도넛 슬라이스 (오디언스 연령 분포 등). name=라벨, pct=비중(%) */
export interface CategorySlice {
  name: string;
  pct: number;
}

export interface FollowerBucket {
  label: string;
  value: number;
}

export interface Accent {
  base: string;
  deep: string;
  soft: string;
  tint: string;
}

export interface Segment {
  id: SegmentId;
  label: string;
  kicker: string;
  thesis: string;
  accent: Accent;
  /** 포맷된 합산 도달 (헤더 Total Reach) */
  reach: string;
  metrics: Metric[];
  /** 오디언스 연령 분포 — 도넛 차트 */
  audienceAges: CategorySlice[];
  /** 티어 분포 — 막대 차트 */
  followers: FollowerBucket[];
  creators: Creator[];
}
