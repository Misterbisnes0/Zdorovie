import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Bell,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  FileBadge2,
  FilePlus2,
  Files,
  HeartPulse,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings2,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { metrics, services, type PageId } from "../data";
import { useStore } from "../store";
import { relativeDate } from "../utils";
import { Logo, Modal } from "./UI";

export const pageTitles: Record<PageId, string> = {
  overview: "Главная",
  gradebook: "Показатели",
  schedule: "Расписание",
  requests: "Мои заявки",
  "new-request": "Новая заявка",
  documents: "Документы",
  profile: "Профиль и настройки",
};

const navigation: { id: PageId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Главная", icon: LayoutDashboard },
  { id: "gradebook", label: "Показатели", icon: Activity },
  { id: "schedule", label: "Расписание", icon: CalendarDays },
  { id: "requests", label: "Заявки", icon: Files },
  { id: "documents", label: "Документы", icon: FileBadge2 },
];

export function Layout({ page, navigate, children }: { page: PageId; navigate: (page: PageId) => void; children: ReactNode }) {
  const { profile, requests, notifications, preferences, markNotificationRead, markAllNotificationsRead } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const visibleNotifications = notifications.filter((item) =>
    item.kind === "request" ? preferences.requestUpdates : item.kind === "schedule" ? preferences.scheduleChanges : item.kind === "grade" ? preferences.gradeUpdates : true,
  );
  const unread = visibleNotifications.filter((item) => !item.read).length;
  const activeRequests = requests.filter((item) => item.status === "На проверке" || item.status === "В работе").length;

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) setNotificationsOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (target: PageId) => {
    navigate(target);
    setMenuOpen(false);
    setNotificationsOpen(false);
  };

  return (
    <div className={`app-shell ${preferences.compactMode ? "app-shell--compact" : ""}`}>
      <aside className="sidebar">
        <button className="sidebar__brand" onClick={() => go("overview")} aria-label="На главную"><Logo /></button>
        <button className="sidebar__new button button--primary" onClick={() => go("new-request")}>
          <Plus size={18} /> Новая заявка
        </button>
        <nav className="sidebar__nav" aria-label="Основная навигация">
          <span className="sidebar__label">Кабинет здоровья</span>
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = page === item.id || (page === "new-request" && item.id === "requests");
            return (
              <button key={item.id} className={`nav-item ${active ? "nav-item--active" : ""}`} onClick={() => go(item.id)}>
                {active && <motion.span className="nav-item__active" layoutId="active-nav" transition={{ type: "spring", stiffness: 400, damping: 35 }} />}
                <Icon size={19} />
                <span>{item.label}</span>
                {item.id === "requests" && activeRequests > 0 && <b>{activeRequests}</b>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar__bottom">
          <button className="nav-item" onClick={() => go("profile")}><CircleHelp size={19} /><span>Помощь и поддержка</span></button>
          <button className={`nav-item ${page === "profile" ? "nav-item--active" : ""}`} onClick={() => go("profile")}><Settings2 size={19} /><span>Настройки</span></button>
          <button className="student-mini" onClick={() => go("profile")}>
            <span className="avatar">{profile.initials}</span>
            <span><strong>{profile.shortName}</strong><small>{profile.district} · {profile.age}</small></span>
            <ChevronRight size={17} />
          </button>
        </div>
      </aside>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button className="drawer-backdrop" aria-label="Закрыть меню" onClick={() => setMenuOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside className="mobile-drawer" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 350, damping: 35 }}>
              <div className="mobile-drawer__head"><Logo /><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Закрыть меню"><X size={20} /></button></div>
              <button className="button button--primary" onClick={() => go("new-request")}><Plus size={18} /> Новая заявка</button>
              <nav className="sidebar__nav">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return <button key={item.id} className={`nav-item ${page === item.id ? "nav-item--active" : ""}`} onClick={() => go(item.id)}><Icon size={19} /><span>{item.label}</span></button>;
                })}
                <button className={`nav-item ${page === "profile" ? "nav-item--active" : ""}`} onClick={() => go("profile")}><UserRound size={19} /><span>Профиль</span></button>
              </nav>
              <div className="mobile-drawer__student"><span className="avatar">{profile.initials}</span><div><strong>{profile.name}</strong><p>{profile.clinic}</p></div></div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="workspace">
        <header className="topbar">
          <div className="topbar__left">
            <button className="icon-button topbar__menu" onClick={() => setMenuOpen(true)} aria-label="Открыть меню"><Menu size={21} /></button>
            <span className="topbar__section">{pageTitles[page]}</span>
          </div>
          <div className="topbar__right">
            <button className="search-trigger" onClick={() => setSearchOpen(true)}><Search size={17} /><span>Поиск по кабинету</span><kbd>Ctrl K</kbd></button>
            <div className="notifications" ref={notificationRef}>
              <button className={`icon-button notification-button ${notificationsOpen ? "is-active" : ""}`} onClick={() => setNotificationsOpen((value) => !value)} aria-label={`Уведомления: ${unread} непрочитанных`}>
                <Bell size={20} />{unread > 0 && <span>{unread}</span>}
              </button>
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div className="notification-panel" initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }}>
                    <div className="notification-panel__head"><div><strong>Уведомления</strong><span>{unread ? `${unread} новых` : "Всё прочитано"}</span></div>{unread > 0 && <button onClick={markAllNotificationsRead}>Прочитать все</button>}</div>
                    <div className="notification-list">
                      {visibleNotifications.slice(0, 6).map((item) => (
                        <button key={item.id} className={`notification-item ${!item.read ? "notification-item--unread" : ""}`} onClick={() => { markNotificationRead(item.id); go(item.kind === "schedule" ? "schedule" : item.kind === "grade" ? "gradebook" : item.requestId ? "requests" : "overview"); }}>
                          <i /><div><strong>{item.title}</strong><p>{item.text}</p><small>{relativeDate(item.date)}</small></div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button className="topbar__profile" onClick={() => go("profile")} aria-label="Открыть профиль"><span className="avatar">{profile.initials}</span><span>{profile.shortName}</span></button>
          </div>
        </header>
        <main className="main-content">{children}</main>
        <footer className="app-footer"><span>Здоровье · поликлиника «Зелёный сад»</span><button onClick={() => go("profile")}>Поддержка</button><span>Демо-данные хранятся только на этом устройстве</span></footer>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Мобильная навигация">
        {navigation.filter((item) => item.id !== "documents").map((item) => {
          const Icon = item.icon;
          return <button key={item.id} className={page === item.id || (page === "new-request" && item.id === "requests") ? "is-active" : ""} onClick={() => go(item.id)}><Icon size={20} /><span>{item.label}</span></button>;
        })}
        <button className={page === "profile" ? "is-active" : ""} onClick={() => go("profile")}><UserRound size={20} /><span>Профиль</span></button>
      </nav>

      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} navigate={go} />
    </div>
  );
}

interface SearchResult {
  id: string;
  title: string;
  meta: string;
  page: PageId;
  icon: typeof HeartPulse;
  serviceId?: string;
}

function GlobalSearch({ open, onClose, navigate }: { open: boolean; onClose: () => void; navigate: (page: PageId) => void }) {
  const { requests, setDraft } = useStore();
  const [query, setQuery] = useState("");
  useEffect(() => { if (!open) setQuery(""); }, [open]);
  const normalized = query.trim().toLocaleLowerCase("ru");
  const results = useMemo<SearchResult[]>(() => {
    if (!normalized) return [];
    const metricResults = metrics
      .filter((item) => `${item.title} ${item.doctor} ${item.value}`.toLocaleLowerCase("ru").includes(normalized))
      .slice(0, 4)
      .map((item) => ({ id: item.id, title: item.title, meta: `${item.quarter} квартал · ${item.doctor}`, page: "gradebook" as PageId, icon: Activity }));
    const requestResults = requests
      .filter((request) => `${request.title} ${request.id}`.toLocaleLowerCase("ru").includes(normalized))
      .slice(0, 3)
      .map((request) => ({ id: request.id, title: request.title, meta: `${request.id} · ${request.status}`, page: "requests" as PageId, icon: Files }));
    const serviceResults = services
      .filter((service) => service.title.toLocaleLowerCase("ru").includes(normalized))
      .slice(0, 3)
      .map((service) => ({ id: service.id, title: service.title, meta: `Новая заявка · ${service.turnaround}`, page: "new-request" as PageId, icon: FilePlus2, serviceId: service.id }));
    return [...metricResults, ...requestResults, ...serviceResults];
  }, [normalized, requests]);

  const choose = (result: (typeof results)[number]) => {
    if (result.serviceId) setDraft((current) => ({ ...current, serviceId: result.serviceId! }));
    navigate(result.page);
    onClose();
  };

  const quickLinks: { label: string; text: string; page: PageId; icon: typeof HeartPulse }[] = [
    { label: "Открыть показатели", text: "Анализы, осмотры и индексы самочувствия", page: "gradebook", icon: Activity },
    { label: "Расписание недели", text: "Приёмы, тренировки и лаборатория", page: "schedule", icon: CalendarDays },
    { label: "Записаться или заказать справку", text: "Создать новую заявку", page: "new-request", icon: FilePlus2 },
  ];

  return (
    <Modal open={open} onClose={onClose} title="Поиск по кабинету" eyebrow="Быстрый переход" wide>
      <div className="global-search">
        <label className="global-search__input"><Search size={21} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Показатель, врач или номер заявки" autoFocus /><kbd>Esc</kbd></label>
        {!normalized ? (
          <div className="search-results"><span className="search-results__label">Часто открывают</span>{quickLinks.map((item) => { const Icon = item.icon; return <button key={item.page} className="search-result" onClick={() => { navigate(item.page); onClose(); }}><span><Icon size={19} /></span><div><strong>{item.label}</strong><small>{item.text}</small></div><ChevronRight size={17} /></button>; })}</div>
        ) : results.length ? (
          <div className="search-results"><span className="search-results__label">Найдено: {results.length}</span>{results.map((result) => { const Icon = result.icon; return <button key={`${result.page}-${result.id}`} className="search-result" onClick={() => choose(result)}><span><Icon size={19} /></span><div><strong>{result.title}</strong><small>{result.meta}</small></div><ChevronRight size={17} /></button>; })}</div>
        ) : (
          <div className="search-empty"><Search size={28} /><strong>Ничего не найдено</strong><p>Проверьте запрос или попробуйте ввести только часть названия.</p></div>
        )}
      </div>
    </Modal>
  );
}
