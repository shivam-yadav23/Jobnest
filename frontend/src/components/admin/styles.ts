const BASE = "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 font-semibold disabled:opacity-50";

export const BUTTON = {
  main: `${BASE} bg-apply text-white hover:brightness-110`,
  plain: `${BASE} border border-line bg-surface hover:border-ink`,
  danger: `${BASE} bg-urgent text-white hover:brightness-110`,
};
