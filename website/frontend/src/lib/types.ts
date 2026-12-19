// Shapes returned by the Spring Boot API (see website/backend, package app.kinora).

export interface MovieCard {
  id: number;
  title: string;
  year: number | null;
  rating: number | null;
  votes: number | null;
  runtime: number | null;
  genres: string[];
  posterUrl: string | null;
  backdropUrl: string | null;
}

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

export interface Named {
  id: number;
  name: string;
  slug: string | null;
}

export interface Credit {
  personId: number;
  name: string;
  order: number;
  photoUrl: string | null;
}

export interface MovieDetail {
  id: number;
  imdbTitleId: string;
  title: string;
  originalTitle: string | null;
  year: number | null;
  datePublished: string | null;
  runtime: number | null;
  description: string | null;
  rating: number | null;
  votes: number | null;
  metascore: number | null;
  reviewsFromUsers: number | null;
  reviewsFromCritics: number | null;
  budget: { amount: number; currency: string } | null;
  usaGross: number | null;
  worldwideGross: number | null;
  company: Named | null;
  genres: Named[];
  countries: Named[];
  languages: Named[];
  directors: Credit[];
  writers: Credit[];
  cast: Credit[];
  posterUrl: string | null;
  backdropUrl: string | null;
}

export interface PersonHit {
  id: number;
  name: string;
  knownForRole: string | null;
  knownForTitle: string | null;
  photoUrl: string | null;
}

export interface Director {
  id: number;
  name: string;
  photoUrl: string | null;
  films: number;
  averageRating: number;
  bestKnown: string | null;
}

export interface Home {
  hero: { movie: MovieCard; description: string | null }[];
  trending: MovieCard[];
  popular: MovieCard[];
  topRated: MovieCard[];
  latest: MovieCard[];
  topDirectors: Director[];
}

export interface PersonDetail {
  id: number;
  name: string;
  photoUrl: string | null;
  films: number;
  averageRating: number | null;
  firstYear: number | null;
  lastYear: number | null;
  roles: { role: string; count: number }[];
  knownFor: MovieCard[];
  credits: { role: string; movieId: number; title: string; year: number | null; rating: number | null; order: number }[];
}

export interface GenreSummary {
  id: number;
  name: string;
  slug: string;
  films: number;
  averageRating: number | null;
  posterUrls: string[];
}

export interface Facets {
  languages: string[];
  countries: string[];
  yearMin: number;
  yearMax: number;
  runtimeMax: number;
  datasetAsOf: string | null;
  movieCount: number;
  /** Set when the database was built from the dev sample instead of the full Kaggle file. */
  datasetLabel: string | null;
}

export interface Suggestions {
  movies: MovieCard[];
  people: PersonHit[];
}

export interface SearchResults {
  movies: Page<MovieCard>;
  people: Page<PersonHit>;
}

export interface Me {
  id: number;
  email: string;
  displayName: string;
  /** May add films and remove the ones added on Kinora. */
  admin: boolean;
}

export interface SavedMovie {
  movie: MovieCard;
  addedAt: string;
}

export type ListKind = 'favorites' | 'watchlist';

/** Everything the signed-in viewer saved or rated, keyed by movie id, for card quick actions. */
export interface Library {
  favorites: number[];
  watchlist: number[];
  ratings: Record<string, number>;
}

export interface RatedMovie {
  movie: MovieCard;
  score: number;
  ratedAt: string;
}

export interface ProfileStats {
  totals: {
    memberSince: string;
    favorites: number;
    watchlist: number;
    ratings: number;
    averageScore: number | null;
    minutesRated: number;
  };
  /** Count of ratings for each score, index 0 = score 1. */
  histogram: number[];
  genres: { name: string; slug: string; films: number; yourAverage: number | null }[];
  directors: { id: number; name: string; photoUrl: string | null; films: number; yourAverage: number | null }[];
}

export interface ForYou {
  /** How many liked films the suggestions are based on; 0 means there is nothing to go on yet. */
  basedOn: number;
  items: { movie: MovieCard; because: string | null }[];
}

/** The "Add a film" form as the API takes it. */
export interface NewFilm {
  title: string;
  year: number | null;
  releaseDate: string | null;
  runtime: number | null;
  description: string;
  company: string;
  genres: string[];
  countries: string[];
  languages: string[];
  directors: string[];
  writers: string[];
  cast: string[];
}

export interface SavedFilm {
  id: number;
  title: string;
  /** Rows written to each table by the save. */
  written: { table: string; rows: number }[];
}

export interface AddedFilm {
  id: number;
  title: string;
  year: number | null;
}

export interface FilmOptions {
  genres: string[];
  countries: string[];
  languages: string[];
}
