# IMDb Movies Dataset – Relational Database Project

**Course:** INF 202 – Database Management Systems 1
**Assignment:** Final Group Project – Real-World Database Design, Implementation, and SQL-Based Research Analysis
**Dataset:** IMDb Movies Dataset
**Source:** Kaggle
**Tools:** SQLite, DB Browser for SQLite, Miro (ER diagram)

---

## Project Overview

This project turns the **IMDb Movies Dataset from Kaggle**, a flat file of about 85,000 movies with 22 attributes, into a normalized relational database in SQLite. We then use SQL to answer research questions about what drives a movie's success and audience reception.

The original data is kept in a `raw_data` table, and from it we build a set of related tables: movies, people, roles, genres, countries, languages and production companies, linked through associative tables. The project covers ER modeling, relational schema and key design, functional dependencies and normalization (1NF to BCNF), SQL analysis, relational algebra, views, indexes and transactions. An optional database-connected web application is planned as a bonus.

## Run It

The Kaggle CSV and the built database are not in this repository because of their size. To recreate them:

1. Download the dataset from Kaggle (link in [References.md](documentation/References.md)) and put `IMDb movies.csv` in `dataset/`.
2. Run `./database/build_db.sh`. It builds `database/sqlite/imdb_movies.db` in a few seconds.
3. Follow [website/README.md](website/README.md) to build and start the Kinora website.

To try it without the dataset, run `./database/build_db.sh --dev`, which uses a small sample of 41 films.

## Folder Structure

```
IMDb Movies Dataset/
│
├── README.md                     Project overview (this file)
│
├── documentation/
│   ├── Progress_Report_1.md      Phase 1 report (complete)
│   ├── Progress_Report_2.md      Phase 2 report (outline)
│   ├── Final_Report.md           Final report (outline)
│   ├── Research_Questions.md     Preliminary research questions
│   ├── Database_Design.md        Initial database design ideas
│   ├── Normalization.md          Initial FD and normalization notes
│   ├── Project_Plan.md           Milestones, tasks, risks
│   └── References.md             Sources and references
│
├── database/
│   ├── raw_data/                 Notes and scripts for the raw_data import
│   ├── schema/                   Relational schema files
│   ├── build_db.sh               Builds the SQLite database from the CSV with the scripts in sql/
│   ├── sql/                      SQL scripts (DDL, transformation, indexes, views, search, app tables)
│   └── sqlite/                   SQLite database file (.db)
│
├── diagrams/                     ER diagram (Miro export)
├── dataset/                      Original Kaggle CSV file(s)
├── website/                      Bonus web application "Kinora" (Spring Boot + React), see website/README.md
├── branding/                     Kinora brand identity: logos (SVG/PNG), app icon, favicon, brand book
└── presentation/                 Final presentation materials
```

## Current Progress

| Item | Status |
|---|---|
| Dataset selected (IMDb Movies Dataset, Kaggle) | Done |
| Problem domain and objectives | Done |
| Initial dataset analysis | Done |
| Initial entities, attributes and relationships | Done |
| Preliminary research questions | Done |
| Project structure and documentation | Done |
| ER diagram, schema, normalization | Next phase |
| SQL implementation and analysis | Not started |
| Database build scripts (raw_data import, normalization, indexes, views) | Built from the full Kaggle CSV: 85,855 movies, 472,904 people, 1,379,928 credits, in about 8 seconds |
| Website (bonus) | Running on the full database, with posters, photos and English titles from TMDb |

## Planned Milestones

1. **Progress Report 1:** dataset selection and database concepts (6 December 2026, submitted)
2. **Progress Report 2:** ER diagram, relational schema, keys, functional dependencies, normalization (1NF–BCNF), data transformation, SQLite implementation, initial queries
3. **Final Submission:** final normalized database, complete SQL scripts, research analysis, relational algebra, views, indexes, transactions, conclusions, limitations, future work, presentation
4. **Bonus (optional):** database-connected web application

## Final Deliverables (per the project requirements)

1. SQLite database file (original data and final relational tables)
2. ER diagram
3. SQL script (table creation, data preparation, queries)
4. Project report (documentation)
5. Presentation
