import { Search } from "lucide-react";
import Form from "next/form";
import { getText } from "@/i18n/server";

export async function SearchBox() {
  const { t } = await getText();
  return (
    <Form action="/jobs" role="search" className="flex rounded-lg border-2 border-on-board bg-surface text-ink dark:border-board">
      <label htmlFor="home-search" className="sr-only">
        {t.searchLabel}
      </label>
      <input
        id="home-search"
        name="q"
        type="search"
        maxLength={100}
        autoComplete="off"
        placeholder={t.searchPlaceholder}
        className="h-14 min-w-0 flex-1 rounded-l-md bg-transparent px-4 text-lg placeholder:text-muted md:h-16"
      />
      <button
        type="submit"
        className="flex min-w-14 items-center justify-center gap-2 rounded-r-md bg-on-board px-4 font-bold text-white md:px-7 md:text-lg dark:bg-board dark:text-on-board"
      >
        <Search className="size-5" aria-hidden="true" />
        <span className="max-sm:sr-only">{t.search}</span>
      </button>
    </Form>
  );
}
