import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  createInitialNotifications,
  createInitialRequests,
  emptyDraft,
  initialProfile,
  services,
  type AppNotification,
  type CabinetRequest,
  type PatientProfile,
  type RequestDraft,
} from "./data";

export function usePersistentState<T>(key: string, initialValue: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) return JSON.parse(saved) as T;
    } catch {
      // The cabinet stays usable when storage is blocked.
    }
    return typeof initialValue === "function" ? (initialValue as () => T)() : initialValue;
  });

  const update = useCallback(
    (next: T | ((current: T) => T)) => {
      setValue((current) => {
        const resolved = typeof next === "function" ? (next as (current: T) => T)(current) : next;
        try {
          localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Keep state in memory if storage is unavailable.
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, update] as const;
}

interface Toast {
  id: number;
  title: string;
  text?: string;
  tone: "success" | "info" | "danger";
}

interface Preferences {
  requestUpdates: boolean;
  scheduleChanges: boolean;
  gradeUpdates: boolean;
  compactMode: boolean;
}

interface StoreValue {
  requests: CabinetRequest[];
  profile: PatientProfile;
  notifications: AppNotification[];
  draft: RequestDraft;
  preferences: Preferences;
  toasts: Toast[];
  setProfile: (profile: PatientProfile) => void;
  setDraft: (draft: RequestDraft | ((current: RequestDraft) => RequestDraft)) => void;
  setPreferences: (preferences: Preferences | ((current: Preferences) => Preferences)) => void;
  addRequest: (draft: RequestDraft, attachmentNames: string[]) => string;
  cancelRequest: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  notify: (title: string, text?: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

const defaultPreferences: Preferences = {
  requestUpdates: true,
  scheduleChanges: true,
  gradeUpdates: true,
  compactMode: false,
};

const storageKeys = [
  "zdorovie.requests.v1",
  "zdorovie.profile.v1",
  "zdorovie.notifications.v1",
  "zdorovie.draft.v1",
  "zdorovie.preferences.v1",
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = usePersistentState<CabinetRequest[]>(storageKeys[0], createInitialRequests);
  const [profile, setProfile] = usePersistentState<PatientProfile>(storageKeys[1], initialProfile);
  const [notifications, setNotifications] = usePersistentState<AppNotification[]>(storageKeys[2], createInitialNotifications);
  const [draft, setDraft] = usePersistentState<RequestDraft>(storageKeys[3], emptyDraft);
  const [preferences, setPreferences] = usePersistentState<Preferences>(storageKeys[4], defaultPreferences);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, text?: string, tone: Toast["tone"] = "success") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((current) => [...current.slice(-2), { id, title, text, tone }]);
      window.setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast],
  );

  const addRequest = useCallback(
    (requestDraft: RequestDraft, attachmentNames: string[]) => {
      const service = services.find((item) => item.id === requestDraft.serviceId) ?? services[0];
      const id = `ЗД-${String(Date.now()).slice(-6)}`;
      const now = new Date().toISOString();
      const newRequest: CabinetRequest = {
        id,
        serviceId: service.id,
        title: service.title,
        createdAt: now,
        desiredDate: new Date(`${requestDraft.desiredDate}T12:00:00`).toISOString(),
        delivery: requestDraft.delivery,
        copies: requestDraft.copies,
        comment: requestDraft.comment.trim(),
        status: "На проверке",
        attachmentNames,
        timeline: [
          { title: "Заявка создана", description: "Черновик проверен и сохранён в личном кабинете", date: now, done: true },
          { title: "Проверка данных", description: "Заявка ожидает обработки регистратурой", date: now, done: true },
          { title: "Подготовка", description: "Начнётся после проверки заявки", date: "", done: false },
        ],
      };
      setRequests((current) => [newRequest, ...current]);
      setNotifications((current) => [
        {
          id: `request-${id}`,
          title: "Заявка сохранена",
          text: `${service.title}: ${id}. Статус — «На проверке».`,
          date: now,
          read: false,
          kind: "request",
          requestId: id,
        },
        ...current,
      ]);
      setDraft(emptyDraft);
      return id;
    },
    [setDraft, setNotifications, setRequests],
  );

  const cancelRequest = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setRequests((current) =>
        current.map((request) =>
          request.id === id
            ? {
                ...request,
                status: "Отменено",
                timeline: [
                  ...request.timeline,
                  { title: "Заявка отменена", description: "Отменено пациентом в личном кабинете", date: now, done: true },
                ],
              }
            : request,
        ),
      );
      setNotifications((current) => [
        {
          id: `cancel-${id}-${Date.now()}`,
          title: "Заявка отменена",
          text: `${id} больше не будет передаваться в работу.`,
          date: now,
          read: false,
          kind: "request",
          requestId: id,
        },
        ...current,
      ]);
    },
    [setNotifications, setRequests],
  );

  const markNotificationRead = useCallback(
    (id: string) => setNotifications((current) => current.map((item) => (item.id === id ? { ...item, read: true } : item))),
    [setNotifications],
  );

  const markAllNotificationsRead = useCallback(
    () => setNotifications((current) => current.map((item) => ({ ...item, read: true }))),
    [setNotifications],
  );

  const resetDemo = useCallback(() => {
    storageKeys.forEach((key) => localStorage.removeItem(key));
    window.location.reload();
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      requests,
      profile,
      notifications,
      draft,
      preferences,
      toasts,
      setProfile,
      setDraft,
      setPreferences,
      addRequest,
      cancelRequest,
      markNotificationRead,
      markAllNotificationsRead,
      notify,
      dismissToast,
      resetDemo,
    }),
    [
      requests,
      profile,
      notifications,
      draft,
      preferences,
      toasts,
      setProfile,
      setDraft,
      setPreferences,
      addRequest,
      cancelRequest,
      markNotificationRead,
      markAllNotificationsRead,
      notify,
      dismissToast,
      resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
