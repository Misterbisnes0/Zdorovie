import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileCheck2,
  FilePlus2,
  HeartPulse,
  MapPin,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useRef } from "react";
import { metrics, quarterNames, type PageId } from "../data";
import { useStore } from "../store";
import { averageScore, formatDate, formatShortDate, getNextVisit } from "../utils";
import { GradeBadge, Reveal, StatusBadge } from "../components/UI";

export function Overview({ navigate }: { navigate: (page: PageId) => void }) {
  const { profile, requests } = useStore();
  const heroRef = useRef<HTMLElement>(null);
  const pathRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const { scrollYProgress: pathProgress } = useScroll({ target: pathRef, offset: ["start end", "center center"] });
  const bookY = useTransform(scrollYProgress, [0, 1], [0, 190]);
  const bookRotate = useTransform(scrollYProgress, [0, 1], [-5, 7]);
  const bookScale = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const bookOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.15]);
  const orbitScale = useTransform(scrollYProgress, [0, 1], [1, 1.75]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const next = getNextVisit();
  const average = averageScore(metrics);
  const active = requests.filter((request) => request.status === "На проверке" || request.status === "В работе");
  const ready = requests.filter((request) => request.status === "Готово");
  const recent = [...metrics].reverse().slice(0, 3);
  const attention = metrics.filter((item) => item.score === 3).length;
  const quarters = [1, 2, 3, 4].map((quarter) => ({
    quarter,
    items: metrics.filter((item) => item.quarter === quarter),
    average: averageScore(metrics.filter((item) => item.quarter === quarter)),
  }));

  const entrance = {
    hidden: { y: "110%", opacity: 0 },
    visible: (delay: number) => ({ y: "0%", opacity: 1, transition: { duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] as const } }),
  };

  return (
    <div className="overview-page">
      <section className="overview-hero" ref={heroRef}>
        <motion.div className="hero-orbit" style={reduce ? undefined : { scale: orbitScale }} />
        <div className="hero-grid-pattern" />
        <motion.div className="hero-copy" style={reduce ? undefined : { y: textY }}>
          <motion.div className="hero-eyebrow" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}>
            <span><Sparkles size={14} /></span> 2026 · диспансерный год <i /> {profile.district}
          </motion.div>
          <h1>
            <span className="hero-line"><motion.span custom={0.15} variants={entrance} initial="hidden" animate="visible">Ваше здоровье.</motion.span></span>
            <span className="hero-line hero-line--accent"><motion.span custom={0.25} variants={entrance} initial="hidden" animate="visible">В одной карте.</motion.span></span>
          </h1>
          <motion.p className="hero-description" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }}>
            Добрый день, {profile.shortName.split(" ")[0]}. Показатели, приёмы и справки собраны здесь — можно спокойно следить за самочувствием.
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62, duration: 0.7 }}>
            <button className="button button--primary button--large" onClick={() => navigate("gradebook")}>Открыть показатели <ArrowRight size={18} /></button>
            <button className="button button--light button--large" onClick={() => navigate("new-request")}><FilePlus2 size={18} /> Записаться к врачу</button>
          </motion.div>
          <motion.div className="hero-note" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
            <CheckCircle2 size={16} /><span>{attention ? `${attention} показатель требует внимания` : "Острых отклонений нет"}</span><i /><span>Индекс здоровья {average.toFixed(2)}</span>
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={reduce ? false : { opacity: 0, scale: 0.85, rotate: -12, x: 60 }}
          animate={{ opacity: 1, scale: 1, rotate: 0, x: 0 }}
          transition={{ duration: 1.05, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          style={reduce ? undefined : { y: bookY, rotate: bookRotate, scale: bookScale, opacity: bookOpacity }}
        >
          <div className="book-shadow" />
          <div className="record-book">
            <div className="record-book__spine"><span>КАРТА ЗДОРОВЬЯ</span><small>2026</small></div>
            <div className="record-book__cover">
              <div className="record-book__top"><HeartPulse size={31} /><span>Личный<br />кабинет</span></div>
              <div className="record-book__title"><small>Электронная</small><strong>карта</strong><span>поликлиника «Зелёный сад»</span></div>
              <div className="record-book__student"><span className="avatar avatar--light">{profile.initials}</span><div><strong>{profile.shortName}</strong><small>{profile.district} · {profile.age}</small></div></div>
              <div className="record-book__number">№ {profile.recordId}</div>
            </div>
          </div>
          <motion.div className="floating-grades" animate={reduce ? undefined : { y: [0, -9, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
            <div className="floating-card__head"><span>Последние показатели</span><TrendingUp size={16} /></div>
            {recent.map((item) => <div className="floating-grade" key={item.id}><span>{item.title}</span><GradeBadge grade={item.score} /></div>)}
          </motion.div>
          {next && (
            <motion.div className="floating-lesson" animate={reduce ? undefined : { y: [0, 8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}>
              <span className="floating-lesson__icon"><CalendarDays size={19} /></span>
              <div><small>Ближайшее событие</small><strong>{next.visit.title}</strong><span>{formatDate(next.date.toISOString(), { weekday: "long", day: "numeric", month: "long" })} · {next.visit.start}</span></div>
            </motion.div>
          )}
        </motion.div>

        <motion.button className="hero-scroll" onClick={() => document.getElementById("overview-content")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" })} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.15 }}>
          <span>Мой обзор</span><i><ArrowDown size={16} /></i>
        </motion.button>
        <motion.div className="hero-progress" style={{ scaleX: scrollYProgress }} />
      </section>

      <div className="overview-content" id="overview-content">
        <Reveal className="overview-stats">
          <button onClick={() => navigate("gradebook")}><span className="stat-icon stat-icon--blue"><HeartPulse size={21} /></span><div><strong>{average.toFixed(2)}</strong><span>индекс здоровья</span></div><small>{metrics.length} показателей</small><ChevronRight size={18} /></button>
          <button onClick={() => navigate("requests")}><span className="stat-icon stat-icon--amber"><Clock3 size={21} /></span><div><strong>{active.length}</strong><span>активные заявки</span></div><small>{ready.length} документ готов</small><ChevronRight size={18} /></button>
          <button onClick={() => navigate("schedule")}><span className="stat-icon stat-icon--green"><CalendarDays size={21} /></span><div><strong>{next ? next.visit.start : "—"}</strong><span>ближайшее событие</span></div><small>{next ? next.visit.room : "Свободно"}</small><ChevronRight size={18} /></button>
          <div className="stat-static"><span className="stat-icon stat-icon--violet"><CheckCircle2 size={21} /></span><div><strong>{metrics.filter((item) => item.score === 5 || item.score === "Норма").length}</strong><span>в отличной норме</span></div><small>4 квартала</small></div>
        </Reveal>

        <div className="overview-grid">
          <Reveal className="panel performance-panel">
            <div className="panel__heading"><div><span className="eyebrow">Динамика</span><h2>Индекс по кварталам</h2></div><button className="text-button" onClick={() => navigate("gradebook")}>Все показатели <ArrowRight size={16} /></button></div>
            <div className="performance-chart">
              <div className="chart-scale"><span>5,0</span><span>4,0</span><span>3,0</span></div>
              <div className="chart-bars">
                {quarters.map((item, index) => (
                  <motion.button key={item.quarter} onClick={() => navigate("gradebook")} className="chart-column" initial={{ height: 0 }} whileInView={{ height: "100%" }} viewport={{ once: true }} transition={{ delay: index * 0.08 }}>
                    <span className="chart-value">{item.average.toFixed(2)}</span>
                    <div className="chart-track"><motion.i initial={{ height: 0 }} whileInView={{ height: `${((item.average - 2.5) / 2.5) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.15 + index * 0.1, ease: [0.22, 1, 0.36, 1] }} /></div>
                    <span>{quarterNames[item.quarter - 1]}</span>
                  </motion.button>
                ))}
              </div>
            </div>
            <div className="performance-footer"><span><TrendingUp size={17} /> Индекс вырос на <strong>{Math.max(0, quarters[3].average - quarters[0].average).toFixed(2)}</strong> с начала года</span><small>Считается только по числовым оценкам самочувствия</small></div>
          </Reveal>

          <Reveal className="panel requests-preview" delay={0.08}>
            <div className="panel__heading"><div><span className="eyebrow">Регистратура</span><h2>Последние заявки</h2></div><button className="icon-button icon-button--soft" onClick={() => navigate("new-request")} aria-label="Создать заявку"><FilePlus2 size={19} /></button></div>
            <div className="request-preview-list">
              {requests.slice(0, 3).map((request) => (
                <button key={request.id} onClick={() => navigate("requests")} className="request-preview-item">
                  <span className="request-preview-item__icon"><FileCheck2 size={19} /></span>
                  <div><strong>{request.title}</strong><small>{request.id} · {formatShortDate(request.createdAt)}</small><StatusBadge status={request.status} /></div>
                  <ChevronRight size={17} />
                </button>
              ))}
            </div>
            <button className="button button--soft button--full" onClick={() => navigate("requests")}>Все заявки <ArrowRight size={16} /></button>
          </Reveal>
        </div>

        {next && (
          <Reveal className="next-lesson-banner">
            <div className="next-lesson-banner__date"><small>{formatDate(next.date.toISOString(), { weekday: "short" })}</small><strong>{new Date(next.date).getDate()}</strong><span>{formatDate(next.date.toISOString(), { month: "long" })}</span></div>
            <div className="next-lesson-banner__main"><span className="eyebrow">Следующее событие · {next.visit.type}</span><h2>{next.visit.title}</h2><p>{next.visit.doctor}</p></div>
            <div className="next-lesson-banner__details"><span><Clock3 size={17} /> {next.visit.start}–{next.visit.end}</span><span><MapPin size={17} /> {next.visit.room}</span></div>
            <button className="button button--light" onClick={() => navigate("schedule")}>Всё расписание <ArrowRight size={17} /></button>
          </Reveal>
        )}

        <section className="semester-journey" ref={pathRef}>
          <Reveal className="section-heading section-heading--center"><span className="eyebrow">Ваш год</span><h2>Четыре квартала — одна история</h2><p>Каждый этап складывается из анализов, осмотров и привычек, которые вы уже держите под контролем.</p></Reveal>
          <div className="semester-cards">
            {quarters.map((item, index) => <QuarterCard key={item.quarter} item={item} index={index} progress={pathProgress} onClick={() => navigate("gradebook")} />)}
          </div>
        </section>

        <Reveal className="office-cta">
          <div><span className="office-cta__icon"><FilePlus2 size={27} /></span><div><span className="eyebrow">Без очереди в регистратуре</span><h2>Нужна запись или справка?</h2><p>Выберите услугу, уточните дату и сохраните заявку. Черновик не потеряется при переходе между разделами.</p></div></div>
          <button className="button button--primary button--large" onClick={() => navigate("new-request")}>Создать заявку <ArrowRight size={18} /></button>
        </Reveal>
      </div>
    </div>
  );
}

function QuarterCard({
  item,
  index,
  progress,
  onClick,
}: {
  item: { quarter: number; items: typeof metrics; average: number };
  index: number;
  progress: MotionValue<number>;
  onClick: () => void;
}) {
  const reduce = useReducedMotion();
  const x = useTransform(progress, [0, 0.72], [(1.5 - index) * 180, 0]);
  const y = useTransform(progress, [0, 0.72], [Math.abs(1.5 - index) * 45, 0]);
  const rotate = useTransform(progress, [0, 0.72], [(index - 1.5) * 7, 0]);
  const scale = useTransform(progress, [0, 0.72], [0.88, 1]);
  return (
    <motion.button className="semester-card" onClick={onClick} style={reduce ? undefined : { x, y, rotate, scale }}>
      <span className="semester-card__number">0{item.quarter}</span>
      <span className="eyebrow">{quarterNames[item.quarter - 1]}</span>
      <strong>{item.average.toFixed(2)}</strong><small>индекс здоровья</small>
      <div><span>{item.items.length} показателей</span><span>{item.items.filter((metric) => metric.score === 5).length} отличных</span></div>
      <span className="semester-card__link">Подробнее <ArrowRight size={15} /></span>
    </motion.button>
  );
}
