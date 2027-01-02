import { HeaderActions } from "./header-actions";
import { Logo } from "./logo";
import { MainNav } from "./main-nav";

export function Header() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="wrap flex h-16 items-center gap-1 sm:gap-3 md:h-[4.5rem]">
        <Logo />
        <MainNav className="ml-4 max-lg:hidden" />
        <div className="-mr-2 ml-auto flex items-center sm:mr-0 sm:gap-1">
          <HeaderActions />
        </div>
      </div>
      <MainNav className="overflow-x-auto border-t border-line px-1.5 py-1 sm:px-2 lg:hidden" />
    </header>
  );
}
