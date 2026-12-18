# Final Report (Outline)

**Course:** INF 202 – Database Management Systems 1
**Project:** Real-World Database Design, Implementation, and SQL-Based Research Analysis
**Dataset:** IMDb Movies Dataset
**Source:** Kaggle
**Team:** Murat Sungkar, Kenzhebek Abzal, Kultai Ali
**Status:** Outline only. Sections will be completed in the final stage.

---

## 1. Introduction and Dataset
- Project overview
- IMDb Movies Dataset (Kaggle): description and why it was chosen
- Problem domain

## 2. Research Questions
- Final list of 3–5 research questions

## 3. Final Normalized Database
- Final ER diagram (Miro) and relational schema
- All key types per table
- Functional dependencies, attribute closure, normalization (1NF → BCNF) summary
- Transformation from `raw_data` to the final tables
- How the design supports data integrity

## 4. Complete SQL Scripts
- Table creation, data preparation and all queries (`database/sql/`)
- For each major query: what it does and why it is relevant

## 5. SQL Concept Demonstrations
- SELECT, WHERE, ORDER BY, DISTINCT and filtering conditions
- Aggregate functions: COUNT, SUM, AVG, MIN, MAX
- GROUP BY and HAVING
- INNER JOIN, LEFT JOIN and other relevant joins
- Nested and correlated subqueries
- EXISTS and NOT EXISTS
- IN, ANY and ALL (where supported by SQLite)
- UNION, INTERSECT and EXCEPT

## 6. Relational Algebra
- Selection (σ), projection (π), union (∪), intersection (∩), difference (−), Cartesian product (×), join (⋈), division (÷) where applicable
- Expressions for the relevant queries

## 7. Views and Indexes
- Views created and their purpose
- Indexes created and their effect on query performance

## 8. Transactions and ACID
- Transaction examples (`BEGIN`, `COMMIT`, `ROLLBACK`)
- Explanation of atomicity, consistency, isolation and durability

## 9. Research Analysis
For each research question:
- SQL query
- Relational algebra expression
- Query results (screenshots or tables)
- Charts or other visualizations
- Interpretation and conclusions

## 10. Conclusions
## 11. Limitations
## 12. Future Work

## 13. Bonus Application (Optional)
- Frontend, backend and database connection
- At least two database operations (for example, search and insert)
- Demonstration that changes made through the application are reflected in the database

## 14. Presentation
- 10-minute presentation plus 5 minutes of Q&A; all members take part
- Materials stored in `presentation/`

## 15. References
