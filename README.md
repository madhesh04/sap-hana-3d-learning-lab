# SAP HANA 3D Learning Lab

An interactive 3D course in three class days. Day 1 covers SAP HANA, from "What is a database?" to tuning ABAP programs. Day 2 covers ABAP Cloud and clean core, topic by topic as in the course planner. Day 3 covers CDS views and SAP HANA calculation views, also topic by topic. It has 39 topics, 66 labs, an ABAP cheat sheet, a glossary, quick revision and one assessment for each day (36, 22 and 28 questions). The first page is an index with a link to everything.

Everything is in one file, `index.html`. Double-click it to open it. It needs no server, build step or internet connection.

## Deploy

Serve the repository root as a static site.

| Host | Settings |
|---|---|
| Vercel | Import the repository. Framework preset: Other. No build command. |
| Netlify | Leave the build command empty. Publish directory: `.` |
| GitHub Pages | Settings, Pages, deploy from branch `main`, folder `/ (root)`. A private repository needs a paid GitHub plan. |

## Change the content

`index.html` is generated, so edit the files in `source/src` and bundle again:

```bash
cd source
npm ci
npm run bundle
```

| File in `source/src` | Contains |
|---|---|
| `30-content-a.js`, `31-content-b.js` | Day 1: texts, knowledge checks and assessment questions |
| `32-content-day2.js` | Day 2: the same, plus the names of the days |
| `34-content-day3.js` | Day 3: texts, knowledge checks and assessment questions |
| `33-cheatsheet.js` | ABAP cheat sheet: one entry for each section |
| `40-labs-a.js`, `41-labs-b.js` | Day 1: the 3D labs |
| `42-labs-day2.js` | Day 2: the 3D labs |
| `43-labs-day3.js` | Day 3: the 3D labs |
| `20-engine.js` | 3D engine and the 2D fallback |
| `50-app.js` | Index page, cheat sheet page, navigation, search, quizzes, presentation mode |
| `00-style.css` | Styling |

The bundle step stops with an error if a topic or question is incomplete.

To run the browser test (Python with Playwright and Chromium): `cd source && npm test`

## Good to know

- Labs are conceptual teaching models. Figures are sample or calculated values, not benchmarks.
- Learning progress is stored only in the visitor's browser.
- Assessment answers are hidden until submission but can be found in the page source. Use the assessment for practice, not for graded exams.
- Try the ABAP examples in your own system before you rely on them. They were not activated on an SAP system.

Third-party licences are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
