# Dev sample (not real project data)

`sample_movies.csv` is a small hand-written file with 41 well-known films in the exact column format of the Kaggle file `IMDb movies.csv`. It exists only so the build scripts and the web app can be developed before the real dataset is downloaded.

- The ratings, vote counts and money figures are **approximate** and the descriptions are short paraphrases written for this sample. Do not use them in the report.
- `./database/build_db.sh --dev` builds `database/sqlite/kinora_dev.db` from it. The real database is `database/sqlite/imdb_movies.db`, built from `dataset/IMDb movies.csv`.
- It deliberately includes edge cases from the real file: a "TV Movie 2019" year, budgets in EUR, and unreleased films with no votes.
