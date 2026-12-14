export interface AchievementItem {
  id: string;
  cat: 'Чтение' | 'Авторство' | 'Сообщество' | 'Блум и питомец' | 'Коллекционер';
  icon: string;
  title: string;
  desc: string;
  current: number;
  target: number;
}

export function build100Achievements(stats: {
  booksCount: number;
  shelfCount: number;
  likesCount: number;
  postsCount: number;
  bloomXp: number;
}): AchievementItem[] {
  const list: AchievementItem[] = [];

  const shelfSteps = Array.from({ length: 20 }, (_, i) => (i + 1) * 3);
  shelfSteps.forEach((n, i) => {
    list.push({
      id: 'read_' + i,
      cat: 'Чтение',
      icon: n >= 45 ? '👑' : n >= 18 ? '📖' : '📚',
      title: `Читательский рубеж #${i + 1}`,
      desc: `Сохранить на полку ${n} кн.`,
      current: Math.min(stats.shelfCount, n),
      target: n,
    });
  });

  const bookSteps = Array.from({ length: 20 }, (_, i) => (i + 1) * 2);
  bookSteps.forEach((n, i) => {
    list.push({
      id: 'auth_' + i,
      cat: 'Авторство',
      icon: n >= 30 ? '🏆' : n >= 10 ? '✍️' : '🖋️',
      title: `Перо мастера #${i + 1}`,
      desc: `Опубликовать ${n} произведений`,
      current: Math.min(stats.booksCount, n),
      target: n,
    });
  });

  const likeSteps = Array.from({ length: 20 }, (_, i) => (i + 1) * 15);
  likeSteps.forEach((n, i) => {
    list.push({
      id: 'like_' + i,
      cat: 'Сообщество',
      icon: n >= 200 ? '💎' : n >= 75 ? '🔥' : '❤️',
      title: `Признание публики #${i + 1}`,
      desc: `Собрать ${n} лайков читателей`,
      current: Math.min(stats.likesCount, n),
      target: n,
    });
  });

  const bloomSteps = Array.from({ length: 20 }, (_, i) => (i + 1) * 25);
  bloomSteps.forEach((n, i) => {
    list.push({
      id: 'bloom_' + i,
      cat: 'Блум и питомец',
      icon: n >= 350 ? '🦁' : n >= 150 ? '🐈' : '🐱',
      title: `Хранитель Блума #${i + 1}`,
      desc: `Накопить ${n} опыта питомца Блума`,
      current: Math.min(stats.bloomXp, n),
      target: n,
    });
  });

  const postSteps = Array.from({ length: 20 }, (_, i) => (i + 1) * 5);
  postSteps.forEach((n, i) => {
    list.push({
      id: 'post_' + i,
      cat: 'Коллекционер',
      icon: n >= 75 ? '🌟' : n >= 30 ? '💬' : '📝',
      title: `Хроникёр ленты #${i + 1}`,
      desc: `Опубликовать ${n} постов и заметок в ленте`,
      current: Math.min(stats.postsCount, n),
      target: n,
    });
  });

  return list;
}
