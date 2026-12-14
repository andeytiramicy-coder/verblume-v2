export interface GenreCategory {
  id: string;
  label: string;
  keywords: string[];
  subgenres: { id: string; label: string; keywords: string[] }[];
}

export const GENRES_TREE: GenreCategory[] = [
  {
    id: 'all',
    label: 'Все жанры',
    keywords: [],
    subgenres: [],
  },
  {
    id: 'fantasy',
    label: 'Фэнтези',
    keywords: ['фэнтези', 'маг', 'дракон', 'эльф'],
    subgenres: [
      { id: 'dark_fantasy', label: 'Тёмное фэнтези', keywords: ['тёмн', 'темн', 'мрачн', 'некро'] },
      { id: 'urban_fantasy', label: 'Городское фэнтези', keywords: ['городск', 'современн', 'мегаполис'] },
      { id: 'epic_fantasy', label: 'Эпическое фэнтези', keywords: ['эпич', 'королев', 'импер', 'войн'] },
      { id: 'slavic_fantasy', label: 'Славянское фэнтези', keywords: ['славян', 'ведьм', 'леш', 'русь'] },
      { id: 'academy_magic', label: 'Магическая академия', keywords: ['академ', 'школ', 'студент', 'маг'] },
      { id: 'romantic_fantasy', label: 'Романтическое фэнтези', keywords: ['романт', 'любов', 'принц', 'невест'] },
      { id: 'isekai', label: 'Попаданцы и исекай', keywords: ['попадан', 'исекай', 'перерожд', 'другой мир'] },
    ],
  },
  {
    id: 'scifi',
    label: 'Фантастика и ЛитРПГ',
    keywords: ['фантастик', 'литрпг', 'litrpg', 'кибер', 'космос'],
    subgenres: [
      { id: 'litrpg', label: 'ЛитРПГ / РеалРПГ', keywords: ['литрпг', 'litrpg', 'реалрпг', 'система', 'уровн'] },
      { id: 'cyberpunk', label: 'Киберпанк', keywords: ['кибер', 'нейро', 'хакер', 'корпорац'] },
      { id: 'space_opera', label: 'Космическая опера', keywords: ['космос', 'звезд', 'звёзд', 'галакт', 'флот'] },
      { id: 'postapoc', label: 'Постапокалипсис', keywords: ['постапок', 'апокалипс', 'выжив', 'бункер', 'зона'] },
      { id: 'steampunk', label: 'Стимпанк и дизельпанк', keywords: ['стимпанк', 'паров', 'дизель', 'механ'] },
      { id: 'time_travel', label: 'Хронофантастика', keywords: ['времен', 'прошл', 'будущ', 'петл'] },
      { id: 'boyar_anime', label: 'Бояръ-аниме', keywords: ['бояр', 'клан', 'род', 'аристократ'] },
    ],
  },
  {
    id: 'thriller',
    label: 'Триллер, Детектив и Хоррор',
    keywords: ['триллер', 'детектив', 'хоррор', 'ужас', 'мистик'],
    subgenres: [
      { id: 'detective', label: 'Классический детектив', keywords: ['детектив', 'расслед', 'сыщик', 'убийств'] },
      { id: 'psych_thriller', label: 'Психологический триллер', keywords: ['триллер', 'маньяк', 'психолог', 'ловушк'] },
      { id: 'horror', label: 'Хоррор и сверхъестественное', keywords: ['хоррор', 'ужас', 'призрак', 'кошмар'] },
      { id: 'noir', label: 'Нуар и криминал', keywords: ['нуар', 'криминал', 'мафи', 'банд'] },
      { id: 'mystic', label: 'Мистика и оккультизм', keywords: ['мистик', 'тайн', 'проклят', 'ритуал'] },
    ],
  },
  {
    id: 'romance_ya',
    label: 'Проза, Романтика и YA',
    keywords: ['проза', 'роман', 'ya', 'молодёж', 'драма'],
    subgenres: [
      { id: 'ya', label: 'Молодёжная проза (YA)', keywords: ['ya', 'молод', 'подрост', 'школ', 'перв'] },
      { id: 'contemporary_romance', label: 'Современный любовный роман', keywords: ['любов', 'отношен', 'чувств', 'роман'] },
      { id: 'drama', label: 'Психологическая драма', keywords: ['драма', 'судьб', 'семь', 'выбор'] },
      { id: 'historical', label: 'Историческая проза', keywords: ['истор', 'век', 'эпох', 'дворц'] },
      { id: 'adventure', label: 'Приключения', keywords: ['приключ', 'путешеств', 'экспедиц', 'остров'] },
    ],
  },
  {
    id: 'asian_comics',
    label: 'Азия, Ранобэ и Комиксы',
    keywords: ['ранобэ', 'сянься', 'уся', 'комикс', 'манг'],
    subgenres: [
      { id: 'xianxia', label: 'Сянься и Уся (культивация)', keywords: ['сянься', 'уся', 'культивац', 'бессмерт', 'дао'] },
      { id: 'ranobe', label: 'Ранобэ и новеллы', keywords: ['ранобэ', 'новелл', 'гильд', 'геро'] },
      { id: 'manga_webtoon', label: 'Манга, манхва и вебтуны', keywords: ['манг', 'манхв', 'вебтун', 'комикс'] },
    ],
  },
];
