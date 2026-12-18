# Database Design

**Project:** INF 202 Final Group Project
**Dataset:** IMDb Movies Dataset (Source: Kaggle)
**Status:** Initial design ideas (Progress Report 1). The ER diagram and final relational schema will be completed in Progress Report 2.

---

## 1. Starting Point: The Raw Data

The original IMDb Movies Dataset is a single flat table with 22 columns (see Progress Report 1, Section 5). It will be imported unchanged into SQLite as:

```
raw_data(imdb_title_id, title, original_title, year, date_published, genre, duration,
         country, language, director, writer, production_company, actors, description,
         avg_vote, votes, budget, usa_gross_income, worlwide_gross_income, metascore,
         reviews_from_users, reviews_from_critics)
```

The `raw_data` table is kept permanently so that the transformation into the final structure can be demonstrated, as the project requires.

## 2. Candidate Entities

| Entity | Type | Notes |
|---|---|---|
| Movie | Strong entity | Central entity, one row per `imdb_title_id` |
| Person | Strong entity | Directors, writers and actors |
| Role | Supporting lookup entity | Director, Writer, Actor (derived from the original column structure) |
| Genre | Lookup entity | Extracted from `genre` |
| Country | Lookup entity | Extracted from `country` |
| Language | Lookup entity | Extracted from `language` |
| Production Company | Strong entity | Extracted from `production_company` |

## 3. Candidate Relationships

| Relationship | Cardinality | Implementation idea |
|---|---|---|
| Movie – Genre | M:N | Associative table `movie_genre` |
| Movie – Country | M:N | Associative table `movie_country` |
| Movie – Language | M:N | Associative table `movie_language` |
| Production Company – Movie | 1:N | Foreign key `company_id` in `movie` |
| Movie – Person – Role | Ternary | Associative table `movie_person_role` |

## 4. Draft Table List (To Be Finalized)

| Table | Draft attributes | Key ideas |
|---|---|---|
| `movie` | movie_id, imdb_title_id, title, original_title, release_year, date_published, duration_min, description, avg_vote, votes, metascore, reviews_from_users, reviews_from_critics, budget_amount, budget_currency, usa_gross_income, worldwide_gross_income, company_id | Surrogate or natural PK (to be decided); `imdb_title_id` UNIQUE; FK to `production_company` |
| `person` | person_id, full_name | Surrogate PK |
| `role` | role_id, role_name | Surrogate PK; `role_name` UNIQUE |
| `genre` | genre_id, genre_name | Surrogate PK; `genre_name` UNIQUE |
| `country` | country_id, country_name | Surrogate PK; `country_name` UNIQUE |
| `language` | language_id, language_name | Surrogate PK; `language_name` UNIQUE |
| `production_company` | company_id, company_name | Surrogate PK; `company_name` UNIQUE |
| `movie_genre` | movie_id, genre_id | Composite PK; two FKs |
| `movie_country` | movie_id, country_id | Composite PK; two FKs |
| `movie_language` | movie_id, language_id | Composite PK; two FKs |
| `movie_person_role` | movie_id, person_id, role_id, credit_order | Composite PK (movie_id, person_id, role_id); three FKs |

## 5. Open Design Decisions (for Progress Report 2)

1. **Primary key of `movie`:** use the natural key `imdb_title_id` directly, or an integer surrogate key with `imdb_title_id` as an alternate key.
2. **Contributors:** one ternary table (`movie_person_role`), or three binary tables (`movie_director`, `movie_writer`, `movie_actor`).
3. **Monetary values:** keep currency per value, or store only USD amounts and treat other currencies as not comparable.
4. **Person identity:** how to handle two different people who share the same name (a limitation of the source data).

## 6. Deliverables Planned for Progress Report 2

- Complete ER diagram created in **Miro** (stored under `diagrams/`)
- Relational schema with data types and constraints
- Explanation of superkeys, candidate keys, primary keys, alternate keys, foreign keys, natural keys, surrogate keys and composite keys for each table
- Justification of the design decisions listed above
