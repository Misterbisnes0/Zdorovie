export type PageId =
  | "overview"
  | "gradebook"
  | "schedule"
  | "requests"
  | "new-request"
  | "documents"
  | "profile";

export type RequestStatus = "На проверке" | "В работе" | "Готово" | "Отменено";
export type Delivery = "Электронно" | "В регистратуре";
export type ServiceCategory = "Запись" | "Справка" | "Направление" | "Выписка" | "Документ";
export type MetricType = "Анализ" | "Осмотр" | "Индекс" | "Процедура";
export type VisitType = "Приём" | "Тренировка" | "Анализ" | "Консультация";

export interface TimelineItem {
  title: string;
  description: string;
  date: string;
  done: boolean;
}

export interface CabinetRequest {
  id: string;
  serviceId: string;
  title: string;
  createdAt: string;
  desiredDate: string;
  delivery: Delivery;
  copies: number;
  comment: string;
  status: RequestStatus;
  attachmentNames: string[];
  timeline: TimelineItem[];
}

export interface RequestDraft {
  serviceId: string;
  delivery: Delivery;
  copies: number;
  desiredDate: string;
  comment: string;
  consent: boolean;
}

export interface Service {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  turnaround: string;
  category: ServiceCategory;
}

export interface Metric {
  id: string;
  quarter: number;
  title: string;
  type: MetricType;
  score: number | "Норма";
  date: string;
  doctor: string;
  value: string;
  department: string;
}

export interface Visit {
  id: string;
  day: number;
  start: string;
  end: string;
  title: string;
  type: VisitType;
  doctor: string;
  room: string;
  week: "both" | "odd" | "even";
  note?: string;
}

export interface PatientProfile {
  name: string;
  shortName: string;
  initials: string;
  cardId: string;
  recordId: string;
  district: string;
  age: string;
  program: string;
  clinic: string;
  email: string;
  phone: string;
  address: string;
  policy: string;
  blood: string;
}

export interface AppNotification {
  id: string;
  title: string;
  text: string;
  date: string;
  read: boolean;
  kind: "request" | "grade" | "schedule" | "system";
  requestId?: string;
}

export const services: Service[] = [
  {
    id: "therapist",
    title: "Запись к терапевту",
    shortTitle: "К терапевту",
    description: "Плановый или повторный приём участкового терапевта: жалобы, давление, направления и рекомендации по самоконтролю.",
    turnaround: "1–2 рабочих дня",
    category: "Запись",
  },
  {
    id: "certificate",
    title: "Справка о состоянии здоровья",
    shortTitle: "О здоровье",
    description: "Подтверждает, что вы состоите на обслуживании и не имеете противопоказаний для работы, учёбы или поездки.",
    turnaround: "1–2 рабочих дня",
    category: "Справка",
  },
  {
    id: "labs",
    title: "Направление на анализы",
    shortTitle: "На анализы",
    description: "Общий анализ крови, глюкоза, липидный профиль или витамин D — по назначению врача и вашему комментарию.",
    turnaround: "1 рабочий день",
    category: "Направление",
  },
  {
    id: "extract",
    title: "Выписка из медицинской карты",
    shortTitle: "Выписка",
    description: "Краткий перечень осмотров, анализов и заключений за выбранный период диспансерного наблюдения.",
    turnaround: "2–3 рабочих дня",
    category: "Выписка",
  },
  {
    id: "sport",
    title: "Справка для занятий спортом",
    shortTitle: "Для спорта",
    description: "Допуск в бассейн, зал или на групповые тренировки. Нужны свежие осмотр и отсутствие острых жалоб.",
    turnaround: "2 рабочих дня",
    category: "Справка",
  },
  {
    id: "duplicate",
    title: "Дубликат амбулаторной карты",
    shortTitle: "Дубликат карты",
    description: "Заявление на восстановление амбулаторной карты. После проверки попросят паспорт и полис ОМС.",
    turnaround: "до 7 рабочих дней",
    category: "Документ",
  },
];

export const metrics: Metric[] = [
  { id: "q1-1", quarter: 1, title: "Артериальное давление", type: "Осмотр", score: 4, date: "2026-01-18", doctor: "Соколова И. В.", value: "124/78 мм рт. ст.", department: "Терапия" },
  { id: "q1-2", quarter: 1, title: "Пульс в покое", type: "Индекс", score: 5, date: "2026-01-18", doctor: "Соколова И. В.", value: "68 уд/мин", department: "Терапия" },
  { id: "q1-3", quarter: 1, title: "Гемоглобин", type: "Анализ", score: 5, date: "2026-01-12", doctor: "Крылова Е. Н.", value: "138 г/л", department: "Клиническая лаборатория" },
  { id: "q1-4", quarter: 1, title: "Глюкоза натощак", type: "Анализ", score: 4, date: "2026-01-12", doctor: "Крылова Е. Н.", value: "5,1 ммоль/л", department: "Клиническая лаборатория" },
  { id: "q1-5", quarter: 1, title: "Индекс массы тела", type: "Осмотр", score: 4, date: "2026-01-20", doctor: "Волков Д. И.", value: "23,4 кг/м²", department: "Профилактика" },
  { id: "q1-6", quarter: 1, title: "Продолжительность сна", type: "Индекс", score: "Норма", date: "2026-01-22", doctor: "Орлова М. С.", value: "7,4 часа", department: "Самоконтроль" },
  { id: "q2-1", quarter: 2, title: "Холестерин общий", type: "Анализ", score: 4, date: "2026-04-08", doctor: "Лебедева Н. А.", value: "4,8 ммоль/л", department: "Клиническая лаборатория" },
  { id: "q2-2", quarter: 2, title: "Витамин D", type: "Анализ", score: 3, date: "2026-04-08", doctor: "Лебедева Н. А.", value: "22 нг/мл", department: "Клиническая лаборатория" },
  { id: "q2-3", quarter: 2, title: "Острота зрения", type: "Осмотр", score: 4, date: "2026-04-15", doctor: "Миронова О. В.", value: "0,9 / 0,8", department: "Офтальмология" },
  { id: "q2-4", quarter: 2, title: "Средние шаги за день", type: "Индекс", score: 5, date: "2026-04-20", doctor: "Волков Д. И.", value: "9 200 шагов", department: "Профилактика" },
  { id: "q2-5", quarter: 2, title: "Ферритин", type: "Анализ", score: 5, date: "2026-04-08", doctor: "Крылова Е. Н.", value: "48 мкг/л", department: "Клиническая лаборатория" },
  { id: "q2-6", quarter: 2, title: "Гибкость и осанка", type: "Процедура", score: "Норма", date: "2026-04-22", doctor: "Волков Д. И.", value: "без ограничений", department: "ЛФК" },
  { id: "q3-1", quarter: 3, title: "Артериальное давление", type: "Осмотр", score: 5, date: "2026-07-11", doctor: "Соколова И. В.", value: "118/76 мм рт. ст.", department: "Терапия" },
  { id: "q3-2", quarter: 3, title: "Глюкоза натощак", type: "Анализ", score: 5, date: "2026-07-09", doctor: "Крылова Е. Н.", value: "4,8 ммоль/л", department: "Клиническая лаборатория" },
  { id: "q3-3", quarter: 3, title: "Витамин D, контроль", type: "Анализ", score: 4, date: "2026-07-09", doctor: "Лебедева Н. А.", value: "34 нг/мл", department: "Клиническая лаборатория" },
  { id: "q3-4", quarter: 3, title: "Вариабельность пульса", type: "Индекс", score: 4, date: "2026-07-14", doctor: "Громов С. Л.", value: "62 мс", department: "Функциональная диагностика" },
  { id: "q3-5", quarter: 3, title: "Осмотр стоматолога", type: "Осмотр", score: "Норма", date: "2026-07-18", doctor: "Павлов Р. Ю.", value: "санация не нужна", department: "Стоматология" },
  { id: "q3-6", quarter: 3, title: "Сила корпуса", type: "Процедура", score: 5, date: "2026-07-21", doctor: "Волков Д. И.", value: "планка 70 сек", department: "ЛФК" },
  { id: "q4-1", quarter: 4, title: "Общий анализ крови", type: "Анализ", score: 5, date: "2026-10-06", doctor: "Крылова Е. Н.", value: "без отклонений", department: "Клиническая лаборатория" },
  { id: "q4-2", quarter: 4, title: "Липидный профиль", type: "Анализ", score: 4, date: "2026-10-06", doctor: "Лебедева Н. А.", value: "ЛПНП 2,9 ммоль/л", department: "Клиническая лаборатория" },
  { id: "q4-3", quarter: 4, title: "ЭКГ в покое", type: "Осмотр", score: 5, date: "2026-10-12", doctor: "Громов С. Л.", value: "ритм синусовый", department: "Функциональная диагностика" },
  { id: "q4-4", quarter: 4, title: "Индекс стресса", type: "Индекс", score: 4, date: "2026-10-14", doctor: "Орлова М. С.", value: "умеренный", department: "Самоконтроль" },
  { id: "q4-5", quarter: 4, title: "Флюорография", type: "Процедура", score: "Норма", date: "2026-10-09", doctor: "Зайцева Т. Р.", value: "патологии нет", department: "Лучевая диагностика" },
  { id: "q4-6", quarter: 4, title: "Сон и восстановление", type: "Индекс", score: 5, date: "2026-10-16", doctor: "Орлова М. С.", value: "7,8 часа", department: "Самоконтроль" },
];

export const visits: Visit[] = [
  { id: "m1", day: 1, start: "08:10", end: "08:40", title: "Утренняя зарядка", type: "Тренировка", doctor: "Волков Д. И.", room: "Зал А", week: "both" },
  { id: "m2", day: 1, start: "10:00", end: "10:30", title: "Терапевт", type: "Приём", doctor: "Соколова И. В.", room: "214", week: "both", note: "Участковый приём" },
  { id: "m3", day: 1, start: "19:00", end: "20:00", title: "Пилатес", type: "Тренировка", doctor: "Орлова М. С.", room: "Студия 2", week: "odd" },
  { id: "m4", day: 1, start: "19:00", end: "19:40", title: "Дыхательная практика", type: "Консультация", doctor: "Орлова М. С.", room: "Кабинет тишины", week: "even" },
  { id: "t1", day: 2, start: "07:40", end: "08:05", title: "Контроль давления", type: "Анализ", doctor: "Самоконтроль", room: "Дома", week: "both" },
  { id: "t2", day: 2, start: "12:20", end: "13:00", title: "Диетолог", type: "Консультация", doctor: "Миронова О. В.", room: "118", week: "both" },
  { id: "t3", day: 2, start: "18:10", end: "19:10", title: "Силовая тренировка", type: "Тренировка", doctor: "Волков Д. И.", room: "Зал B", week: "both" },
  { id: "w1", day: 3, start: "09:00", end: "09:30", title: "Общий анализ крови", type: "Анализ", doctor: "Крылова Е. Н.", room: "Лаборатория 3", week: "both" },
  { id: "w2", day: 3, start: "15:30", end: "16:10", title: "Стоматолог", type: "Приём", doctor: "Павлов Р. Ю.", room: "305", week: "odd" },
  { id: "w3", day: 3, start: "18:30", end: "19:15", title: "Йога для спины", type: "Тренировка", doctor: "Орлова М. С.", room: "Студия 1", week: "both" },
  { id: "th1", day: 4, start: "08:00", end: "08:40", title: "Прогулка 6 000 шагов", type: "Тренировка", doctor: "Самоконтроль", room: "Парк", week: "both" },
  { id: "th2", day: 4, start: "11:40", end: "12:20", title: "Кардиолог", type: "Приём", doctor: "Громов С. Л.", room: "221", week: "both" },
  { id: "th3", day: 4, start: "17:00", end: "17:30", title: "Консультация по сну", type: "Консультация", doctor: "Орлова М. С.", room: "112", week: "even" },
  { id: "f1", day: 5, start: "09:20", end: "10:00", title: "Эндокринолог", type: "Приём", doctor: "Лебедева Н. А.", room: "109", week: "both" },
  { id: "f2", day: 5, start: "13:00", end: "13:25", title: "Витамин D и ферритин", type: "Анализ", doctor: "Крылова Е. Н.", room: "Лаборатория 1", week: "odd" },
  { id: "f3", day: 5, start: "19:10", end: "20:00", title: "Плавание", type: "Тренировка", doctor: "Волков Д. И.", room: "Бассейн", week: "both" },
  { id: "s1", day: 6, start: "10:00", end: "11:00", title: "Семейная прогулка", type: "Тренировка", doctor: "Самоконтроль", room: "Набережная", week: "both" },
  { id: "s2", day: 6, start: "12:30", end: "12:50", title: "Контроль глюкозы", type: "Анализ", doctor: "Самоконтроль", room: "Дома", week: "odd" },
];

export const initialProfile: PatientProfile = {
  name: "София Андреевна Лебедева",
  shortName: "София Лебедева",
  initials: "СЛ",
  cardId: "ПАЦ-24-1186",
  recordId: "МК-2024/1186",
  district: "Участок 4",
  age: "32 года",
  program: "Диспансерное наблюдение · терапевтический профиль",
  clinic: "Поликлиника «Зелёный сад»",
  email: "s.lebedeva@health.mail",
  phone: "+7 (921) 458-27-16",
  address: "Санкт-Петербург, ул. Садовая, 42",
  policy: "ОМС 7845 2210 8831 0042",
  blood: "II (A) Rh+",
};

export const emptyDraft: RequestDraft = {
  serviceId: "therapist",
  delivery: "Электронно",
  copies: 1,
  desiredDate: "",
  comment: "",
  consent: false,
};

const isoOffset = (days: number, hour = 12) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

export const createInitialRequests = (): CabinetRequest[] => [
  {
    id: "ЗД-260914",
    serviceId: "therapist",
    title: "Запись к терапевту",
    createdAt: isoOffset(-2, 10),
    desiredDate: isoOffset(2),
    delivery: "В регистратуре",
    copies: 1,
    comment: "Повторный приём: контроль давления и самочувствия после коррекции витамина D.",
    status: "На проверке",
    attachmentNames: [],
    timeline: [
      { title: "Заявка создана", description: "Данные переданы в регистратуру", date: isoOffset(-2, 10), done: true },
      { title: "Проверка данных", description: "Администратор сверяет участок и полис", date: isoOffset(-2, 11), done: true },
      { title: "Подбор времени", description: "Начнётся после проверки заявки", date: "", done: false },
    ],
  },
  {
    id: "ЗД-260827",
    serviceId: "labs",
    title: "Направление на анализы",
    createdAt: isoOffset(-9, 15),
    desiredDate: isoOffset(1),
    delivery: "Электронно",
    copies: 1,
    comment: "Нужны общий анализ крови, глюкоза и витамин D. Сдавать натощак.",
    status: "В работе",
    attachmentNames: ["napravlenie-terapevt.pdf"],
    timeline: [
      { title: "Заявка создана", description: "Заявка зарегистрирована", date: isoOffset(-9, 15), done: true },
      { title: "Назначение подтверждено", description: "Терапевт подтвердил перечень исследований", date: isoOffset(-8, 9), done: true },
      { title: "Направление готовится", description: "Ориентировочная готовность — завтра", date: isoOffset(-1, 14), done: true },
      { title: "Готово к получению", description: "Раздел «Документы»", date: "", done: false },
    ],
  },
  {
    id: "ЗД-260602",
    serviceId: "certificate",
    title: "Справка о состоянии здоровья",
    createdAt: isoOffset(-31, 11),
    desiredDate: isoOffset(-27),
    delivery: "Электронно",
    copies: 1,
    comment: "Для работодателя, без указания диагнозов. Нужна печать поликлиники.",
    status: "Готово",
    attachmentNames: [],
    timeline: [
      { title: "Заявка создана", description: "Заявка зарегистрирована", date: isoOffset(-31, 11), done: true },
      { title: "Данные проверены", description: "Сведения карты подтверждены", date: isoOffset(-30, 12), done: true },
      { title: "Документ готов", description: "Доступен для просмотра и скачивания", date: isoOffset(-28, 16), done: true },
    ],
  },
];

export const createInitialNotifications = (): AppNotification[] => [
  { id: "n1", title: "Заявка принята", text: "Запись к терапевту передана администратору участка.", date: isoOffset(-2, 11), read: false, kind: "request", requestId: "ЗД-260914" },
  { id: "n2", title: "Изменение в расписании", text: "В четверг приём кардиолога перенесён в кабинет 221.", date: isoOffset(-1, 8), read: false, kind: "schedule" },
  { id: "n3", title: "Направление готовится", text: "Лаборатория формирует направление на анализы.", date: isoOffset(-1, 14), read: true, kind: "request", requestId: "ЗД-260827" },
  { id: "n4", title: "Справка готова", text: "Справку о состоянии здоровья можно скачать в разделе «Документы».", date: isoOffset(-28, 16), read: true, kind: "request", requestId: "ЗД-260602" },
  { id: "n5", title: "Новый показатель", text: "ЭКГ в покое добавлена в карту здоровья: норма.", date: isoOffset(-4, 13), read: true, kind: "grade" },
];

export const dayNames = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];
export const dayNamesShort = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
export const quarterNames = ["I квартал", "II квартал", "III квартал", "IV квартал"];
