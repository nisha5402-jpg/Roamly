# LocaleChoice deploy — TWO fixes in one

This bundle fixes BOTH outstanding issues. Deploy it once.

## FIX 1 — Report 404 (Vercel 12-function limit)
6 helper files moved api/ → lib/ so api/ has 9 functions (was 15, over the cap).
This is why /reports/most-walkable-food-neighbourhoods-europe 404'd.

## FIX 2 — Broken accented neighbourhood links (NEW — found this session)
Links like /oslo/grunerlokka/ were 404ing. Cause: 5 handlers had their own old
slugify() that DELETED Nordic characters (ø, å, æ, ł). So the site generated
/oslo/grunerlokka/ but the handler looked up "grunerlkka" (no o) → 404.
Affected: Oslo/Grünerløkka, Oslo/Grønland, Aarhus/Aarhus Ø.
Fix: all 5 handlers now use the shared lib/_slug.js (which has the correct
character map). Verified: all 384 neighbourhood links now resolve.

## ⚠️ DEPLOY STEPS

### Step 1 — DELETE these 6 from api/ in GitHub (trash icon → commit):
  api/_scoring.js   api/_slug.js   api/events_data.js
  api/city_centers.js   api/hood_coords.js   api/related_cities.js
>>> This delete IS Fix 1. Skip it and the report stays 404. <<<

### Step 2 — UPLOAD (drag folders to preserve paths):
  lib/  → new folder at repo root (6 files)
  api/  → 9 updated files (city, compare, data, events, insights,
          methodology, neighbourhood, persona, report_walkable_food)
  vercel.json, generate-sitemap.js → repo root

### Step 3 — CONFIRM in GitHub before checking site:
  api/ must show exactly 9 .js files. If it shows 15, deletes didn't take.

### Step 4 — verify live:
  - /reports/most-walkable-food-neighbourhoods-europe → loads (Fix 1)
  - /oslo/grunerlokka/ → loads (Fix 2)
  - /copenhagen → still works (regression)
  Then in GSC, click "Validate Fix" on the 404 issue.

## Tested this session
✓ all 9 handlers render HTTP 200
✓ all 3 previously-broken accented URLs now 200
✓ all 384 neighbourhood links resolve (generate == resolve)
✓ normal hoods unaffected (regression passed)
✓ canonicals + report schemas intact (no new issues)
✓ function count 9 committed + 1 build-generated = 10 (under 12)
