# نادي المالكي: الموقع ولوحة الإدارة

Website and management dashboard, built as a working demo for the pitch.

**Live demo:** https://aali205.github.io/malki-gym/ · dashboard: https://aali205.github.io/malki-gym/dashboard.html

The live demo is a concept made for the pitch, not the gym's official site: every page says so, and search engines are asked not to list it. It is rebuilt from `main` on every push (`.github/workflows/pages.yml`, with `DEMO=1`). Members, trainers, timetable and numbers in it are sample data.

## Run it

    npm install
    npm run dev

- Website: http://localhost:5199
- Dashboard: http://localhost:5199/dashboard.html
- `?nointro` skips the intro

`npm run build` writes the finished files to `dist/`. Open them through a server (`npm run preview`), not by double-clicking: browsers block module scripts on `file://`.

## Where things are

| Change | File |
| --- | --- |
| Phone, WhatsApp number, hours, prices, capacity | `src/shared/config.js` |
| Classes, trainers, timetable | `src/shared/data.js` |
| Colours and type | `src/shared/tokens.css` |
| Sample members, visits, payments | `src/dash/data.js` |
| Intro | `src/site/intro.js` |
| 3D scene and the scroll descent | `src/site/world.js` |
| Google search setup | `seo.js` (reads `src/shared/config.js`) |

## Google search

`npm run build` adds what Google reads to the home page: the gym's name, area, opening hours and social pages (schema.org `ExerciseGym`), plus share tags for WhatsApp and Facebook links. It also writes `robots.txt`, which keeps the dashboard out of Google (the dashboard also has `noindex`).

Once the site has a domain:

1. Set `url` in `src/shared/config.js`, e.g. `'https://malkigym.com'`. The build then adds `sitemap.xml`, the canonical link and the share picture.
2. Set `phone` to the one number the owner confirms. Use that same number on Instagram and Facebook too.
3. Add the site in Google Search Console (search.google.com/search-console), verify it, and submit `sitemap.xml`.
4. Check the gym's details with Google's Rich Results Test (search.google.com/test/rich-results).
5. Put the site's link in the Instagram bio and on the Facebook page.

Google Business Profile (the Maps listing) is reported closed to businesses in Syria as of December 2026. Check again before launch.

## What is real and what is sample

- Bookings made on the website reach the dashboard live, inside the same browser (localStorage). There is no server yet, so nothing syncs between devices and the dashboard has no login.
- Dashboard changes (renewals, freezes, new members, attendance) last until the page is reloaded.
- Member names, trainers, timetable, visits, payments and dashboard prices are sample data.
- Messages open in WhatsApp with the text ready; a person presses send.

## Confirm with the owner

Phone number (two are published), prices, capacity (49 is a placeholder), timetable and trainers, the original logo file, the domain name.
