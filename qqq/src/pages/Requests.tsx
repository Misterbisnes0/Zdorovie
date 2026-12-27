import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  Copy,
  Download,
  FileCheck2,
  FileText,
  Files,
  Mail,
  MapPin,
  Minus,
  Paperclip,
  Plus,
  Search,
  Send,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { emptyDraft, services, type CabinetRequest, type PageId, type RequestStatus } from "../data";
import { useStore } from "../store";
import { formatDate, formatShortDate, formatTime } from "../utils";
import { ConfirmDialog, EmptyState, Modal, PageHeader, Reveal, StatusBadge } from "../components/UI";

const statusFilters: (RequestStatus | "Все")[] = ["Все", "На проверке", "В работе", "Готово", "Отменено"];

export function Requests({ navigate }: { navigate: (page: PageId) => void }) {
  const { requests, cancelRequest, notify } = useStore();
  const [filter, setFilter] = useState<RequestStatus | "Все">("Все");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CabinetRequest | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const filtered = useMemo(() => requests.filter((request) => {
    const matchesStatus = filter === "Все" || request.status === filter;
    const normalized = query.trim().toLocaleLowerCase("ru");
    const matchesQuery = !normalized || `${request.title} ${request.id} ${request.comment}`.toLocaleLowerCase("ru").includes(normalized);
    return matchesStatus && matchesQuery;
  }), [filter, query, requests]);
  const currentSelected = selected ? requests.find((request) => request.id === selected.id) ?? selected : null;

  return (
    <div className="page-container requests-page">
      <PageHeader eyebrow="Регистратура" title="Мои заявки" description="Записывайтесь к врачу, заказывайте справки и направления, следите за статусом без звонка в поликлинику." actions={<button className="button button--primary" onClick={() => navigate("new-request")}><Plus size={17} /> Новая заявка</button>} />

      <Reveal className="request-stats">
        {statusFilters.slice(1).map((status, index) => {
          const count = requests.filter((request) => request.status === status).length;
          const icons = [Clock3, FileText, FileCheck2, X];
          const Icon = icons[index];
          return <button key={status} onClick={() => setFilter(status)} className={filter === status ? "is-active" : ""}><span className={`request-stat-icon request-stat-icon--${index}`}><Icon size={19} /></span><div><strong>{count}</strong><small>{status === "На проверке" ? "на проверке" : status === "В работе" ? "в работе" : status === "Готово" ? "готово" : "отменено"}</small></div></button>;
        })}
      </Reveal>

      <Reveal className="panel requests-panel" delay={0.05}>
        <div className="requests-toolbar">
          <div className="filter-tabs">{statusFilters.map((status) => <button key={status} className={filter === status ? "is-active" : ""} onClick={() => setFilter(status)}>{status}{status !== "Все" && <span>{requests.filter((request) => request.status === status).length}</span>}</button>)}</div>
          <label className="table-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Номер или название" /></label>
        </div>
        {filtered.length ? (
          <motion.div layout className="request-list">
            <AnimatePresence initial={false} mode="popLayout">
              {filtered.map((request) => (
                <motion.article layout key={request.id} className="request-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                  <button className="request-card__main" onClick={() => setSelected(request)}>
                    <span className="request-card__icon"><FileText size={22} /></span>
                    <div className="request-card__content"><div className="request-card__title"><h3>{request.title}</h3><StatusBadge status={request.status} /></div><span className="request-card__number">{request.id} · создано {formatShortDate(request.createdAt)}</span><div className="request-card__meta"><span><CalendarDays size={15} /> Желаемая дата: {formatDate(request.desiredDate, { day: "numeric", month: "long" })}</span><span>{request.delivery === "Электронно" ? <Mail size={15} /> : <Building2 size={15} />}{request.delivery}</span>{request.attachmentNames.length > 0 && <span><Paperclip size={15} />{request.attachmentNames.length}</span>}</div></div>
                    <ChevronRight className="request-card__chevron" size={20} />
                  </button>
                  <div className="request-card__actions">
                    <button className="text-button" onClick={() => setSelected(request)}>Подробнее</button>
                    {request.status === "Готово" && <button className="button button--soft button--small" onClick={() => navigate("documents")}><Download size={15} /> Документ</button>}
                    {(request.status === "На проверке" || request.status === "В работе") && <button className="text-button text-button--danger" onClick={() => setCancelId(request.id)}>Отменить</button>}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : <EmptyState icon={<Files size={26} />} title="Заявки не найдены" text={query ? "По вашему запросу ничего нет. Измените условия поиска." : "В этой категории пока нет заявок."} action={<button className="button button--soft" onClick={() => { setFilter("Все"); setQuery(""); }}>Показать все</button>} />}
      </Reveal>

      <Reveal className="local-mode-note"><CircleAlert size={18} /><p><strong>Демонстрационный кабинет.</strong> Новые заявки, отмены и черновики сохраняются только в этом браузере. В регистратуру поликлиники ничего не отправляется. Это не медицинская услуга.</p></Reveal>

      <Modal open={Boolean(currentSelected)} onClose={() => setSelected(null)} title={currentSelected?.title ?? "Заявка"} eyebrow={currentSelected?.id} wide>
        {currentSelected && <div className="request-details"><div className="request-details__top"><StatusBadge status={currentSelected.status} /><span>Создано {formatDate(currentSelected.createdAt)} в {formatTime(currentSelected.createdAt)}</span></div><div className="request-details__grid"><dl><div><dt>Способ получения</dt><dd>{currentSelected.delivery}</dd></div><div><dt>Желаемая дата</dt><dd>{formatDate(currentSelected.desiredDate)}</dd></div><div><dt>Экземпляры</dt><dd>{currentSelected.copies}</dd></div><div><dt>Приложения</dt><dd>{currentSelected.attachmentNames.length ? currentSelected.attachmentNames.join(", ") : "Нет"}</dd></div></dl><div className="request-comment"><span>Комментарий к заявке</span><p>{currentSelected.comment}</p></div></div><div className="request-timeline"><h3>История заявки</h3>{currentSelected.timeline.map((item, index) => <div key={`${item.title}-${index}`} className={`${item.done ? "is-done" : ""} ${item.title.includes("отменена") ? "is-cancelled" : ""}`}><span>{item.done ? <Check size={13} /> : index + 1}</span><div><strong>{item.title}</strong><p>{item.description}</p>{item.date && <small>{formatDate(item.date, { day: "numeric", month: "long" })}, {formatTime(item.date)}</small>}</div></div>)}</div><div className="modal__actions">{(currentSelected.status === "На проверке" || currentSelected.status === "В работе") && <button className="button button--danger-ghost" onClick={() => { setCancelId(currentSelected.id); setSelected(null); }}>Отменить заявку</button>}{currentSelected.status === "Готово" && <button className="button button--primary" onClick={() => { setSelected(null); navigate("documents"); }}><Download size={17} /> Открыть документ</button>}<button className="button button--ghost" onClick={() => setSelected(null)}>Закрыть</button></div></div>}
      </Modal>

      <ConfirmDialog open={Boolean(cancelId)} onClose={() => setCancelId(null)} title="Отменить заявку?" text={`Заявка ${cancelId ?? ""} будет отмечена как отменённая только в этом демо-кабинете. Восстановить её нельзя, но можно создать новую.`} confirmLabel="Да, отменить" onConfirm={() => { if (cancelId) { cancelRequest(cancelId); notify("Заявка отменена", `${cancelId} обновлена в локальном списке.`, "info"); } }} />
    </div>
  );
}

interface FormErrors {
  serviceId?: string;
  desiredDate?: string;
  comment?: string;
  consent?: string;
  attachments?: string;
}

const presets = ["Контроль давления", "Для работодателя", "Перед тренировками"];

export function NewRequest({ navigate }: { navigate: (page: PageId) => void }) {
  const { draft, setDraft, addRequest, profile, notify } = useStore();
  const [errors, setErrors] = useState<FormErrors>({});
  const [files, setFiles] = useState<File[]>([]);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const service = services.find((item) => item.id === draft.serviceId) ?? services[0];
  const minDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }, []);
  const completedFields = [Boolean(draft.serviceId), Boolean(draft.desiredDate), draft.comment.trim().length >= 10, draft.consent].filter(Boolean).length;

  const update = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    const invalidType = selectedFiles.find((file) => !allowed.includes(file.type));
    const tooLarge = selectedFiles.find((file) => file.size > 5 * 1024 * 1024);
    if (invalidType) {
      setErrors((current) => ({ ...current, attachments: `${invalidType.name}: поддерживаются PDF, JPG и PNG.` }));
    } else if (tooLarge) {
      setErrors((current) => ({ ...current, attachments: `${tooLarge.name}: размер файла превышает 5 МБ.` }));
    } else if (files.length + selectedFiles.length > 3) {
      setErrors((current) => ({ ...current, attachments: "Можно приложить не более трёх файлов." }));
    } else {
      setFiles((current) => [...current, ...selectedFiles]);
      setErrors((current) => ({ ...current, attachments: undefined }));
    }
    event.target.value = "";
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    if (!draft.serviceId) nextErrors.serviceId = "Выберите услугу.";
    if (!draft.desiredDate) nextErrors.desiredDate = "Укажите желаемую дату.";
    else if (draft.desiredDate < minDate) nextErrors.desiredDate = "Выберите дату не раньше завтрашнего дня.";
    if (draft.comment.trim().length < 10) nextErrors.comment = "Опишите цель обращения — не менее 10 символов.";
    if (!draft.consent) nextErrors.consent = "Подтвердите проверку данных.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      notify("Проверьте форму", "Некоторые обязательные поля заполнены не полностью.", "danger");
      document.querySelector(".field--error, .form-section--error")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const id = addRequest({ ...draft, copies: draft.delivery === "Электронно" ? 1 : draft.copies }, files.map((file) => file.name));
    setSubmittedId(id);
    setFiles([]);
    notify("Заявка сохранена", `${id} добавлена в список на этом устройстве.`);
  };

  const clearDraft = () => {
    setDraft(emptyDraft);
    setFiles([]);
    setErrors({});
    notify("Черновик очищен", "Можно заполнить заявку заново.", "info");
  };

  return (
    <div className="page-container new-request-page">
      <button className="back-link" onClick={() => navigate("requests")}><ArrowLeft size={17} /> К моим заявкам</button>
      <PageHeader eyebrow="Новый запрос" title="Заявка в поликлинику" description="Заполните сведения ниже. Обязательные поля отмечены звёздочкой. Врач заявку не получит — это учебный интерфейс." actions={<button className="text-button text-button--danger" onClick={clearDraft}><Trash2 size={16} /> Очистить черновик</button>} />

      <div className="request-form-layout">
        <form className="request-form" onSubmit={submit} noValidate>
          <Reveal className={`form-section ${errors.serviceId ? "form-section--error" : ""}`}>
            <div className="form-section__heading"><span>1</span><div><h2>Услуга и способ получения</h2><p>Выберите, что нужно, и как удобнее получить результат</p></div></div>
            <fieldset className="service-options"><legend>Что нужно <b>*</b></legend>{services.map((item) => <label key={item.id} className={`service-option ${draft.serviceId === item.id ? "is-selected" : ""}`}><input type="radio" name="service" value={item.id} checked={draft.serviceId === item.id} onChange={() => update("serviceId", item.id)} /><span className="service-option__check">{draft.serviceId === item.id && <Check size={13} />}</span><span className="service-option__icon">{item.category === "Запись" || item.category === "Справка" ? <FileCheck2 size={21} /> : item.category === "Выписка" || item.category === "Направление" ? <Files size={21} /> : <FileText size={21} />}</span><div><strong>{item.title}</strong><p>{item.description}</p><small><Clock3 size={13} /> {item.turnaround}<i />Бесплатно по ОМС</small></div></label>)}</fieldset>
            <fieldset className="delivery-options"><legend>Как хотите получить <b>*</b></legend><div><label className={draft.delivery === "Электронно" ? "is-selected" : ""}><input type="radio" name="delivery" checked={draft.delivery === "Электронно"} onChange={() => { update("delivery", "Электронно"); update("copies", 1); }} /><Mail size={21} /><span><strong>Электронно</strong><small>Документ появится в личном кабинете</small></span><i>{draft.delivery === "Электронно" && <Check size={12} />}</i></label><label className={draft.delivery === "В регистратуре" ? "is-selected" : ""}><input type="radio" name="delivery" checked={draft.delivery === "В регистратуре"} onChange={() => update("delivery", "В регистратуре")} /><Building2 size={21} /><span><strong>В регистратуре</strong><small>1 этаж, окно 3, будни 08:00–19:00</small></span><i>{draft.delivery === "В регистратуре" && <Check size={12} />}</i></label></div></fieldset>
            {draft.delivery === "В регистратуре" && <div className="copies-field"><span><Copy size={18} /><span><strong>Количество экземпляров</strong><small>От одного до трёх</small></span></span><div className="stepper"><button type="button" onClick={() => update("copies", Math.max(1, draft.copies - 1))} disabled={draft.copies <= 1} aria-label="Уменьшить количество"><Minus size={16} /></button><strong>{draft.copies}</strong><button type="button" onClick={() => update("copies", Math.min(3, draft.copies + 1))} disabled={draft.copies >= 3} aria-label="Увеличить количество"><Plus size={16} /></button></div></div>}
          </Reveal>

          <Reveal className="form-section" delay={0.05}>
            <div className="form-section__heading"><span>2</span><div><h2>Срок и подробности</h2><p>Уточните информацию для регистратуры</p></div></div>
            <label className={`field ${errors.desiredDate ? "field--error" : ""}`}><span>Желаемая дата <b>*</b></span><div className="date-input"><input type="date" min={minDate} value={draft.desiredDate} onChange={(event) => update("desiredDate", event.target.value)} /><CalendarDays size={17} /></div>{errors.desiredDate && <small className="field-error"><CircleAlert size={13} />{errors.desiredDate}</small>}<em>Дата является пожеланием и в реальной поликлинике подтверждается отдельно.</em></label>
            <label className={`field ${errors.comment ? "field--error" : ""}`}><span>Комментарий к заявке <b>*</b></span><textarea value={draft.comment} maxLength={500} rows={5} placeholder="Например: справка нужна для работодателя, без указания диагнозов" onChange={(event) => update("comment", event.target.value)} /><span className="field-counter">{draft.comment.length} / 500</span>{errors.comment && <small className="field-error"><CircleAlert size={13} />{errors.comment}</small>}<em>Напишите цель обращения и что обязательно указать в документе.</em></label>
            <div className="comment-presets"><span>Быстро добавить:</span>{presets.map((preset) => <button type="button" key={preset} onClick={() => update("comment", `${preset}. Прошу учесть участок, полис ОМС и последние показатели карты.`)}>{preset}</button>)}</div>
            <div className="attachment-field"><span>Приложения <small>необязательно</small></span><input ref={fileInput} type="file" hidden multiple accept=".pdf,.jpg,.jpeg,.png" onChange={addFiles} /><button type="button" className="upload-zone" onClick={() => fileInput.current?.click()}><UploadCloud size={25} /><span><strong>Выберите файлы</strong><small>PDF, JPG или PNG · до 5 МБ · не более 3 файлов</small></span></button>{errors.attachments && <small className="field-error"><CircleAlert size={13} />{errors.attachments}</small>}{files.length > 0 && <div className="attachment-list"><AnimatePresence>{files.map((file, index) => <motion.div key={`${file.name}-${file.lastModified}-${index}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 10 }}><Paperclip size={16} /><span><strong>{file.name}</strong><small>{(file.size / 1024).toFixed(0)} КБ</small></span><button type="button" onClick={() => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Удалить ${file.name}`}><X size={16} /></button></motion.div>)}</AnimatePresence></div>}<p className="attachment-honesty">Имена файлов сохранятся в заявке; сами файлы не загружаются на сервер в демо-режиме.</p></div>
          </Reveal>

          <Reveal className="form-section form-section--submit" delay={0.08}>
            <label className={`consent-field ${errors.consent ? "field--error" : ""}`}><input type="checkbox" checked={draft.consent} onChange={(event) => update("consent", event.target.checked)} /><span className="custom-checkbox">{draft.consent && <Check size={13} />}</span><span>Я проверил(а) данные заявки и понимаю, что в демо-режиме она сохраняется только на этом устройстве и не является обращением к врачу.</span></label>{errors.consent && <small className="field-error"><CircleAlert size={13} />{errors.consent}</small>}<div className="form-submit-row"><div><CheckCircle2 size={16} /><span>Черновик сохраняется автоматически</span></div><button className="button button--primary button--large" type="submit"><Send size={17} /> Сохранить заявку</button></div>
          </Reveal>
        </form>

        <aside className="request-summary-wrap">
          <Reveal className="request-summary" delay={0.1}>
            <div className="request-summary__head"><span className="eyebrow">Ваша заявка</span><span>{completedFields} / 4</span></div><div className="summary-progress"><motion.i animate={{ width: `${completedFields * 25}%` }} /></div><span className="request-summary__icon"><FileText size={25} /></span><h3>{service.title}</h3><p>{service.turnaround}</p><dl><div><dt>Получение</dt><dd>{draft.delivery}</dd></div>{draft.delivery === "В регистратуре" && <div><dt>Экземпляры</dt><dd>{draft.copies}</dd></div>}<div><dt>Желаемая дата</dt><dd>{draft.desiredDate ? formatDate(`${draft.desiredDate}T12:00:00`, { day: "numeric", month: "long" }) : "Не выбрана"}</dd></div><div><dt>Пациент</dt><dd>{profile.shortName}</dd></div><div><dt>Участок</dt><dd>{profile.district}</dd></div><div><dt>Стоимость</dt><dd className="summary-free">По полису ОМС</dd></div></dl><div className="request-summary__note"><MapPin size={16} /><p>{draft.delivery === "В регистратуре" ? "Получение: 1 этаж, окно 3. Возьмите паспорт и полис." : "После обработки документ будет доступен в разделе «Документы»."}</p></div>
          </Reveal>
          <Reveal className="summary-help" delay={0.14}><CircleAlert size={18} /><p>Если не нашли нужную услугу, напишите в регистратуру: <a href="mailto:registry@zelenysad.clinic">registry@zelenysad.clinic</a></p></Reveal>
        </aside>
      </div>

      <Modal open={Boolean(submittedId)} onClose={() => { setSubmittedId(null); navigate("requests"); }} title="Заявка сохранена" eyebrow={submittedId ?? undefined}>
        <div className="success-state"><span><CheckCircle2 size={34} /></span><h3>Готово — черновик стал заявкой</h3><p>Она появилась в списке со статусом «На проверке». В демо-режиме данные сохранены локально и не отправлены в поликлинику.</p><div className="modal__actions"><button className="button button--primary" onClick={() => { setSubmittedId(null); navigate("requests"); }}>К заявкам <ArrowRight size={17} /></button><button className="button button--ghost" onClick={() => { setSubmittedId(null); navigate("overview"); }}>На главную</button></div></div>
      </Modal>
    </div>
  );
}
