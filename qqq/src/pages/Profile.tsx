import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Database,
  Download,
  HeartPulse,
  Info,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useStore } from "../store";
import { downloadBlob } from "../utils";
import { ConfirmDialog, PageHeader, Reveal, Toggle } from "../components/UI";

const faq = [
  { question: "Когда появится новый анализ?", answer: "В этом демонстрационном кабинете карта уже заполнена за четыре квартала. В рабочей системе результат появляется после того, как лаборатория закрывает исследование. Если показателя нет, сначала уточните готовность в лаборатории, затем в регистратуре." },
  { question: "Как записаться к терапевту?", answer: "Откройте «Новая заявка», выберите «Запись к терапевту», способ получения и желаемую дату. В комментарии кратко опишите цель визита. После проверки полей заявка появится в списке со статусом «На проверке»." },
  { question: "Почему желаемая дата не гарантирует приём?", answer: "Дата в форме — пожелание, а не подтверждённый талон. Рядом с услугой указан обычный срок подготовки. В демо-режиме регистратура не получает заявку, поэтому реальное время приёма не назначается." },
  { question: "Где хранятся мои изменения?", answer: "Заявки, контакты, настройки и черновик сохраняются в localStorage текущего браузера. Они не отправляются на сервер и не попадают в медицинскую систему. Перед очисткой данных сайта можно скачать резервную копию JSON." },
  { question: "Как перенести расписание в календарь телефона?", answer: "Откройте «Расписание», выберите неделю и нажмите «Скачать .ics». Затем откройте файл в Google Календаре, Apple Календаре или другом приложении с поддержкой iCalendar. Одно событие можно скачать из его карточки." },
  { question: "Это медицинский совет?", answer: "Нет. Кабинет показывает учебный интерфейс с вымышленными показателями. Он не ставит диагноз, не назначает лечение и не заменяет очный приём. При плохом самочувствии обращайтесь к врачу или в скорую помощь." },
];

export function Profile() {
  const { profile, setProfile, preferences, setPreferences, requests, notifications, draft, notify, resetDemo } = useStore();
  const [contacts, setContacts] = useState({ email: profile.email, phone: profile.phone, address: profile.address });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [resetOpen, setResetOpen] = useState(false);
  useEffect(() => setContacts({ email: profile.email, phone: profile.phone, address: profile.address }), [profile]);

  const saveContacts = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(contacts.email)) nextErrors.email = "Введите корректный адрес электронной почты.";
    if (contacts.phone.replace(/\D/g, "").length < 11) nextErrors.phone = "Введите телефон с кодом страны и города.";
    if (contacts.address.trim().length > 0 && contacts.address.trim().length < 8) nextErrors.address = "Укажите адрес подробнее или оставьте поле пустым.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setProfile({ ...profile, email: contacts.email.trim(), phone: contacts.phone.trim(), address: contacts.address.trim() });
    notify("Контакты сохранены", "Изменения записаны в локальный профиль.");
  };

  const exportData = () => {
    const content = JSON.stringify({ exportedAt: new Date().toISOString(), format: "zdorovie-demo-backup", version: 1, profile, requests, notifications, draft, preferences }, null, 2);
    downloadBlob(content, `zdorovie-backup-${new Date().toISOString().slice(0, 10)}.json`, "application/json;charset=utf-8");
    notify("Резервная копия готова", "JSON-файл с локальными данными сохранён.");
  };

  const preferenceItems = [
    { key: "requestUpdates" as const, title: "Статусы заявок", text: "Показывать события о создании, подготовке и отмене документов" },
    { key: "scheduleChanges" as const, title: "Изменения в расписании", text: "Показывать переносы приёмов и смену кабинетов" },
    { key: "gradeUpdates" as const, title: "Новые показатели", text: "Показывать уведомления об анализах и закрытых осмотрах" },
    { key: "compactMode" as const, title: "Компактный интерфейс", text: "Уменьшить отступы в таблицах и карточках на этом устройстве" },
  ];

  return (
    <div className="page-container profile-page">
      <PageHeader eyebrow="Учётная запись" title="Профиль и настройки" description="Контактные данные, отображение уведомлений и управление локальной копией кабинета." />

      <Reveal className="profile-hero">
        <span className="profile-hero__avatar">{profile.initials}</span><div><h2>{profile.name}</h2><p>{profile.program}</p><div><span>{profile.district}</span><span>{profile.age}</span><span>{profile.blood}</span><span className="profile-active"><i />Наблюдается</span></div></div><span className="profile-hero__icon"><HeartPulse size={42} /></span>
      </Reveal>

      <div className="profile-layout">
        <div className="profile-main">
          <Reveal className="panel profile-section">
            <div className="profile-section__heading"><span><UserRound size={20} /></span><div><h2>Личные и медицинские данные</h2><p>Сведения из карточки пациента и полиса ОМС</p></div></div>
            <dl className="profile-data"><div><dt>Фамилия, имя, отчество</dt><dd>{profile.name}</dd></div><div><dt>Карта пациента</dt><dd>{profile.cardId}</dd></div><div><dt>Амбулаторная карта</dt><dd>{profile.recordId}</dd></div><div><dt>Поликлиника</dt><dd>{profile.clinic}</dd></div><div><dt>Участок</dt><dd>{profile.district}</dd></div><div><dt>Полис ОМС</dt><dd>{profile.policy}</dd></div></dl>
            <div className="profile-readonly-note"><ShieldCheck size={16} /> Медицинские данные нельзя изменить локально. Для исправления обратитесь в регистратуру с паспортом.</div>
          </Reveal>

          <Reveal className="panel profile-section" delay={0.05}>
            <div className="profile-section__heading"><span><Mail size={20} /></span><div><h2>Контактные данные</h2><p>Эти поля можно редактировать и сохранять на устройстве</p></div></div>
            <form className="contact-form" onSubmit={saveContacts} noValidate>
              <label className={`field ${errors.email ? "field--error" : ""}`}><span>Электронная почта</span><div className="input-with-icon"><Mail size={17} /><input type="email" value={contacts.email} onChange={(event) => { setContacts((current) => ({ ...current, email: event.target.value })); setErrors((current) => ({ ...current, email: "" })); }} /></div>{errors.email && <small className="field-error">{errors.email}</small>}</label>
              <label className={`field ${errors.phone ? "field--error" : ""}`}><span>Телефон</span><div className="input-with-icon"><Phone size={17} /><input type="tel" value={contacts.phone} onChange={(event) => { setContacts((current) => ({ ...current, phone: event.target.value })); setErrors((current) => ({ ...current, phone: "" })); }} /></div>{errors.phone && <small className="field-error">{errors.phone}</small>}</label>
              <label className={`field contact-form__address ${errors.address ? "field--error" : ""}`}><span>Адрес для связи</span><div className="input-with-icon"><MapPin size={17} /><input value={contacts.address} onChange={(event) => { setContacts((current) => ({ ...current, address: event.target.value })); setErrors((current) => ({ ...current, address: "" })); }} /></div>{errors.address && <small className="field-error">{errors.address}</small>}</label>
              <div className="contact-form__actions"><span><Check size={15} /> Автоматически ничего не отправляется</span><button className="button button--primary" type="submit"><Save size={17} /> Сохранить контакты</button></div>
            </form>
          </Reveal>

          <Reveal className="panel profile-section" delay={0.08}>
            <div className="profile-section__heading"><span><Bell size={20} /></span><div><h2>Интерфейс и уведомления</h2><p>Настройки применяются сразу и сохраняются в браузере</p></div></div>
            <div className="preference-list">{preferenceItems.map((item) => <div key={item.key}><div><strong>{item.title}</strong><p>{item.text}</p></div><Toggle checked={preferences[item.key]} onChange={() => setPreferences((current) => ({ ...current, [item.key]: !current[item.key] }))} label={item.title} /></div>)}</div>
          </Reveal>
        </div>

        <aside className="profile-aside">
          <Reveal className="panel data-panel" delay={0.05}><span className="data-panel__icon"><Database size={22} /></span><h3>Локальные данные</h3><p>{requests.length} заявки, {notifications.length} уведомлений и черновик хранятся в этом браузере.</p><button className="button button--soft button--full" onClick={exportData}><Download size={16} /> Экспортировать JSON</button><button className="button button--danger-ghost button--full" onClick={() => setResetOpen(true)}><RotateCcw size={16} /> Сбросить демо-данные</button></Reveal>
          <Reveal className="panel support-panel" delay={0.08}><span className="data-panel__icon"><CircleHelp size={22} /></span><h3>Регистратура</h3><p>1 этаж, окно 3 · будни 08:00–19:00<br />Суббота 09:00–14:00</p><a href="tel:+78125550118"><Phone size={16} /> +7 (812) 555-01-18</a><a href="mailto:registry@zelenysad.clinic"><Mail size={16} /> registry@zelenysad.clinic</a></Reveal>
          <Reveal className="panel app-info-panel" delay={0.1}><HeartPulse size={22} /><div><strong>Здоровье · версия 1.0</strong><p>Демонстрационный личный кабинет. Не связан с реальной поликлиникой и не заменяет консультацию врача.</p></div></Reveal>
        </aside>
      </div>

      <Reveal className="panel faq-section">
        <div className="profile-section__heading"><span><Info size={20} /></span><div><h2>Частые вопросы</h2><p>Коротко о заявках, показателях и данных</p></div></div>
        <div className="faq-list">{faq.map((item, index) => <div key={item.question} className={openFaq === index ? "is-open" : ""}><button onClick={() => setOpenFaq(openFaq === index ? null : index)} aria-expanded={openFaq === index}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.question}</strong><motion.i animate={{ rotate: openFaq === index ? 180 : 0 }}><ChevronDown size={18} /></motion.i></button><AnimatePresence initial={false}>{openFaq === index && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}><p>{item.answer}</p></motion.div>}</AnimatePresence></div>)}</div>
      </Reveal>

      <ConfirmDialog open={resetOpen} onClose={() => setResetOpen(false)} title="Сбросить все локальные данные?" text="Будут удалены созданные заявки, изменения контактов, черновик и настройки. Страница перезагрузится с исходными демонстрационными данными. Это действие нельзя отменить." confirmLabel="Сбросить данные" onConfirm={resetDemo} />
    </div>
  );
}
