import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { NotFoundMessage } from "@/components/layout/not-found-message";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <NotFoundMessage />
      </main>
      <Footer />
    </>
  );
}
