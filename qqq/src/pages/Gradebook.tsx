import { AnimatePresence, motion } from "motion/react";
import {
  Award,
  BookCheck,
  CalendarDays,
  Clock3,
  Download,
  Droplets,
  FileText,
  HeartPulse,
  Printer,
  Search,
  UserRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { metrics, quarterNames, type Metric } from "../data";
import { useStore } from "../store";
import { averageScore, exportMetricsCsv, formatDate, metricDetailsBody, printDocument, scoreLabel } from "../utils";
import { EmptyState, GradeBadge, Modal, PageHeader, Reveal } from "../components/UI";

export function Gradebook() {
  const { profile, notify } = useStore();
  const [quarter, setQuarter] = useState<number | "all">("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Metric | null>(null);
  const periodItems = useMemo(() => quarter === "all" ? metrics : metrics.filter((item) => item.quarter === quarter), [quarter]);
  const visible = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ru");
    if (!normalized) return periodItems;
    return periodItems.filter((item) => `${item.title} ${item.doctor} ${item.type} ${item.value}`.toLocaleLowerCase("ru").includes(normalized));
  }, [query, periodItems]);
  const average = averageScore(periodItems);
  const excellent = periodItems.filter((item) => item.score === 5).length;
  const stable = periodItems.filter((item) => item.score === "Норма" || Number(item.score) >= 4).length;
  const attention = periodItems.filter((item) => item.score === 3).length;
  const distribution = [5, 4, 3].map((score) => ({ score, count: periodItems.filter((item) => item.score === score).length }));
  const normalCount = periodItems.filter((item) => item.score === "Норма").length;
  const distributionMax = Math.max(1, ...distribution.map((item) => item.count), normalCount);

  const print = () => {
    const opened = printDocument(
      quarter === "all" ? "Выписка показателей здоровья" : `Выписка показателей · ${quarterNames[quarter - 1]}`,
      metricDetailsBody(periodItems, profile.name, profile.district),
    );
    if (!opened) notify("Не удалось открыть печать", "Разрешите всплывающие окна для этого сайта и повторите.", "danger");
  };

  return (
    <div className="page-container gradebook-page">
      <PageHeader
        eyebrow={`${profile.clinic} · ${profile.district}`}
        title="Карта показателей"
        description="Анализы, осмотры и индексы самочувствия за четыре квартала. Это демонстрационные данные, а не диагноз."
        actions={<><button className="button button--light" onClick={print}><Printer size={17} /> Печать</button><button className="button button--primary" onClick={() => { exportMetricsCsv(periodItems, quarter === "all" ? undefined : quarter); notify("Файл CSV сформирован", "Выписка сохранена в загрузки вашего браузера."); }}><Download size={17} /> Скачать CSV</button></>}
      />

      <Reveal className="grade-summary">
        <div className="grade-summary__main"><span className="grade-summary__ring" style={{ "--progress": `${(average / 5) * 360}deg` } as React.CSSProperties}><strong>{average.toFixed(2)}</strong></span><div><span className="eyebrow">Индекс здоровья</span><h2>{average >= 4.5 ? "Устойчивое самочувствие" : average >= 3.8 ? "Хорошая динамика" : "Есть точки внимания"}</h2><p>{quarter === "all" ? "За четыре квартала 2026 года" : `По итогам: ${quarterNames[quarter - 1]}`}</p></div></div>
        <div className="grade-summary__stat"><span><BookCheck size={19} /></span><div><strong>{stable} / {periodItems.length}</strong><small>в хорошей норме</small></div></div>
        <div className="grade-summary__stat"><span><Award size={19} /></span><div><strong>{excellent}</strong><small>отличных оценок</small></div></div>
        <div className="grade-summary__stat"><span><Clock3 size={19} /></span><div><strong>{attention}</strong><small>требуют внимания</small></div></div>
      </Reveal>

      <Reveal className="semester-selector" delay={0.05}>
        <button className={quarter === "all" ? "is-active" : ""} onClick={() => setQuarter("all")}><span>Весь год</span><small>{metrics.length} показателей · {averageScore(metrics).toFixed(2)}</small></button>
        {[1, 2, 3, 4].map((item) => {
          const items = metrics.filter((metric) => metric.quarter === item);
          return <button key={item} className={quarter === item ? "is-active" : ""} onClick={() => setQuarter(item)}><span>{quarterNames[item - 1]}</span><small>{items.length} показателей · {averageScore(items).toFixed(2)}</small></button>;
        })}
      </Reveal>

      <div className="gradebook-layout">
        <Reveal className="panel grade-table-panel">
          <div className="grade-table-toolbar"><div><h2>{quarter === "all" ? "Все показатели" : quarterNames[quarter - 1]}</h2><span>Нажмите на строку, чтобы увидеть значение и отделение</span></div><label className="table-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти показатель" />{query && <button onClick={() => setQuery("")} aria-label="Очистить поиск">×</button>}</label></div>
          {visible.length ? (
            <div className="table-scroll">
              <table className="grade-table">
                <thead><tr><th>Показатель</th><th>Вид</th><th>Дата</th><th>Специалист</th><th>Оценка</th></tr></thead>
                <AnimatePresence mode="popLayout" initial={false}>
                  <tbody>
                    {visible.map((item, index) => (
                      <motion.tr key={item.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: Math.min(index * 0.025, 0.25) }} onClick={() => setSelected(item)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") setSelected(item); }}>
                        <td><div className="course-name"><span>{item.title.slice(0, 1)}</span><div><strong>{item.title}</strong><small>{quarter === "all" ? `${quarterNames[item.quarter - 1]} · ` : ""}{item.value}</small></div></div></td>
                        <td><span className="attestation-type">{item.type}</span></td>
                        <td>{formatDate(item.date, { day: "2-digit", month: "2-digit", year: "numeric" })}</td>
                        <td>{item.doctor}</td>
                        <td><GradeBadge grade={item.score} /></td>
                      </motion.tr>
                    ))}
                  </tbody>
                </AnimatePresence>
              </table>
            </div>
          ) : <EmptyState icon={<Search size={25} />} title="Показатели не найдены" text="Попробуйте сократить запрос или выбрать другой квартал." action={<button className="button button--soft" onClick={() => { setQuery(""); setQuarter("all"); }}>Сбросить фильтры</button>} />}
        </Reveal>

        <aside className="gradebook-aside">
          <Reveal className="panel distribution-panel" delay={0.08}>
            <div className="panel__heading"><div><span className="eyebrow">Статистика</span><h2>Распределение оценок</h2></div></div>
            <div className="distribution-list">
              {distribution.map((item, index) => <div key={item.score}><GradeBadge grade={item.score} /><div><motion.i initial={{ width: 0 }} whileInView={{ width: `${(item.count / distributionMax) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.7, delay: index * 0.1 }} /></div><strong>{item.count}</strong></div>)}
              <div><GradeBadge grade="Норма" /><div><motion.i className="is-credit" initial={{ width: 0 }} whileInView={{ width: `${(normalCount / distributionMax) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.3 }} /></div><strong>{normalCount}</strong></div>
            </div>
            <p className="distribution-note">5 — отличный диапазон, 4 — хороший, 3 — стоит обсудить с врачом. «Норма» не входит в средний индекс.</p>
          </Reveal>
          <Reveal className="panel record-info" delay={0.12}>
            <span className="record-info__icon"><HeartPulse size={25} /></span><h3>Данные карты</h3>
            <dl><div><dt>Номер</dt><dd>{profile.recordId}</dd></div><div><dt>Пациент</dt><dd>{profile.name}</dd></div><div><dt>Участок</dt><dd>{profile.district}</dd></div><div><dt>Группа крови</dt><dd>{profile.blood}</dd></div></dl>
            <p><Droplets size={15} /> Демонстрационная карта, не заменяет заключение врача</p>
          </Reveal>
        </aside>
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.title ?? "Показатель"} eyebrow={selected ? `${quarterNames[selected.quarter - 1]} · ${selected.type}` : undefined}>
        {selected && <div className="course-details"><div className="course-details__grade"><span>Оценка самочувствия</span><GradeBadge grade={selected.score} /><small>{scoreLabel(selected.score)}</small></div><dl><div><dt><CalendarDays size={17} /> Дата</dt><dd>{formatDate(selected.date)}</dd></div><div><dt><UserRound size={17} /> Специалист</dt><dd>{selected.doctor}</dd></div><div><dt><HeartPulse size={17} /> Значение</dt><dd>{selected.value}</dd></div><div><dt><FileText size={17} /> Отделение</dt><dd>{selected.department}</dd></div></dl><div className="course-details__note">Цифры демонстрационные. Для официальной выписки используйте печать или скачивание CSV и уточните результат у врача.</div></div>}
      </Modal>
    </div>
  );
}
