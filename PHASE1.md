# LocaleChoice Phase 1

Built from Roamly-main (20).zip. No changes were pushed to GitHub or production. The booking URL templates and affiliate placeholders are unchanged.

## Apply to GitHub

1. Start a branch named phase-1 from the current production commit. Record the current deployment for rollback.
2. Compare the files listed below with the uploaded baseline if there have been newer commits. Extract the changes archive at the repository root, beside package.json. Preserve subdirectories. The full archive is an alternative standalone copy. Use only one.
3. Run the checks below from the repository root with Node 20 or newer. Commit all listed files together. Open a pull request and check its Vercel preview before merging.
4. Keep the existing build command npm run build. LC_OFFLINE is for local checks only. The build regenerates the embedded home model before optional Wikipedia image retrieval. Change score inputs in roamly_scores.json and weights in lib/_scoring.js. Edit home labels and coordinates in lib/home-places.json. Run node scripts/sync-home.js and commit the updated index.html after changing those inputs.
5. Roll back by reverting the merge commit and redeploying or promoting the saved previous deployment. Revert all files together.

## Local checks

~~~sh
LC_OFFLINE=1 npm run build
node tests/phase1.js
node tests/interactions.js
node final_audit.js
~~~

On Windows PowerShell use $env:LC_OFFLINE='1' before npm run build and Remove-Item Env:LC_OFFLINE afterward.

Local results cover 989 sitemap renders, internal anchor paths, inline JavaScript syntax, 3,072 standard and budget score comparisons, 384 neighbourhood JSON checks and simulated interaction tests. The tests call handlers directly. They do not execute Vercel routing, external services or a real browser.

## Changes and preview checklist

- Check /?city=copenhagen&persona=family and /copenhagen/family/ for Frederiksberg at 78 with no custom answers. Test budget and the optional questions separately. Those answers intentionally reweight the results. The JSON persona_scores now include deductions, which changes some values for downstream consumers.
- Inspect /malmo, /dusseldorf, /aarhus/aarhus-o/, /oslo/grunerlokka/ and /oslo/gronland/. Three old sitemap entries now point directly at canonical pages. Existing redirects remain in vercel.json.
- Try mobile and desktop. Use an empty browser profile and inspect the network. Before consent and after decline the supplied analytics script should make no Google Analytics requests. In Analytics settings opt in, check one page view per load and event delivery in GA4 Realtime or DebugView. Check the home page, guides, comparisons and both blogs. Confirm the deployment has no other GA tag or conflicting consent manager. Withdrawing consent reloads the page and prevents new tag loads. It does not erase historical data or existing cookies. Check the privacy notice and consent setup before launch.
- Test city_selected, persona_selected, budget_toggle, map_opened, preferences_applied, neighbourhood_explored, result_shared and hotel_search_clicked. A click is not a confirmed booking. Consent choices and blockers will affect measured totals.
- Test a real interactive map on the production domain and a preview domain authorised in Google Cloud. If unavailable, check the Google Maps fallback. The existing browser key has been retained. Check its allowed referrers, API restrictions, quota and billing. Google Maps is separate from the analytics choice.
- The underlying travel dataset remains dated May 2026. Historical publication dates remain intact. No travel facts or external hotel inventory were refreshed.

## File manifest

- Added `PHASE1.md`
- Modified `api/city.js`
- Modified `api/compare.js`
- Modified `api/data.js`
- Modified `api/events.js`
- Modified `api/methodology.js`
- Modified `api/neighbourhood.js`
- Modified `api/persona.js`
- Modified `api/report_walkable_food.js`
- Modified `blog/where-to-stay-europe-data/index.html`
- Modified `blog/where-to-stay-london-data/index.html`
- Modified `build.js`
- Modified `generate-sitemap.js`
- Modified `index.html`
- Added `lc-analytics.js`
- Added `lib/home-places.json`
- Added `scripts/sync-home.js`
- Modified `sitemap.xml`
- Added `tests/interactions.js`
- Added `tests/phase1.js`
