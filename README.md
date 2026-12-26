# Beyond You Died

Interactive Data Storytelling project. Five chapters, a short original dinosaur-knight trial, 61 games and 3,307 observed Steam achievement records. The short editorial story is at index.html; the complete analytical appendix, filters and CSV download links are at research.html. The article is a static site; open `index.html` via a local server (`python -m http.server 8000`).

## Reproduce the analysis

- `games.csv`: one row per Steam app, named early and final markers, low/high bounds, HLTB main-story duration and self-report counts, English store reviews, timestamps and per-game source URLs.
- `achievements.csv`: 3,307 achievement observations from Steam public global achievement pages (26 Dec 2026). Values are rounded to Steam's displayed precision (one decimal). Each record is keyed by app ID + achievement ID.
- `marker-coding.csv`: manually mapped achievement names, marker types, ending prerequisites, notes, HLTB record IDs. Missing markers are intentional. Games are a purposive sample, not a random Steam sample.
- `research.ipynb`: executed, self-contained analysis notebook (run beside CSVs), with five charts, validation and methodological interpretation.
- `analysis.json`: group medians, sample sizes, Spearman rank-correlation checks for the lower and upper final-marker endpoints.
- `reproduce.py`: Python 3 standard-library validation and regeneration of `analysis.json` and `data.js` from the captured CSVs. Run `python reproduce.py` from this directory. No API key required.
- `capture_steam.py`: repeatable snapshot collector for public Steam achievements and the English review summary. It writes new snapshots under `fresh-snapshot/`, never overwrites the research snapshot. Achievement schemas are taken from the public Steam Community page's embedded data; if Steam changes its HTML, collection fails explicitly.
- HLTB duration source: [Kaggle HowLongToBeat dataset](https://www.kaggle.com/datasets/b4n4n4p0wer/how-long-to-beat-video-game-playtime-dataset), matched by HLTB record ID, normalized main-story mean hours and number polled, crawl 27 March 2026. No whole third-party dataset redistributed.
- Steam store review values are English-language all-time visible aggregate summaries, not sales. No individual reviewer data or reviews were collected.

## Interpretation

For observed single achievements, we report the Steam rate (not a direct measure of individual behavior). If a game has multiple ending achievements, their union is bounded by the maximum individual achievement percentage and the minimum of the summed percentages, 100%, and a justified shared mandatory achievement if available. These are approximate logical bounds from rounded percentages under standard progression and consistent tracking, not confidence intervals. Final boss and other proxies are explicitly identified and omitted in the strict sensitivity analysis. A missing achievement does not mean a person permanently quit. See the article's methodology and per-game coding notes.

The 3,307 raw achievement rows are snapshots, not longitudinal user data. The 61 durations are historical self-reported averages across platforms; all review counts and achievement rates are observed on 26 Dec 2026.

## Visitor attempts

The optional visitor-statistics client is deliberately disabled until a public write endpoint is deployed. See `visitor-worker.js` and `visitor-schema.sql` for a small optional Cloudflare Workers + D1 implementation; set `window.VISITOR_API` before `app.js` to the assigned endpoint URL after verifying its CORS, privacy and access policy. GitHub Pages itself cannot write to a shared database. No attempt is transmitted without an explicit opt-in, and Steam and website attempts are always separate. The worker records only a random attempt identifier and bosses defeated (0–3); repeat attempts may be shared. It is not a representative survey and the public endpoint cannot guarantee genuine or unique humans; deployment operators should review abuse protections, retention and host request logs.

## Team

Emir Balpaev (@omniscince), Tilekich, @atau4k, MiraiMi, fifth teammate to be confirmed. Confirm full names and roster before submission.
