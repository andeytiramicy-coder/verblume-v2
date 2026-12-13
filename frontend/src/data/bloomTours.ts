export interface TourStep {
  selector: string;
  title: string;
  description: string;
}

export interface TabTour {
  tabTitle: string;
  steps: TourStep[];
}

export const BLOOM_TOURS: Record<string, TabTour> = {
  feed: {
    tabTitle: 'Главная лента',
    steps: [
      { selector: '[data-tour="sidebar-nav"]', title: 'Боковая навигация', description: 'Наведите курсор на левую панель, чтобы раскрыть меню разделов и профиль, или закрепите её булавкой.' },
      { selector: '[data-tour="feed-filters"]', title: 'Поиск и фильтры жанров', description: 'Здесь можно быстро отфильтровать витрину по нужному жанру или найти книгу по названию и автору.' },
      { selector: '[data-tour="feed-shelves"]', title: 'Книжные полки', description: 'Три подборки — Топ книг, Новинки и Недавно обновлённые. Нажмите на любую обложку, чтобы открыть читалку.' },
      { selector: '[data-tour="right-drawer"]', title: 'Клубы и сообщества', description: 'Справа находятся чаты по книгам и жанровые сообщества — наведите курсор, чтобы присоединиться.' },
    ],
  },
  shorts: {
    tabTitle: 'Книжные шортсы',
    steps: [
      { selector: '[data-tour="shorts-card"]', title: 'Карточка-тизер', description: 'Короткие цепляющие отрывки из книг с атмосферным фоном. Листайте ленту и открывайте понравившуюся книгу сразу в читалке.' },
      { selector: '[data-tour="shorts-actions"]', title: 'Реакции и обсуждение', description: 'Ставьте лайки, переходите в профиль автора или открывайте живой чат обсуждения книги в один клик.' },
    ],
  },
  chat: {
    tabTitle: 'Мессенджер и клубы',
    steps: [
      { selector: '[data-tour="chat-rooms"]', title: 'Комнаты и книжные клубы', description: 'Переключайтесь между общим чатом читателей, клубными комнатами конкретных книг и жанровыми каналами.' },
      { selector: '[data-tour="chat-feed"]', title: 'Живой диалог', description: 'Обсуждайте сюжетные повороты в реальном времени — сообщения авторов выделяются специальным значком.' },
    ],
  },
  library: {
    tabTitle: 'Библиотека',
    steps: [
      { selector: '[data-tour="library-tabs"]', title: 'Разделы библиотеки', description: 'Переключайтесь между уведомлениями, вашей личной полкой, любимыми авторами и сообществами.' },
      { selector: '[data-tour="library-content"]', title: 'Ваша книжная полка', description: 'Все книги, которые вы открывали для чтения, автоматически сохраняются здесь для быстрого возврата.' },
    ],
  },
  more: {
    tabTitle: 'Студия автора',
    steps: [
      { selector: '[data-tour="studio-tabs"]', title: 'Инструменты автора', description: 'Управляйте публикацией книг, циклами, списком своих произведений, авторским блогом и личным мини-сайтом.' },
      { selector: '[data-tour="studio-meta"]', title: 'Паспорт произведения и обложка', description: 'Укажите формат (роман, комикс, фанфик), выберите жанр и до 5 поджанров, возрастной рейтинг и загрузите обложку.' },
      { selector: '[data-tour="studio-editor"]', title: 'Редактор глав и ИИ-помощник', description: 'Пишите текст главы, импортируйте .fb2/.docx/.txt или попросите ИИ продолжить сцену.' },
    ],
  },
  settings: {
    tabTitle: 'Настройки',
    steps: [
      { selector: '[data-tour="settings-tabs"]', title: 'Вкладки настроек', description: 'Настройте профиль и роли, выберите тему оформления, параметры безопасности или откройте панель управления.' },
      { selector: '[data-tour="settings-body"]', title: 'Оформление и шрифт читалки', description: 'Переключайте готовые пресеты тем или задайте свой акцентный цвет и комфортный размер шрифта по умолчанию.' },
    ],
  },
};
