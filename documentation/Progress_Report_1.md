# Progress Report 1

**Course:** INF 202 – Database Management Systems 1
**Project:** Final Group Project – Real-World Database Design, Implementation, and SQL-Based Research Analysis
**Dataset:** IMDb Movies Dataset
**Source:** Kaggle
**Team:** Murat Sungkar, Kenzhebek Abzal, Kultai Ali
**Submission date:** 6 December 2026
**Phase covered:** Dataset Selection and Database Concepts

---

## Table of Contents

1. [Project Introduction](#1-project-introduction)
2. [Dataset Selection](#2-dataset-selection)
3. [Problem Statement and Domain](#3-problem-statement-and-domain)
4. [Project Objectives](#4-project-objectives)
5. [Initial Analysis of the Dataset](#5-initial-analysis-of-the-dataset)
6. [Initial Identification of Entities](#6-initial-identification-of-entities)
7. [Initial Identification of Attributes](#7-initial-identification-of-attributes)
8. [Initial Relationships](#8-initial-relationships)
9. [Preliminary Research Questions](#9-preliminary-research-questions)
10. [Initial Database Design Ideas](#10-initial-database-design-ideas)
11. [Project Schedule](#11-project-schedule)
12. [Team Workflow](#12-team-workflow)
13. [Expected Outcomes](#13-expected-outcomes)
14. [Team Contributions](#14-team-contributions)
15. [Next Steps](#15-next-steps)

---

## 1. Project Introduction

The aim of this project is to take a real-world dataset and turn it into a well-designed, normalized relational database in **SQLite**, and then use SQL to answer meaningful research questions. In line with the project requirements, the work is not simply importing a CSV file into SQLite. The original data will be analyzed, decomposed into related tables, documented through an ER diagram and a relational schema, normalized up to 3NF/BCNF, and finally queried to produce findings.

Our team selected the **IMDb Movies Dataset from Kaggle**. The film industry is a domain that everyone on the team understands, and the dataset contains rich, interconnected information about movies, the people who make them, and how audiences receive them. This makes it a strong basis for relational modeling and SQL analysis.

The main tools for the project are **SQLite** and **DB Browser for SQLite**, as specified in the project brief. Python may be used as a supporting tool for data preparation, and the optional bonus application will be considered in the final stage.

This first progress report covers the opening phase of the project: dataset selection, the problem domain, an initial analysis of the data, the first identification of entities, attributes and relationships, and our preliminary research questions.

---

## 2. Dataset Selection

### 2.1 Dataset Identification

| Item | Details |
|---|---|
| **Dataset** | IMDb Movies Dataset |
| **Source** | Kaggle |
| **Original data provider** | IMDb (Internet Movie Database), collected and published on Kaggle |
| **Main file** | `IMDb movies.csv` (from the Kaggle "IMDb movies extensive dataset" collection) |
| **Approximate size** | About 85,000 movie records, 22 columns |
| **Format** | CSV (comma-separated values) |

> **Note:** The Kaggle collection also contains related files (for example, data on names and ratings). The project is based on one clearly defined data source, the IMDb Movies Dataset. Our core design uses the main movies file. Related files from the same collection may be used later only if they are needed, and any such use will be clearly documented.

### 2.2 Compliance with Dataset Requirements

| Requirement (Final Project document) | IMDb Movies Dataset | Status |
|---|---|---|
| Real dataset from Kaggle or another approved source | Published on Kaggle, originating from IMDb | Met |
| At least 10,000 rows | About 85,000 rows | Met |
| At least 10 columns or attributes | 22 columns | Met |
| Suitable for analysis and meaningful research questions | Ratings, votes, budgets, revenues, years, genres, countries and people | Met |
| One clearly defined real-world dataset | Single IMDb-derived movie dataset | Met |

### 2.3 Why This Dataset Was Chosen

1. **Well suited to normalization.** Several columns, such as `genre`, `country`, `language`, `director`, `writer` and `actors`, hold several comma-separated values in one cell. This violates First Normal Form and gives us a realistic, non-trivial normalization task instead of an artificial one.
2. **Natural many-to-many relationships.** A movie has many genres and many actors, and an actor appears in many movies. These relationships require associative tables, which the project explicitly asks for.
3. **Enough entities for at least five meaningful tables.** Movies, people, genres, countries, languages and production companies are distinct real-world entities that can be separated naturally.
4. **Both numeric and categorical data.** Ratings, vote counts, durations, budgets and box-office revenues support aggregation (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `GROUP BY`, `HAVING`), while categorical attributes support joins, subqueries and set operations.
5. **A time dimension.** Release years and dates make it possible to analyze how measures have changed over time.
6. **Familiar and engaging domain.** All team members understand the domain, which makes it easier to judge whether results make sense and to present them clearly.
7. **Good fit for the bonus application.** A movie search and browse application is an intuitive way to demonstrate database operations such as searching, filtering and inserting.

---

## 3. Problem Statement and Domain

### 3.1 Real-World Domain

The dataset represents the **film industry**: the production, release and audience reception of feature films worldwide. Every movie is made by people in different roles (directors, writers and actors), is produced by a production company, is released in one or more countries and languages, belongs to one or more genres, and receives ratings from users and critics as well as box-office revenue.

### 3.2 Problem Statement

In its original form, the IMDb Movies Dataset is a single flat table. This structure has several practical problems:

- **Redundancy.** The same director, actor or production company name is repeated in thousands of rows.
- **Multi-valued cells.** Lists such as `"Drama, Romance"` or several actor names are stored in one text field. This makes accurate filtering, counting and joining difficult and error-prone.
- **Update anomalies.** Correcting the spelling of a person's name would require changing many rows, and missing one would leave the data inconsistent.
- **Insertion and deletion anomalies.** A new genre or person cannot be recorded without a movie, and deleting a movie can remove the only record of a person or company.
- **Mixed-format values.** Monetary columns combine a currency symbol and an amount in one text field, which prevents direct numeric analysis.

The problem this project addresses is: **How can the flat IMDb Movies Dataset be transformed into a normalized relational database that removes redundancy and anomalies, enforces data integrity, and supports reliable SQL analysis of what drives a movie's success and audience reception?**

---

## 4. Project Objectives

1. **Data acquisition.** Download the IMDb Movies Dataset from Kaggle and import it unchanged into SQLite as a `raw_data` table, as the project requires.
2. **Data analysis.** Study the structure, data types, missing values and multi-valued columns of the raw data.
3. **Conceptual modeling.** Identify entities, attributes, relationships and cardinalities, and create a complete ER diagram in Miro.
4. **Logical design.** Convert the ER diagram into a relational schema with primary keys, foreign keys and associative tables, and document all relevant key types.
5. **Normalization.** Identify functional dependencies and normalize the design through 1NF, 2NF, 3NF and BCNF where applicable, explaining each decomposition.
6. **Implementation.** Create at least five related tables in SQLite, populate them from `raw_data`, and show that the key constraints work.
7. **SQL analysis.** Answer 3–5 research questions with SQL, covering all SQL concepts required by the course, together with relational algebra expressions.
8. **Communication.** Present results using tables and charts, explain findings and limitations, and deliver a 10-minute presentation in which every team member takes part.
9. **Optional bonus.** Build a small database-connected application for searching and managing movie data.

---

## 5. Initial Analysis of the Dataset

### 5.1 Column Overview

The table below summarizes the 22 columns in the main dataset file, together with our first observations.

| # | Column | Description | Expected type | Initial observations |
|---|---|---|---|---|
| 1 | `imdb_title_id` | Unique IMDb identifier of the movie (e.g. `tt0000009`) | TEXT | Unique per row. Natural key candidate. |
| 2 | `title` | Movie title | TEXT | Not unique; remakes share titles. |
| 3 | `original_title` | Title in the original language | TEXT | Often the same as `title`. |
| 4 | `year` | Release year | INTEGER | May contain non-numeric values that need cleaning. |
| 5 | `date_published` | Publication or release date | TEXT (date) | Format to be standardized to ISO `YYYY-MM-DD`. |
| 6 | `genre` | Genres | TEXT | **Multi-valued**, comma-separated. |
| 7 | `duration` | Running time in minutes | INTEGER | Numeric. Check for outliers. |
| 8 | `country` | Production countries | TEXT | **Multi-valued**, comma-separated. |
| 9 | `language` | Spoken languages | TEXT | **Multi-valued**. Contains missing values. |
| 10 | `director` | Directors | TEXT | **Multi-valued** (co-directors). |
| 11 | `writer` | Writers | TEXT | **Multi-valued**. |
| 12 | `production_company` | Production company | TEXT | Mostly single-valued. Contains missing values. |
| 13 | `actors` | Main cast | TEXT | **Multi-valued**. Long lists of names. |
| 14 | `description` | Plot summary | TEXT | Free text. Contains missing values. |
| 15 | `avg_vote` | Average IMDb user rating (1–10) | REAL | Key measure for analysis. |
| 16 | `votes` | Number of user votes | INTEGER | Measure of popularity. |
| 17 | `budget` | Production budget | TEXT | **Currency symbol plus amount** (e.g. `$ 2250`). Many missing values. |
| 18 | `usa_gross_income` | Gross income in the USA | TEXT | Currency plus amount. Many missing values. |
| 19 | `worlwide_gross_income` | Worldwide gross income | TEXT | Currency plus amount. Note the original misspelling of the column name. |
| 20 | `metascore` | Metacritic critic score (0–100) | INTEGER | Available for a subset of movies only. |
| 21 | `reviews_from_users` | Number of user reviews | INTEGER | Contains missing values. |
| 22 | `reviews_from_critics` | Number of critic reviews | INTEGER | Contains missing values. |

### 5.2 Key Observations

1. **First Normal Form violations.** Six columns (`genre`, `country`, `language`, `director`, `writer`, `actors`) store lists. These must be split into separate rows and moved into separate tables.
2. **Repeating reference data.** Person names, genre names, countries, languages and production companies repeat across many rows. These are candidates for separate entity tables.
3. **Composite monetary values.** `budget`, `usa_gross_income` and `worlwide_gross_income` combine a currency and an amount. They should be split into a numeric amount and a currency code. Budgets are reported in several currencies, so financial comparisons will be limited to values in the same currency (mainly USD) unless otherwise documented.
4. **Missing data.** Financial columns, `metascore` and some text columns are often empty. Missing values will be stored as `NULL`. They will not be replaced with invented values.
5. **Name ambiguity.** People are identified only by name in the main file. Two different people with the same name would be treated as one person. This limitation will be documented and handled carefully.
6. **Data quality checks planned.** These include checking `imdb_title_id` for duplicates, trimming whitespace in list items, standardizing dates, validating rating ranges (1–10 for `avg_vote`, 0–100 for `metascore`) and identifying extreme durations.

### 5.3 Planned Exploratory Checks

Before the design is finalized, the team will run simple profiling queries on `raw_data`. These include total row count, number of distinct values per column, `NULL` counts per column, the range of years, the number of distinct genres, countries and languages after splitting, and the proportion of budgets reported in USD.

---

## 6. Initial Identification of Entities

Based on the analysis above, we identified the following candidate entities:

| Entity | Description | Derived from |
|---|---|---|
| **Movie** | A single film record, the central entity | `imdb_title_id`, `title`, `year`, ... |
| **Person** | An individual who works on movies (director, writer or actor) | `director`, `writer`, `actors` |
| **Genre** | A film category, such as Drama or Comedy | `genre` |
| **Country** | A country where the movie was produced | `country` |
| **Language** | A language spoken in the movie | `language` |
| **Production Company** | The company that produced the movie | `production_company` |
| **Role** *(supporting)* | The type of contribution a person makes: Director, Writer or Actor | Column headers `director`, `writer`, `actors` |

The **Role** entity is derived from the structure of the original data (the column a name appears in), not from invented information. It will allow the people–movie relationship to be modeled in a single, consistent way.

---

## 7. Initial Identification of Attributes

The following attributes are proposed for each entity. Final data types, keys and constraints will be defined in Progress Report 2.

**Movie**
- `movie_id` – identifier (based on the IMDb `imdb_title_id`, or a surrogate key; to be decided)
- `title`, `original_title`
- `release_year`, `date_published`
- `duration_min`
- `description`
- `avg_vote`, `votes`
- `metascore`
- `reviews_from_users`, `reviews_from_critics`
- `budget_amount`, `budget_currency`
- `usa_gross_income`, `worldwide_gross_income`
- `company_id` (reference to Production Company)

**Person**
- `person_id` (surrogate key)
- `full_name`

**Genre**
- `genre_id`, `genre_name`

**Country**
- `country_id`, `country_name`

**Language**
- `language_id`, `language_name`

**Production Company**
- `company_id`, `company_name`

**Role**
- `role_id`, `role_name` (Director, Writer, Actor)

**Associative entities (relationship attributes)**
- Movie–Genre: `movie_id`, `genre_id`
- Movie–Country: `movie_id`, `country_id`
- Movie–Language: `movie_id`, `language_id`
- Movie–Person–Role: `movie_id`, `person_id`, `role_id`, and possibly `credit_order` (the position of the name in the original list, for example to identify the lead actor)

---

## 8. Initial Relationships

| Relationship | Entities | Initial cardinality | Explanation |
|---|---|---|---|
| *belongs to* | Movie – Genre | M:N | A movie can have several genres, and a genre contains many movies. |
| *produced in* | Movie – Country | M:N | A movie can be a co-production of several countries. |
| *spoken in* | Movie – Language | M:N | A movie can use several languages. |
| *produced by* | Production Company – Movie | 1:N | In the dataset each movie lists one production company, and a company produces many movies. |
| *contributes to (in a role)* | Movie – Person – Role | Ternary (M:N:P) | A person can contribute to many movies in different roles, and one movie involves many people in different roles. A person can even hold several roles in the same movie (for example, director and writer). |

**Notes**
- The **ternary relationship** between Movie, Person and Role is relevant to this dataset, because the same person can appear as director, writer and actor across different movies, or even in the same movie. The project assessment criteria mention ternary relationships "where relevant", and this is a natural case.
- An alternative design uses three separate binary associative tables (`movie_director`, `movie_writer`, `movie_actor`). Both options will be compared, and the decision will be justified in Progress Report 2.
- Exact minimum and maximum participation (for example, whether every movie must have at least one genre) will be confirmed by profiling the data before the ER diagram is finalized.

---

## 9. Preliminary Research Questions

The questions below are designed to require meaningful SQL analysis (joins, aggregation, grouping, subqueries and set operations) rather than simple data retrieval. They are preliminary and may be refined after data profiling.

| # | Research question | Main tables involved | Expected SQL concepts |
|---|---|---|---|
| **RQ1** | Which genres receive the highest average IMDb ratings, and how has the number of movies per genre changed across decades? | Movie, Genre, Movie–Genre | JOIN, GROUP BY, HAVING, AVG, COUNT, decade calculation |
| **RQ2** | Which directors have consistently produced highly rated films (for example, at least 5 movies with an average rating above the overall average)? | Movie, Person, Role, Movie–Person–Role | Multi-table JOIN, GROUP BY / HAVING, subquery, ALL / ANY |
| **RQ3** | Is a higher production budget associated with higher worldwide gross income and higher audience ratings? | Movie | Filtering on currency, aggregation by budget ranges, CASE, correlated subquery |
| **RQ4** | How do countries compare in movie output and average rating, and which countries produce movies that perform above the global average? | Movie, Country, Movie–Country | JOIN, GROUP BY, subquery, EXISTS / NOT EXISTS |
| **RQ5** | Is there a relationship between movie duration and audience reception (rating and number of votes), and does it differ between genres? | Movie, Genre, Movie–Genre | CASE grouping, AVG, JOIN, set operations (UNION / INTERSECT / EXCEPT) |

Further detail is provided in [`Research_Questions.md`](Research_Questions.md).

---

## 10. Initial Database Design Ideas

### 10.1 Design Approach

1. **Keep the original data.** Import the CSV file unchanged into a `raw_data` table, as the project requires. All other tables will be populated from it.
2. **Separate each real-world entity** into its own table: movies, people, genres, countries, languages, production companies and roles.
3. **Resolve multi-valued columns** by splitting the comma-separated lists into rows of associative tables.
4. **Split composite values.** Monetary text such as `$ 2250` becomes a numeric amount and a currency code.
5. **Use keys consistently.** Lookup tables will use integer surrogate keys. The IMDb title ID is a natural key that will be kept as either the primary key or an alternate key of the movie table.
6. **Enforce integrity** with `PRIMARY KEY`, `FOREIGN KEY`, `NOT NULL`, `UNIQUE` and `CHECK` constraints (for example, a rating between 1 and 10). Foreign-key enforcement will be turned on in SQLite with `PRAGMA foreign_keys = ON`.

### 10.2 Candidate Tables (Initial, Not Final)

| Candidate table | Purpose |
|---|---|
| `raw_data` | Unchanged import of the original IMDb Movies Dataset |
| `movie` | Core movie facts and measures |
| `person` | Distinct directors, writers and actors |
| `role` | Contribution types (Director, Writer, Actor) |
| `genre` | Distinct genres |
| `country` | Distinct countries |
| `language` | Distinct languages |
| `production_company` | Distinct production companies |
| `movie_genre` | Associative table, Movie M:N Genre |
| `movie_country` | Associative table, Movie M:N Country |
| `movie_language` | Associative table, Movie M:N Language |
| `movie_person_role` | Associative table for the ternary Movie–Person–Role relationship |

This gives well over the required minimum of five meaningful, related tables. The final ER diagram (made in Miro), the relational schema, the key analysis and the normalization steps will be completed in **Progress Report 2**. A more detailed working draft is in [`Database_Design.md`](Database_Design.md) and [`Normalization.md`](Normalization.md).

### 10.3 Data Transformation Idea

```
IMDb movies.csv  ──►  raw_data (unchanged)
                          │
                          ├──► clean and split values (trim, dates, currency)
                          ├──► extract distinct values  ──► genre, country, language,
                          │                                  person, production_company, role
                          ├──► movie (one row per imdb_title_id)
                          └──► split lists into rows     ──► movie_genre, movie_country,
                                                             movie_language, movie_person_role
```

---

## 11. Project Schedule

| Phase | Main activities | Deliverable | Target |
|---|---|---|---|
| **Phase 1 – Dataset Selection and Database Concepts** | Select dataset, define the domain, analyze the data, identify entities, attributes and relationships, write research questions | **Progress Report 1** | 6 December 2026 (this report) |
| **Phase 2 – Design, Normalization and Implementation** | ER diagram in Miro, relational schema, key analysis, functional dependencies, 1NF–BCNF, data transformation, SQLite implementation, first SQL queries | **Progress Report 2** | Date set by the instructor |
| **Phase 3 – Analysis, Finalization and Presentation** | Complete SQL scripts, research analysis, relational algebra, views, indexes, transactions, findings, limitations, final report, presentation, optional bonus application | **Final Submission and Presentation** | Date set by the instructor |

A more detailed plan, including tasks and responsibilities, is in [`Project_Plan.md`](Project_Plan.md).

---

## 12. Team Workflow

The following working assumptions apply to the team:

- **Shared project folder.** All files are kept in one organized folder (`IMDb Movies Dataset/`) with separate areas for documentation, database files, diagrams, the dataset, the website and the presentation.
- **Task ownership.** Each major task has a lead member and a reviewer. Responsibilities rotate so that every member understands the design, normalization and SQL work, because all members must take part in and defend the presentation.
- **Regular meetings.** The team meets at least once a week, plus short check-ins before each deadline.
- **Version control.** Files are versioned with clear names, or with a shared repository, to avoid overwriting each other's work.
- **Peer review.** Every SQL script and documentation section is reviewed by at least one other member before submission.
- **Single source of truth.** The project requirements document is the reference for all decisions. Where something is unclear, the team asks the instructor.
- **Documentation standards.** All documentation is written in English, in Markdown, with consistent headings and tables.

---

## 13. Expected Outcomes

By the end of the project, the team expects to deliver:

1. **A SQLite database file** containing the original `raw_data` table and a normalized set of related tables (at least five), with primary keys, foreign keys and constraints.
2. **An ER diagram** created in Miro, showing entities, attributes, primary and foreign keys, relationships and cardinalities, including the ternary relationship.
3. **SQL scripts** for table creation, data transformation and all required queries.
4. **A project report** covering the dataset, research questions, database design, all key types, functional dependencies, attribute closure, normalization, relational algebra, SQL analysis, findings and limitations.
5. **Answers to 3–5 research questions** backed by SQL results, tables and charts.
6. **A 10-minute presentation** in which every team member takes part.
7. **Optionally, a database-connected web application** that supports at least two database operations, such as searching and inserting movies.

---

## 14. Team Contributions

The table below summarizes each team member's contribution to Phase 1 (Progress Report 1). All members took part in team meetings, discussed the choice of dataset, and reviewed the final version of this report.

| Team member | Main responsibilities in Phase 1 | Report sections |
|---|---|---|
| **Murat Sungkar** | Team coordination; dataset search and selection (IMDb Movies Dataset, Kaggle); checking the dataset against the project requirements; initial analysis of the 22 columns; setting up the project folder structure and README; project schedule | 1, 2, 5, 11 |
| **Kenzhebek Abzal** | Problem statement and domain description; project objectives; initial identification of entities, attributes and relationships (including the Movie–Person–Role ternary relationship); first notes on functional dependencies and anomalies | 3, 4, 6, 7, 8 |
| **Kultai Ali** | Preliminary research questions and their planned SQL concepts; initial database design ideas and data transformation plan; team workflow; expected outcomes; references | 9, 10, 12, 13 |

**Shared work (all members):** dataset discussion, review of the research questions, proofreading and final review of the report.

---

## 15. Next Steps

- Download the dataset from Kaggle into `dataset/` and import it into SQLite as `raw_data`.
- Run the profiling checks described in Section 5.3.
- Confirm cardinalities and choose between the ternary and binary designs for movie contributors.
- Build the ER diagram in Miro and start the relational schema and normalization work for Progress Report 2.
