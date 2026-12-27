import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { PageId } from "./data";
import { StoreProvider } from "./store";
import { Layout, pageTitles } from "./components/Layout";
import { ToastViewport } from "./components/UI";
import { Overview } from "./pages/Overview";
import { Gradebook } from "./pages/Gradebook";
import { Schedule } from "./pages/Schedule";
import { NewRequest, Requests } from "./pages/Requests";
import { Documents } from "./pages/Documents";
import { Profile } from "./pages/Profile";

const pages: PageId[] = ["overview", "gradebook", "schedule", "requests", "new-request", "documents", "profile"];

const pageFromHash = (): PageId => {
  const value = window.location.hash.replace(/^#\/?/, "") as PageId;
  return pages.includes(value) ? value : "overview";
};

function AppContent() {
  const [page, setPage] = useState<PageId>(pageFromHash);
  const reduce = useReducedMotion();

  useEffect(() => {
    const handleHash = () => setPage(pageFromHash());
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  useEffect(() => {
    document.title = `${pageTitles[page]} — Здоровье`;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [page]);

  const navigate = (target: PageId) => {
    if (target === page) {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      return;
    }
    window.location.hash = `/${target}`;
    setPage(target);
  };

  const content = (() => {
    switch (page) {
      case "gradebook": return <Gradebook />;
      case "schedule": return <Schedule />;
      case "requests": return <Requests navigate={navigate} />;
      case "new-request": return <NewRequest navigate={navigate} />;
      case "documents": return <Documents navigate={navigate} />;
      case "profile": return <Profile />;
      default: return <Overview navigate={navigate} />;
    }
  })();

  return (
    <Layout page={page} navigate={navigate}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={page} className="page-transition" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
          {content}
        </motion.div>
      </AnimatePresence>
      <ToastViewport />
    </Layout>
  );
}

export default function App() {
  return <StoreProvider><AppContent /></StoreProvider>;
}
