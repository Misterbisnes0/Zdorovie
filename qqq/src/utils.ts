import { metrics, visits, type Metric, type Visit } from "./data";

const toLocalDate = (value: string | Date) => {
  if (value instanceof Date) return new Date(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T12:00:00`);
  return new Date(value);
};

export const formatDate = (value: string, options?: Intl.DateTimeFormatOptions) => {
  if (!value) return "Дата уточняется";
  return new Intl.DateTimeFormat("ru-RU", options ?? { day: "numeric", month: "long", year: "numeric" }).format(toLocalDate(value));
};

export const formatShortDate = (value: string | Date) =>
  new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" }).format(toLocalDate(value));

export const formatTime = (value: string) =>
  new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));

export const relativeDate = (value: string) => {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.max(0, Math.floor(diff / 60000));
  if (minutes < 1) return "только что";
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "вчера";
  if (days < 5) return `${days} дня назад`;
  return formatDate(value, { day: "numeric", month: "long" });
};

export const averageScore = (items: Metric[]) => {
  const numeric = items.filter((item) => typeof item.score === "number");
  if (!numeric.length) return 0;
  return numeric.reduce((sum, item) => sum + Number(item.score), 0) / numeric.length;
};

export const scoreLabel = (score: number | "Норма") => {
  if (score === "Норма") return "В пределах нормы";
  if (score === 5) return "Отличный показатель";
  if (score === 4) return "Хороший показатель";
  return "Нужно внимание";
};

export const getMonday = (source: Date) => {
  const date = new Date(source);
  date.setHours(12, 0, 0, 0);
  const day = date.getDay() || 7;
  date.setDate(date.getDate() - day + 1);
  return date;
};

export const addDays = (source: Date, count: number) => {
  const date = new Date(source);
  date.setDate(date.getDate() + count);
  return date;
};

export const getWeekNumber = (source: Date) => {
  const date = new Date(Date.UTC(source.getFullYear(), source.getMonth(), source.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
};

export const isOddWeek = (source: Date) => getWeekNumber(source) % 2 === 1;

export const visitsForWeek = (weekStart: Date) =>
  visits.filter((visit) => visit.week === "both" || (visit.week === "odd" ? isOddWeek(weekStart) : !isOddWeek(weekStart)));

export const visitDate = (weekStart: Date, visit: Visit) => {
  const date = addDays(weekStart, visit.day - 1);
  const [hours, minutes] = visit.start.split(":").map(Number);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

export interface NextVisit {
  visit: Visit;
  date: Date;
}

export const getNextVisit = (from = new Date()): NextVisit | null => {
  const monday = getMonday(from);
  for (let week = 0; week < 3; week += 1) {
    const start = addDays(monday, week * 7);
    const upcoming = visitsForWeek(start)
      .map((visit) => ({ visit, date: visitDate(start, visit) }))
      .filter((item) => item.date.getTime() > from.getTime())
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    if (upcoming.length) return upcoming[0];
  }
  return null;
};

export const downloadBlob = (content: BlobPart, filename: string, type = "text/plain;charset=utf-8") => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const escapeHtml = (value: string | number) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

export const exportMetricsCsv = (items: Metric[], quarter?: number) => {
  const rows = [
    ["Квартал", "Показатель", "Вид", "Оценка", "Значение", "Дата", "Специалист", "Отделение"],
    ...items.map((item) => [item.quarter, item.title, item.type, item.score, item.value, formatShortDate(item.date), item.doctor, item.department]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")).join("\n")}`;
  downloadBlob(csv, `zdorovie${quarter ? `-kvartal-${quarter}` : ""}.csv`, "text/csv;charset=utf-8");
};

export const buildDocumentHtml = (title: string, body: string) => `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title>
<style>body{font-family:Arial,sans-serif;color:#172237;max-width:760px;margin:48px auto;padding:0 28px;line-height:1.6}header{border-bottom:2px solid #1f5b49;padding-bottom:20px;margin-bottom:36px}small{color:#64748b}h1{font-size:25px;line-height:1.3}h2{font-size:17px;margin-top:28px}.meta{display:grid;grid-template-columns:180px 1fr;gap:8px 20px}.sign{margin-top:72px;display:flex;justify-content:space-between;gap:24px;border-top:1px solid #cbd5e1;padding-top:16px}.note{margin-top:28px;color:#64748b;font-size:13px}@media print{body{margin:0}}</style></head>
<body><header><small>ПОЛИКЛИНИКА «ЗЕЛЁНЫЙ САД» · КАБИНЕТ ЗДОРОВЬЯ</small><h1>${escapeHtml(title)}</h1></header>${body}<p class="note">Демонстрационный документ. Не является медицинской рекомендацией и не имеет юридической силы.</p><div class="sign"><span>Регистратура участка</span><span>Дата формирования: ${formatShortDate(new Date())}</span></div></body></html>`;

export const downloadDocument = (title: string, body: string, filename: string) => {
  downloadBlob(buildDocumentHtml(title, body), `${filename}.html`, "text/html;charset=utf-8");
};

export const printDocument = (title: string, body: string) => {
  const popup = window.open("", "_blank", "width=900,height=700");
  if (!popup) return false;
  popup.document.write(buildDocumentHtml(title, body));
  popup.document.close();
  popup.focus();
  window.setTimeout(() => popup.print(), 250);
  return true;
};

export const metricDetailsBody = (items: Metric[], patientName: string, district: string) => `
<p>Настоящая выписка сформирована для пациента <strong>${escapeHtml(patientName)}</strong>, ${escapeHtml(district)}.</p>
<h2>Показатели наблюдения</h2>
${items
  .map(
    (item) =>
      `<p><strong>${escapeHtml(item.title)}</strong><br>${item.quarter} квартал · ${escapeHtml(item.type)} · Оценка: ${escapeHtml(item.score)} · ${escapeHtml(item.value)}<br><small>${formatShortDate(item.date)} · ${escapeHtml(item.doctor)} · ${escapeHtml(item.department)}</small></p>`,
  )
  .join("")}`;

export const allNumericMetrics = metrics.filter((item) => typeof item.score === "number");
