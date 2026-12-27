# Здоровье — личный кабинет

Демонстрационный кабинет пациента по образцу [Зачётки](https://sigmno.github.io/zachetka/): показатели, расписание, заявки и документы. Данные вымышленные и хранятся только в браузере.

## Папки, как в примере

```
zdorovie/
├── index.html                 ← после сборки: единственный файл для GitHub Pages
├── README.md
├── public/favicon.svg
└── src/                       ← исходники (в примере лежали в папке «ппп/src»)
    ├── App.tsx
    ├── main.tsx
    ├── data.ts
    ├── store.tsx
    ├── utils.ts
    ├── index.css
    ├── pages.css
    ├── components/
    │   ├── Layout.tsx
    │   └── UI.tsx
    ├── pages/
    │   ├── Overview.tsx
    │   ├── Gradebook.tsx
    │   ├── Schedule.tsx
    │   ├── Requests.tsx
    │   ├── Documents.tsx
    │   └── Profile.tsx
    └── utils/
        └── cn.ts
```

Локально: `npm install`, затем `npm run dev`.

Сборка в один файл: `npm run build`. Готовый сайт — `dist/index.html`.
