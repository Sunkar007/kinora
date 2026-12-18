# Progress Report 2 (Outline)

**Course:** INF 202 – Database Management Systems 1
**Dataset:** IMDb Movies Dataset
**Source:** Kaggle
**Team:** Murat Sungkar, Kenzhebek Abzal, Kultai Ali
**Status:** Outline only. Sections will be completed in Phase 2.

---

## 1. Summary of Progress Since Report 1
- Changes to the research questions or design after data profiling

## 2. Data Import and Profiling
- Import of the IMDb Movies Dataset into SQLite as `raw_data`
- Profiling results: row counts, NULL counts, distinct values, data quality issues

## 3. ER Diagram
- Complete ER diagram created in **Miro** (`diagrams/`)
- Entities, attributes, primary keys (PK) and foreign keys (FK)
- Relationships and cardinalities (1:1, 1:N, M:N)
- Ternary relationship: Movie – Person – Role

## 4. Relational Schema
- Conversion of the ER diagram into relational tables
- Data types and constraints (`NOT NULL`, `UNIQUE`, `CHECK`)
- Explanation of important design decisions

## 5. Keys
For each table:
- Superkeys
- Candidate keys
- Primary keys
- Alternate keys
- Foreign keys
- Natural keys
- Surrogate keys
- Composite keys, where applicable

## 6. Associative Tables
- `movie_genre`, `movie_country`, `movie_language`, `movie_person_role`
- Justification for each

## 7. Functional Dependencies
- Initial structure and redundancy
- Trivial and non-trivial dependencies
- Full and partial dependencies
- Transitive dependencies
- Attribute closure

## 8. Normalization
- Insertion, update and deletion anomalies
- **1NF:** removing multi-valued and composite attributes
- **2NF:** removing partial dependencies
- **3NF:** removing transitive dependencies
- **BCNF:** where applicable
- Decomposition process and justification of the final structure

## 9. Data Transformation
- How `raw_data` is transformed into the final tables (cleaning, splitting, extracting distinct values)
- Any supporting data, clearly identified (for example, the `role` lookup values)

## 10. SQL Implementation
- `CREATE TABLE` scripts (`database/sql/`)
- Populating the tables from `raw_data`
- Demonstration that primary-key and foreign-key constraints work

## 11. SQLite Database
- Database file location (`database/sqlite/`)
- Table list and row counts

## 12. Initial SQL Queries
- Basic SELECT, filtering and sorting
- First aggregation and join queries

## 13. Next Steps Toward the Final Submission
