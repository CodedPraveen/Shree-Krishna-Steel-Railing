export const WORK_TYPES = [
  "Balcony railing",
  "Staircase railing",
  "Gate / grill",
  "Other",
] as const;
export type WorkType = (typeof WORK_TYPES)[number];
