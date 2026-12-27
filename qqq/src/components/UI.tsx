import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CheckCircle2, HeartPulse, Info, X, XCircle } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import type { RequestStatus } from "../data";
import { useStore } from "../store";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand--compact" : ""}`} aria-label="Здоровье">
      <span className="brand__mark" aria-hidden="true">
        <HeartPulse size={23} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="brand__text">
          <strong>здоровье</strong>
          <small>личный кабинет</small>
        </span>
      )}
    </div>
  );
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 42, clipPath: "inset(0 0 16% 0)" }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <Reveal className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="page-heading__actions">{actions}</div>}
    </Reveal>
  );
}

export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            className={`modal ${wide ? "modal--wide" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="modal__header">
              <div>
                {eyebrow && <span className="eyebrow">{eyebrow}</span>}
                <h2 id="modal-title">{title}</h2>
              </div>
              <button className="icon-button" onClick={onClose} aria-label="Закрыть окно" autoFocus>
                <X size={20} />
              </button>
            </header>
            <div className="modal__body">{children}</div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const className = {
    "На проверке": "status--review",
    "В работе": "status--progress",
    Готово: "status--ready",
    Отменено: "status--cancelled",
  }[status];
  return <span className={`status ${className}`}><i />{status}</span>;
}

export function GradeBadge({ grade }: { grade: number | "Норма" }) {
  if (grade === "Норма") return <span className="grade grade--pass">Норма</span>;
  return <span className={`grade grade--${grade}`}>{grade}</span>;
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      {icon && <span className="empty-state__icon">{icon}</span>}
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} eyebrow="Подтвердите действие">
      <p className="modal__lead">{text}</p>
      <div className="modal__actions">
        <button className="button button--ghost" onClick={onClose}>Назад</button>
        <button className="button button--danger" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}

export function ToastViewport() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="toast-viewport" aria-live="polite" aria-atomic="false">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            className={`toast toast--${toast.tone}`}
            layout
            initial={{ opacity: 0, x: 36, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.97 }}
          >
            <span className="toast__icon">
              {toast.tone === "success" ? <CheckCircle2 size={20} /> : toast.tone === "danger" ? <XCircle size={20} /> : <Info size={20} />}
            </span>
            <div><strong>{toast.title}</strong>{toast.text && <p>{toast.text}</p>}</div>
            <button onClick={() => dismissToast(toast.id)} aria-label="Закрыть уведомление"><X size={17} /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" className={`toggle ${checked ? "toggle--on" : ""}`} role="switch" aria-checked={checked} aria-label={label} onClick={onChange}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }}>{checked && <Check size={11} />}</motion.span>
    </button>
  );
}
