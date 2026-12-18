# Functional Dependencies and Normalization

**Project:** INF 202 Final Group Project
**Dataset:** IMDb Movies Dataset (Source: Kaggle)
**Status:** Initial observations (Progress Report 1). The full analysis will be completed in Progress Report 2.

---

## 1. Initial Structure and Redundancy (Preliminary)

The original dataset is one flat relation:

```
RAW(imdb_title_id, title, original_title, year, date_published, genre, duration, country,
    language, director, writer, production_company, actors, description, avg_vote, votes,
    budget, usa_gross_income, worlwide_gross_income, metascore,
    reviews_from_users, reviews_from_critics)
```

First observations:

- **Not in 1NF.** `genre`, `country`, `language`, `director`, `writer` and `actors` contain comma-separated lists (non-atomic values).
- **Composite values.** `budget` and the income columns combine a currency symbol and an amount.
- **Redundancy.** Names of people, companies, genres, countries and languages are repeated across many rows.

## 2. Anomalies Identified So Far (Preliminary)

| Anomaly | Example in this dataset |
|---|---|
| **Insertion** | A new genre or person cannot be recorded until a movie with that value exists. |
| **Update** | Correcting a director's name requires editing every movie row that mentions them. Missing one leaves the data inconsistent. |
| **Deletion** | Deleting the only movie by a production company also removes all information about that company. |

## 3. Initial Functional Dependency Observations

- `imdb_title_id → title, original_title, year, date_published, duration, description, avg_vote, votes, metascore, budget, usa_gross_income, worlwide_gross_income, reviews_from_users, reviews_from_critics, production_company`
- Lookup values (for example, `genre_name`) will each depend only on their own identifier once they are separated.

These dependencies will be verified against the data and formally documented in Progress Report 2.

## 4. Planned Content (Progress Report 2)

The following will be completed in the next phase, in line with the assessment criteria:

1. Full list of functional dependencies, classified as trivial or non-trivial, full or partial, and transitive
2. Attribute closure calculations where relevant
3. Step-by-step normalization:
   - **1NF:** remove multi-valued and composite attributes
   - **2NF:** remove partial dependencies
   - **3NF:** remove transitive dependencies
   - **BCNF:** verify that every determinant is a candidate key, where applicable
4. Decomposition decisions and their justification
5. How the final design supports data integrity
