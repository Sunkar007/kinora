# Research Questions

**Project:** INF 202 Final Group Project
**Dataset:** IMDb Movies Dataset (Source: Kaggle)
**Status:** Preliminary (Progress Report 1). Questions may be refined after data profiling.

---

## Purpose

The project requires 3–5 research questions that can be answered with the database and that need meaningful SQL analysis rather than simple data retrieval. The questions below are designed around the IMDb Movies Dataset and, taken together, cover the SQL concepts required by the course.

---

## RQ1 – Genre Ratings and Trends over Time

**Question:** Which genres receive the highest average IMDb ratings, and how has the number of movies per genre changed across decades?

- **Why it matters:** It shows which types of film audiences rate most highly and how industry output has shifted over time.
- **Data used:** `movie.avg_vote`, `movie.votes`, `movie.release_year`, `genre`, `movie_genre`
- **Planned SQL concepts:** INNER JOIN, GROUP BY, HAVING (minimum number of movies), AVG, COUNT, decade calculation, ORDER BY
- **Relational algebra:** projection, selection and join over Movie ⋈ Movie_Genre ⋈ Genre

## RQ2 – Consistently Successful Directors

**Question:** Which directors have consistently produced highly rated films, for example at least 5 movies whose average rating is above the overall average?

- **Why it matters:** It identifies creative talent associated with consistent quality.
- **Data used:** `person`, `role`, `movie_person_role`, `movie.avg_vote`
- **Planned SQL concepts:** multi-table JOIN, GROUP BY / HAVING, non-correlated subquery (overall average), `> ALL` / `> ANY` comparisons
- **Relational algebra:** selection on role, join, and possibly division (for example, directors who have worked in *all* of a chosen set of genres)

## RQ3 – Budget, Revenue and Ratings

**Question:** Is a higher production budget associated with higher worldwide gross income and higher audience ratings?

- **Why it matters:** It tests the common assumption that bigger budgets lead to commercial and critical success.
- **Data used:** `movie.budget_amount`, `movie.budget_currency`, `movie.worldwide_gross_income`, `movie.avg_vote`
- **Planned SQL concepts:** filtering on currency (USD only, for a fair comparison), CASE for budget ranges, AVG / MIN / MAX, correlated subquery (movies that earn more than the average for their budget range)
- **Limitation:** Many movies have no budget value, and budgets are reported in several currencies. Results will apply only to the subset with comparable data.

## RQ4 – Country Output and Performance

**Question:** How do countries compare in movie output and average rating, and which countries produce movies that perform above the global average?

- **Why it matters:** It shows the geographic distribution of film production and quality.
- **Data used:** `country`, `movie_country`, `movie.avg_vote`
- **Planned SQL concepts:** JOIN, GROUP BY / HAVING, subqueries, IN, EXISTS / NOT EXISTS (for example, countries with no movie rated below a threshold)

## RQ5 – Duration and Audience Reception

**Question:** Is there a relationship between movie duration and audience reception (rating and number of votes), and does it differ between genres?

- **Why it matters:** It examines whether longer films are better received, and whether this depends on the genre.
- **Data used:** `movie.duration_min`, `movie.avg_vote`, `movie.votes`, `genre`, `movie_genre`
- **Planned SQL concepts:** CASE duration bands, AVG, JOIN, set operations UNION / INTERSECT / EXCEPT (for example, genres that are highly rated for both short and long films)

---

## Coverage of Required SQL Concepts (Planned)

| SQL concept | RQ1 | RQ2 | RQ3 | RQ4 | RQ5 |
|---|:-:|:-:|:-:|:-:|:-:|
| SELECT / WHERE / ORDER BY / DISTINCT | ✓ | ✓ | ✓ | ✓ | ✓ |
| Aggregates (COUNT, SUM, AVG, MIN, MAX) | ✓ | ✓ | ✓ | ✓ | ✓ |
| GROUP BY / HAVING | ✓ | ✓ | ✓ | ✓ | ✓ |
| INNER / LEFT JOIN | ✓ | ✓ | | ✓ | ✓ |
| Nested / correlated subqueries | | ✓ | ✓ | ✓ | |
| EXISTS / NOT EXISTS | | | | ✓ | |
| IN / ANY / ALL | | ✓ | | ✓ | |
| UNION / INTERSECT / EXCEPT | | | | | ✓ |
| Relational algebra expression | ✓ | ✓ | ✓ | ✓ | ✓ |

The final SQL queries, relational algebra expressions, results and interpretations will be documented in the Final Report.
