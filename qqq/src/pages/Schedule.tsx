import { AnimatePresence, motion } from "motion/react";
import {
  CalendarCheck2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  MapPin,
  Stethoscope,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { dayNames, dayNamesShort, type Visit } from "../data";
import { useStore } from "../store";
import { addDays, downloadBlob, formatDate, formatShortDate, getMonday, getNextVisit, getWeekNumber, isOddWeek, visitDate, visitsForWeek } from "../utils";
import { EmptyState, Modal, PageHeader, Reveal } from "../components/UI";

const icsDate = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
};

const createCalendar = (items: { visit: Visit; date: Date }[], name: string) => {
  const events = items.map(({ visit, date }) => {
    const end = new Date(date);
    const [hours, minutes] = visit.end.split(":").map(Number);
    end.setHours(hours, minutes, 0, 0);
    return ["BEGIN:VEVENT", `UID:${visit.id}-${icsDate(date)}@zdorovie.local`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(date)}`, `DTEND:${icsDate(end)}`, `SUMMARY:${visit.title}`, `DESCRIPTION:${visit.type}. Специалист: ${visit.doctor}`, `LOCATION:${visit.room}`, "END:VEVENT"].join("\r\n");
  });
  downloadBlob(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Zdorovie//Health Schedule//RU", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${name}`, ...events, "END:VCALENDAR"].join("\r\n"), "raspisanie-zdorovie.ics", "text/calendar;charset=utf-8");
};

export function Schedule() {
  const { notify, profile } = useStore();
  const [baseMonday] = useState(() => getMonday(new Date()));
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<{ visit: Visit; date: Date } | null>(null);
  const todayIndex = Math.min(6, Math.max(1, new Date().getDay() || 7));
  const [mobileDay, setMobileDay] = useState(todayIndex > 6 ? 6 : todayIndex);
  const monday = useMemo(() => addDays(baseMonday, offset * 7), [baseMonday, offset]);
  const sunday = addDays(monday, 5);
  const weekVisits = useMemo(() => visitsForWeek(monday), [monday]);
  const next = getNextVisit();
  const weekItems = weekVisits.map((visit) => ({ visit, date: visitDate(monday, visit) }));
  const weekTitle = `${formatDate(monday.toISOString(), { day: "numeric", month: "long" })} — ${formatDate(sunday.toISOString(), { day: "numeric", month: "long", year: "numeric" })}`;
  const currentDay = new Date().getDay() || 7;
  const visitCount = weekVisits.length;
  const totalMinutes = weekVisits.reduce((sum, visit) => {
    const [startH, startM] = visit.start.split(":").map(Number);
    const [endH, endM] = visit.end.split(":").map(Number);
    return sum + (endH * 60 + endM - startH * 60 - startM);
  }, 0);

  const exportWeek = () => {
    createCalendar(weekItems, `Здоровье · ${weekTitle}`);
    notify("Календарь сформирован", `${visitCount} событий сохранено в файл .ics`);
  };

  const visitStatus = (visit: Visit) => {
    if (offset !== 0 || visit.day !== currentDay) return null;
    const now = new Date();
    const start = visitDate(monday, visit);
    const end = new Date(start);
    const [hours, minutes] = visit.end.split(":").map(Number);
    end.setHours(hours, minutes);
    if (now >= start && now <= end) return "Сейчас";
    if (now < start && start.getTime() - now.getTime() < 60 * 60 * 1000) return "Скоро";
    return null;
  };

  return (
    <div className="page-container schedule-page">
      <PageHeader eyebrow="Неделя заботы" title="Расписание" description={`Приёмы, тренировки и анализы для ${profile.shortName}. Чётность недели меняет часть событий.`} actions={<button className="button button--primary" onClick={exportWeek}><Download size={17} /> Скачать .ics</button>} />

      <Reveal className="schedule-overview">
        <div className="schedule-week-control"><button className="icon-button icon-button--soft" onClick={() => setOffset((value) => value - 1)} aria-label="Предыдущая неделя"><ChevronLeft size={20} /></button><div><span className="eyebrow">{isOddWeek(monday) ? "Нечётная" : "Чётная"} неделя · {getWeekNumber(monday)} неделя года</span><h2>{weekTitle}</h2></div><button className="icon-button icon-button--soft" onClick={() => setOffset((value) => value + 1)} aria-label="Следующая неделя"><ChevronRight size={20} /></button>{offset !== 0 && <button className="button button--soft button--small" onClick={() => setOffset(0)}>Текущая неделя</button>}</div>
        <div className="schedule-overview__stats"><span><CalendarDays size={17} /><strong>{visitCount}</strong> событий</span><span><Clock3 size={17} /><strong>{Math.floor(totalMinutes / 60)}</strong> часов заботы</span></div>
      </Reveal>

      {next && offset === 0 && <Reveal className="schedule-next"><span className="schedule-next__icon"><CalendarCheck2 size={23} /></span><div><span className="eyebrow">Ближайшее событие</span><strong>{next.visit.title}</strong><p>{formatDate(next.date.toISOString(), { weekday: "long", day: "numeric", month: "long" })}, {next.visit.start} · {next.visit.room}</p></div><button className="text-button" onClick={() => { setMobileDay(next.visit.day); setOffset(Math.round((getMonday(next.date).getTime() - baseMonday.getTime()) / (7 * 86400000))); }}>Показать в расписании <ChevronRight size={16} /></button></Reveal>}

      <div className="mobile-day-tabs">
        {dayNamesShort.map((day, index) => <button key={day} className={mobileDay === index + 1 ? "is-active" : ""} onClick={() => setMobileDay(index + 1)}><span>{day}</span><small>{addDays(monday, index).getDate()}</small>{offset === 0 && currentDay === index + 1 && <i />}</button>)}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={offset} initial={{ opacity: 0, x: offset >= 0 ? 24 : -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: offset >= 0 ? -18 : 18 }} transition={{ duration: 0.25 }}>
          <div className="schedule-week-desktop">
            {dayNames.map((day, index) => {
              const date = addDays(monday, index);
              const items = weekVisits.filter((visit) => visit.day === index + 1).sort((a, b) => a.start.localeCompare(b.start));
              const today = offset === 0 && currentDay === index + 1;
              return <section className={`schedule-day ${today ? "schedule-day--today" : ""}`} key={day}><header><div><span>{day}</span><small>{formatShortDate(date).slice(0, 5)}</small></div>{today && <b>Сегодня</b>}</header><div className="schedule-day__lessons">{items.length ? items.map((visit) => <VisitCard key={visit.id} visit={visit} date={visitDate(monday, visit)} status={visitStatus(visit)} onClick={() => setSelected({ visit, date: visitDate(monday, visit) })} />) : <div className="free-day"><CalendarDays size={20} /><span>Свободно</span></div>}</div></section>;
            })}
          </div>
          <div className="schedule-day-mobile">
            <div className="schedule-day-mobile__heading"><div><span className="eyebrow">{dayNames[mobileDay - 1]}</span><h2>{formatDate(addDays(monday, mobileDay - 1).toISOString(), { day: "numeric", month: "long" })}</h2></div><span>{weekVisits.filter((visit) => visit.day === mobileDay).length} события</span></div>
            {weekVisits.filter((visit) => visit.day === mobileDay).length ? weekVisits.filter((visit) => visit.day === mobileDay).sort((a, b) => a.start.localeCompare(b.start)).map((visit) => <VisitCard key={visit.id} visit={visit} date={visitDate(monday, visit)} status={visitStatus(visit)} onClick={() => setSelected({ visit, date: visitDate(monday, visit) })} />) : <EmptyState icon={<CalendarDays size={25} />} title="Свободный день" text="На эту дату приёмов и тренировок нет. Хороший повод для прогулки." />}
          </div>
        </motion.div>
      </AnimatePresence>

      <Reveal className="schedule-legend"><div><span className="lesson-dot lesson-dot--lecture" />Приём<span className="lesson-dot lesson-dot--practice" />Тренировка<span className="lesson-dot lesson-dot--lab" />Анализ<span className="lesson-dot lesson-dot--consult" />Консультация</div><p>Расписание демонстрационное. Переносы появляются в уведомлениях кабинета.</p></Reveal>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.visit.title ?? "Событие"} eyebrow={selected ? `${selected.visit.type} · ${dayNames[selected.visit.day - 1]}` : undefined}>
        {selected && <div className="lesson-details"><div className="lesson-details__time"><Clock3 size={23} /><div><strong>{selected.visit.start}–{selected.visit.end}</strong><span>{formatDate(selected.date.toISOString(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div></div><dl><div><dt><MapPin size={17} /> Место</dt><dd>{selected.visit.room}</dd></div><div><dt><UserRound size={17} /> Специалист</dt><dd>{selected.visit.doctor}</dd></div><div><dt><Stethoscope size={17} /> Формат</dt><dd>{selected.visit.type}</dd></div>{selected.visit.note && <div><dt><UsersRound size={17} /> Заметка</dt><dd>{selected.visit.note}</dd></div>}</dl><button className="button button--primary button--full" onClick={() => { createCalendar([selected], selected.visit.title); notify("Событие добавлено в файл", "Откройте скачанный .ics в приложении календаря."); }}><Download size={17} /> Добавить в календарь</button></div>}
      </Modal>
    </div>
  );
}

function VisitCard({ visit, date, status, onClick }: { visit: Visit; date: Date; status: string | null; onClick: () => void }) {
  const typeClass = { Приём: "lecture", Тренировка: "practice", Анализ: "lab", Консультация: "consult" }[visit.type];
  return <motion.button layout className={`lesson-card lesson-card--${typeClass}`} onClick={onClick} whileHover={{ y: -3 }} transition={{ duration: 0.18 }}><div className="lesson-card__top"><span>{visit.start}–{visit.end}</span>{status && <b>{status}</b>}</div><strong>{visit.title}</strong><span className="lesson-card__type">{visit.type}{visit.note ? ` · ${visit.note}` : ""}</span><div className="lesson-card__meta"><span><MapPin size={14} />{visit.room}</span><span><UserRound size={14} />{visit.doctor.split(" ").slice(0, 2).join(" ")}</span></div><time hidden>{date.toISOString()}</time></motion.button>;
}
