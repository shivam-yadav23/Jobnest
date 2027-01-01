import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export function Logo() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-1.5 text-xl leading-none font-heading font-extrabold tracking-tight sm:gap-2 sm:text-2xl">
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="6" className="fill-on-board" />
        <rect x="5" y="6" width="22" height="20" rx="2.5" fill="#fff" />
        <path d="M5 8.500A2.500 2.500 0 0 1 7.500 6h17A2.500 2.500 0 0 1 27 8.500V13H5z" className="fill-board" />
        <path d="m11 19.500 3.500 3.500 6.500-7" className="fill-none stroke-on-board" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{SITE_NAME}</span>
    </Link>
  );
}
