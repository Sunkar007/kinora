/** The four curated lists. */
export const LISTS = [
  {
    slug: 'trending',
    label: 'Trending',
    short: 'Recent hits',
    title: 'Trending',
    description: 'Recent films that people are watching and rating the most.',
  },
  {
    slug: 'popular',
    label: 'Popular',
    short: 'Most rated',
    title: 'Popular',
    description: 'The films the most people have rated.',
  },
  {
    slug: 'top-rated',
    label: 'Top rated',
    short: 'Best of all time',
    title: 'Top rated',
    description: 'The highest-rated films, where a score from many viewers counts for more than a score from a few.',
  },
  {
    slug: 'upcoming',
    label: 'Upcoming',
    short: 'Coming soon',
    title: 'Upcoming',
    description: 'New films that haven’t been rated yet.',
  },
] as const;

export type ListSlug = (typeof LISTS)[number]['slug'];

export const findList = (slug: string | undefined) => LISTS.find((l) => l.slug === slug);
