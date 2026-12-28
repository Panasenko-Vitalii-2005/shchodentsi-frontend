import type { MessageNoStoriesProps } from './MessageNoStories';

type MessageContent = Pick<MessageNoStoriesProps, 'text' | 'buttonText' | 'href'>;

export const MESSAGE_NO_STORIES = {
  saved: {
    text: 'У вас ще немає збережених статей, мерщій збережіть вашу першу статтю!',
    buttonText: 'До статей',
    href: '/articles',
  },
  mine: {
    text: 'Ви ще нічого не публікували, поділіться своєю першою статтею!',
    buttonText: 'Опублікувати статтю',
    href: '/new-article',
  },
  author: {
    text: 'Цей користувач ще не публікував статей',
    buttonText: 'Назад до статей',
    href: '/articles',
  },
} as const satisfies Record<'saved' | 'mine' | 'author', MessageContent>;
