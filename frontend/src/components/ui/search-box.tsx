import { ArrowRight, Search } from "lucide-react";
import Form from "next/form";
import { getText } from "@/i18n/server";

export async function SearchBox() {
  const { t } = await getText();
  return (
    <Form
      action="/jobs"
      role="search"
      className="flex items-center rounded-2xl border border-control bg-white p-1.5 text-on-board outline-offset-2 outline-(--c-focus) has-[input:focus-visible]:outline-3"
    >
      <label htmlFor="home-search" className="sr-only">
        {t.searchLabel}
      </label>
      <Search className="ml-2 size-5 sm:ml-3 shrink-0" aria-hidden="true" />
      <input
        id="home-search"
        name="q"
        type="search"
        enterKeyHint="search"
        maxLength={100}
        autoComplete="off"
        placeholder={t.searchPlaceholder}
        className="h-12 min-w-0 flex-1 bg-transparent px-2.5 text-ellipsis scheme-light placeholder:text-[#565b7b] focus-visible:outline-none md:h-13 md:text-lg"
      />
      <button
        type="submit"
        className="flex h-12 items-center gap-2 rounded-xl bg-search px-4 font-bold text-white -outline-offset-4 outline-white hover:brightness-110 focus-visible:outline-white md:h-13 md:px-6"
      >
        {t.search}
        <ArrowRight className="size-5 max-sm:hidden" aria-hidden="true" />
      </button>
    </Form>
  );
}
