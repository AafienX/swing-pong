# Roz

An everyday planner, diary, mood and money book. Plain HTML, CSS and JavaScript, no build step, works offline.
Live at https://aafienx.github.io/swing-pong/planner/

Everything you enter stays in your own browser (IndexedDB). Nothing is uploaded. Never commit a backup file here: it holds private entries.

- `app.js` Today, Month, Season, Mood, Letter and shared helpers
- `diary.js` the diary pages
- `money.js` Money, Week, quick capture, repeating tasks, Settings
- `savings.js` Savings: FDs, deposits and investments over time, calculators, and sending the plan to Budget
- `print.js` the landscape drawn for each day
- `store.js` storage, backups, automatic copies, updates

Before every deploy run `python3 release.py`. It stamps file versions so phones take the update as one piece. Keep the database name, the backup `app` key and the manifest `id` unchanged, or existing entries won't be found.
