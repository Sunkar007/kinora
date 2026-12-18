# Project Plan

**Project:** INF 202 Final Group Project
**Dataset:** IMDb Movies Dataset (Source: Kaggle)

---

## 1. Milestones

| # | Milestone | Deliverable | Target date | Status |
|---|---|---|---|---|
| M1 | Dataset selection and database concepts | Progress Report 1 | 6 December 2026 | **Submitted** |
| M2 | ER modeling, relational schema, normalization, implementation | Progress Report 2 | Set by the instructor | Planned |
| M3 | SQL analysis, final report, presentation | Final Submission | Set by the instructor | Planned |
| M4 *(optional)* | Database-connected web application | Bonus | With the final submission | Optional |

## 2. Work Breakdown

### Phase 1 – Dataset Selection and Database Concepts (Progress Report 1)
- [x] Select the dataset and confirm it meets the requirements (10,000+ rows, 10+ columns)
- [x] Describe the problem domain
- [x] Initial analysis of the columns
- [x] Initial entities, attributes and relationships
- [x] Preliminary research questions (3–5)
- [x] Project structure and documentation set-up

### Phase 2 – Design and Implementation (Progress Report 2)
- [ ] Download the dataset into `dataset/` and import it as `raw_data`
- [ ] Profile the data (row counts, NULLs, distinct values)
- [ ] ER diagram in Miro, exported to `diagrams/`
- [ ] Relational schema, including all key types
- [ ] Functional dependencies, attribute closure, 1NF → 2NF → 3NF → BCNF
- [ ] Data transformation scripts
- [ ] SQLite implementation (`CREATE TABLE`, populate tables, test PK and FK constraints)
- [ ] Initial SQL queries

### Phase 3 – Analysis and Final Submission
- [ ] Final SQL queries for all research questions
- [ ] Relational algebra expressions
- [ ] Views, indexes, transactions (ACID)
- [ ] Query results, charts and interpretation
- [ ] Conclusions, limitations and future work
- [ ] Final report
- [ ] Presentation (10 minutes, all members take part)
- [ ] *(Optional)* bonus web application

## 3. Responsibilities

| Area | Lead | Reviewer |
|---|---|---|
| Dataset analysis and data cleaning | Murat Sungkar | Kultai Ali |
| ER diagram and relational schema | Kenzhebek Abzal | Murat Sungkar |
| Functional dependencies and normalization | Kenzhebek Abzal | Kultai Ali |
| SQL implementation and queries | Kultai Ali | Kenzhebek Abzal |
| Documentation and final report | Murat Sungkar | All members |
| Presentation | All members | All members |
| Bonus application *(optional)* | Murat Sungkar | Kultai Ali |

*Phase 2 and Phase 3 assignments are planned and may be adjusted by the team.*

## 4. Risks and Mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| Multi-valued text fields are hard to split | Delays transformation | Write and test splitting logic early; check against samples |
| Missing financial data | Weakens RQ3 | Restrict the analysis to comparable records and document it as a limitation |
| Duplicate person names | Inaccurate person-level results | Document it as a limitation; consider using the related names file from the same Kaggle collection |
| Presentation over 10 minutes | Penalty | Rehearse with a timer; agree speaking parts in advance |
| Uneven knowledge across the team | Weak Q&A defense | Rotate tasks and peer-review each section |
