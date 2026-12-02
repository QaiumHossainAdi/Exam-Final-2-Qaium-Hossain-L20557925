# Doctoral Exam — Final 2 (Qaium Hossain)

**Main deliverable:** [`Qaium_Hossain_Doctoral_Exam_Final_2.docx`](./Qaium_Hossain_Doctoral_Exam_Final_2.docx)

## What's in the document

- **Part A — LLM literature-review challenge exercise**
  1. The challenge-task prompt issued to the LLM.
  2. The LLM's unedited v1 draft (600–800 word literature review, 10 references).
  3. A reference-verification table checking all 10 citations against primary
     sources (publisher pages, conference listings, arXiv records) — 4/10
     fully correct, 6/10 contained a venue/year/author metadata error, 0/10
     fabricated.
  4. The revised v2 document, edited with Microsoft Word **Track Changes**
     under the editor name "Qaium Hossain (Editor)" — every citation fix and
     two prose edits are preserved as visible insertions/deletions.
- **Part B — Writing skill derived from the edit**
  5. The `verified-literature-review` skill (also included standalone at
     [`skills/verified-literature-review/SKILL.md`](./skills/verified-literature-review/SKILL.md)).
  6. Discussion of why the skill works and its limitations.
- **Part C** — complete-sentence answers to the three lecture questions.
- **Part D** — the 20-question key-at-end quiz, reproduced with answers.

## Repo structure

```
Qaium_Hossain_Doctoral_Exam_Final_2.docx   # graded deliverable
skills/verified-literature-review/SKILL.md # the writing skill, as a standalone file
```

---

## AI inventory project (shelf space + budget + random demand)

- **Report (2 pages + screenshot appendix):** [`Qaium_Hossain_Final2_AI_Inventory_Project.docx`](./Qaium_Hossain_Final2_AI_Inventory_Project.docx)
- **Recording (1 min 31 s):** [`Project_Recording_Inventory_Extension.mp4`](./Project_Recording_Inventory_Extension.mp4)
- **Code & outputs:** [`inventory_extension/`](./inventory_extension) — `model.py` (Lagrangian + SLSQP + Monte Carlo),
  `charts.py`, `output.txt`, screenshots, `walkthrough.html` (source of the recording), `build_docx.js`.

Re-run: `pip install numpy scipy matplotlib && cd inventory_extension && python3 model.py && python3 charts.py`
