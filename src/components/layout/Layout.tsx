import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

export default function Layout() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) return;

    const id = hash.slice(1);
    const scrollToTarget = () => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    scrollToTarget();

    // Gambar/font di atas target bisa menggeser layout setelah scroll pertama,
    // jadi posisi dirapikan lagi ketika semua resource selesai dimuat.
    const frame = requestAnimationFrame(scrollToTarget);
    const onLoad = () => scrollToTarget();

    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("load", onLoad);
    };
  }, [hash, pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-primary-element-0">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
