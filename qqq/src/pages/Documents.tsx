import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Download,
  FileBadge2,
  FileCheck2,
  FileText,
  HeartPulse,
  Printer,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import { metrics, type CabinetRequest, type PageId, type PatientProfile } from "../data";
import { useStore } from "../store";
import { downloadDocument, formatDate, metricDetailsBody, printDocument } from "../utils";
import { EmptyState, Modal, PageHeader, Reveal } from "../components/UI";

interface DocumentItem {
  id: string;
  title: string;
  category: "Справки" | "Медицинские документы";
  number: string;
  date: string;
  description: string;
  kind: "request" | "record" | "patient" | "policy";
  request?: CabinetRequest;
}

const safe = (value: string | number) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const requestBody = (request: CabinetRequest, profile: PatientProfile) => `
<p>Настоящий документ сформирован по заявке <strong>${safe(request.id)}</strong> для пациента <strong>${safe(profile.name)}</strong>.</p>
<div class="meta"><span>Участок</span><strong>${safe(profile.district)}</strong><span>Полис ОМС</span><strong>${safe(profile.policy)}</strong><span>Медицинская карта</span><strong>${safe(profile.recordId)}</strong><span>Тип документа</span><strong>${safe(request.title)}</strong><span>Количество экземпляров</span><strong>${request.copies}</strong></div>
<h2>Сведения по заявке</h2><p>${safe(request.comment)}</p>`;

const patientBody = (profile: PatientProfile) => `<p>Электронная карточка пациента</p><div class="meta"><span>ФИО</span><strong>${safe(profile.name)}</strong><span>Карта пациента</span><strong>${safe(profile.cardId)}</strong><span>Амбулаторная карта</span><strong>${safe(profile.recordId)}</strong><span>Участок</span><strong>${safe(profile.district)}</strong><span>Поликлиника</span><strong>${safe(profile.clinic)}</strong><span>Профиль</span><strong>${safe(profile.program)}</strong><span>Группа крови</span><strong>${safe(profile.blood)}</strong></div>`;

const policyBody = (profile: PatientProfile) => `<p>Электронная копия сведений полиса</p><div class="meta"><span>Пациент</span><strong>${safe(profile.name)}</strong><span>Полис ОМС</span><strong>${safe(profile.policy)}</strong><span>Прикрепление</span><strong>${safe(profile.clinic)}</strong><span>Участок</span><strong>${safe(profile.district)}</strong><span>Дата прикрепления</span><strong>12 марта 2024 г.</strong></div>`;

export function Documents({ navigate }: { navigate: (page: PageId) => void }) {
  const { requests, profile, notify } = useStore();
  const [category, setCategory] = useState<"Все" | DocumentItem["category"]>("Все");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<DocumentItem | null>(null);
  const documents = useMemo<DocumentItem[]>(() => {
    const ready = requests.filter((request) => request.status === "Готово").map((request) => ({
      id: `doc-${request.id}`,
      title: request.title,
      category: "Справки" as const,
      number: request.id,
      date: request.timeline.filter((item) => item.date).slice(-1)[0]?.date ?? request.createdAt,
      description: `${request.delivery} · ${request.copies} экз. · по заявке ${request.id}`,
      kind: "request" as const,
      request,
    }));
    return [
      ...ready,
      { id: "patient-card", title: "Карточка пациента", category: "Медицинские документы", number: profile.cardId, date: "2024-03-12T09:00:00", description: "Электронная карточка с участком, полисом и группой крови", kind: "patient" },
      { id: "record-extract", title: "Выписка показателей за год", category: "Медицинские документы", number: profile.recordId, date: "2026-10-16T12:00:00", description: `${metrics.length} показателей · 4 квартала · формируется из текущей карты`, kind: "record" },
      { id: "policy", title: "Сведения полиса ОМС", category: "Медицинские документы", number: "7845 2210", date: "2024-03-12T12:00:00", description: "Прикрепление к поликлинике «Зелёный сад»", kind: "policy" },
    ];
  }, [profile, requests]);
  const visible = documents.filter((document) => {
    const normalized = query.trim().toLocaleLowerCase("ru");
    return (category === "Все" || document.category === category) && (!normalized || `${document.title} ${document.number}`.toLocaleLowerCase("ru").includes(normalized));
  });

  const bodyFor = (document: DocumentItem) => {
    if (document.kind === "request" && document.request) return requestBody(document.request, profile);
    if (document.kind === "record") return metricDetailsBody(metrics, profile.name, profile.district);
    if (document.kind === "patient") return patientBody(profile);
    return policyBody(profile);
  };

  const download = (document: DocumentItem) => {
    downloadDocument(document.title, bodyFor(document), `${document.kind}-${document.number.replace(/[^a-zA-Zа-яА-Я0-9-]/g, "-")}`);
    notify("Документ скачан", `${document.title} сохранён как HTML-файл.`);
  };

  const print = (document: DocumentItem) => {
    if (!printDocument(document.title, bodyFor(document))) notify("Печать заблокирована", "Разрешите всплывающие окна и повторите.", "danger");
  };

  return (
    <div className="page-container documents-page">
      <PageHeader eyebrow="Электронный архив" title="Документы" description="Готовые справки, выписка показателей и карточка пациента — в одном месте." actions={<button className="button button--primary" onClick={() => navigate("new-request")}><FileText size={17} /> Запросить документ</button>} />

      <Reveal className="document-highlight">
        <div className="document-highlight__seal"><HeartPulse size={31} /></div><div><span className="eyebrow">Цифровая карта пациента</span><h2>{profile.name}</h2><p>{profile.program}</p><div><span><BadgeCheck size={16} /> Прикреплён</span><span>{profile.policy}</span><span>{profile.district}</span></div></div><button className="button button--light" onClick={() => setSelected(documents.find((document) => document.kind === "patient") ?? null)}>Открыть карточку <ArrowRight size={17} /></button>
      </Reveal>

      <Reveal className="documents-toolbar" delay={0.05}><div className="filter-tabs">{(["Все", "Справки", "Медицинские документы"] as const).map((item) => <button key={item} className={category === item ? "is-active" : ""} onClick={() => setCategory(item)}>{item}<span>{item === "Все" ? documents.length : documents.filter((document) => document.category === item).length}</span></button>)}</div><label className="table-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти документ" /></label></Reveal>

      {visible.length ? <div className="document-grid">{visible.map((document, index) => <Reveal key={document.id} className="document-card" delay={Math.min(index * 0.04, 0.16)}><div className="document-card__top"><span className={`document-card__icon document-card__icon--${document.kind === "patient" ? "student" : document.kind === "record" ? "record" : document.kind === "policy" ? "enrollment" : "request"}`}>{document.kind === "patient" ? <FileBadge2 size={24} /> : document.kind === "record" ? <HeartPulse size={24} /> : <FileCheck2 size={24} />}</span><span className="document-card__type">{document.category === "Справки" ? "Справка" : "Медкарта"}</span></div><h3>{document.title}</h3><p>{document.description}</p><div className="document-card__number">№ {document.number}</div><div className="document-card__date"><CalendarDays size={15} />{formatDate(document.date)}</div><div className="document-card__actions"><button className="button button--soft button--small" onClick={() => setSelected(document)}>Просмотр</button><button className="icon-button icon-button--soft" onClick={() => download(document)} aria-label={`Скачать ${document.title}`}><Download size={17} /></button><button className="icon-button icon-button--soft" onClick={() => print(document)} aria-label={`Печать: ${document.title}`}><Printer size={17} /></button></div></Reveal>)}</div> : <EmptyState icon={<Search size={26} />} title="Документы не найдены" text="Попробуйте изменить запрос или выбрать другую категорию." action={<button className="button button--soft" onClick={() => { setQuery(""); setCategory("Все"); }}>Сбросить фильтры</button>} />}

      <Reveal className="document-security"><ShieldCheck size={22} /><div><strong>Честный формат файлов</strong><p>Скачивается реальный HTML-документ, собранный из данных кабинета. Его можно открыть в браузере или распечатать. Это демонстрационные файлы без электронной подписи, юридической силы и медицинских рекомендаций.</p></div></Reveal>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.title ?? "Документ"} eyebrow={selected ? `№ ${selected.number}` : undefined} wide>
        {selected && <div className="document-preview"><div className="paper-preview"><header><span><HeartPulse size={24} /></span><div><strong>ЗДОРОВЬЕ</strong><small>Поликлиника «Зелёный сад»</small></div><BadgeCheck size={24} /></header><div className="paper-preview__title"><small>{selected.category === "Справки" ? "ЭЛЕКТРОННАЯ КОПИЯ" : "МЕДИЦИНСКИЙ ДОКУМЕНТ"}</small><h3>{selected.title}</h3><span>от {formatDate(selected.date)}</span></div>{selected.kind === "patient" ? <div className="paper-student"><span className="avatar">{profile.initials}</span><div><strong>{profile.name}</strong><p>{profile.program}</p></div></div> : <p>Документ сформирован для <strong>{profile.name}</strong>, {profile.district}.</p>}<dl><div><dt>Номер</dt><dd>{selected.number}</dd></div><div><dt>Карта</dt><dd>{profile.recordId}</dd></div>{selected.kind === "request" && selected.request && <div><dt>Способ получения</dt><dd>{selected.request.delivery}</dd></div>}{selected.kind === "record" && <div><dt>Показателей</dt><dd>{metrics.length}</dd></div>}{selected.kind === "policy" && <div><dt>Полис</dt><dd>{profile.policy}</dd></div>}</dl><div className="paper-preview__notice">Демонстрационный документ · не имеет юридической силы</div></div><div className="modal__actions"><button className="button button--primary" onClick={() => download(selected)}><Download size={17} /> Скачать HTML</button><button className="button button--light" onClick={() => print(selected)}><Printer size={17} /> Печать</button></div></div>}
      </Modal>
    </div>
  );
}
