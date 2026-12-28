import { SearchBox } from "@/components/ui/search-box";
import { getText } from "@/i18n/server";

export async function NotFoundMessage() {
  const { t } = await getText();
  return (
    <div className="wrap py-16 md:py-24">
      <h1 className="text-3xl md:text-4xl">{t.notFoundTitle}</h1>
      <p className="mt-3 mb-8 text-muted">{t.notFoundText}</p>
      <div className="max-w-2xl">
        <SearchBox />
      </div>
    </div>
  );
}
