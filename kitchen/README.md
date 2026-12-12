# Current school-kitchen policy — updated 12 December 2026

Use `supplier-source.json` and the linked Pramiti_Lunch Google Sheet whenever the user asks for a price refresh. This is an on-request workflow, not an automatic supplier sync. Discover the newest real weekly tabs from metadata; skip tabs marked TEST. Prefer current and past dated quantity/cost rows, preserve matching units, and label future-menu cost references as planned. Do not edit the source Sheet. The old RamLal price list is not the current supplier.

The active daily package budget is ₹2,000 for 200 people (₹10 each). Check grain, pulses, vegetables and dairy explicitly; show any budget gap instead of shrinking food-group targets to force a fit. Lunch planning uses 25 g dry pulses in the curry and 10 g in the side, at least 75 g raw non-starchy vegetables, and at least 40 g dry grain per person. These are transparent planning assumptions, not age-specific nutritional certification.

Plain rice uses red rice. Mixed-rice dishes use **boiled white rice at the user-confirmed ₹45/kg**. Roti has varied vegetarian accompaniments and is served with curd rice. Roti planning uses 40 g wheat flour + 20 g dry boiled white rice per person. Only **sweet ragi ganji, with or without Nandini milk**, belongs in active plans; salted/curd ragi ganji is historical archive material only. Nandini milk and curd remain the dairy policy. Monday uses purchased curd; other days use milk-set curd with estimated 1:1 yield. Buttermilk planning now assumes 100 ml per person (one 100 ml or two 50 ml tea glasses), 1 curd : 3 water, i.e. 5 L dairy input for 200; review this assumption against actual served glasses.

Current recipe cards and creative ideas show dal-enriched adaptations explicitly. Meal packages portion these recipes to the declared food-group targets; standalone recipe baskets and small package servings differ and show their actual quantities. An evening snack is half the standalone card basket. Preserve all older recipe, creative and package collections in Archive; old budgets and portions are history.

Supplier-driven costing uses the latest eligible new-supplier rate for each exact ingredient/unit, not the lowest historical price. Missing current-supplier items may use actual older online/market references with `referenceOnly:true`. Do not restamp such observations or claim checkout/availability verification. On 12 December, the Sheet was read successfully, retailer-domain access was blocked and the configured search API was quota-exhausted. No new retailer price was invented. The full provenance and status are in `supplier.json` and `update-status.json`.

Validate every JSON file before publishing and reject truncated command output. Publish only whitelisted kitchen files to `feat/bangalore-kitchen-budget`, then matching static blob SHAs to `gh-pages`. Keep `work/` and raw Sheet/menu reads out of both published trees.

## Historical implementation notes

# Kitchen Ledger

https://sathishkumarkandappan.github.io/ProjectPublic/kitchen/

The interface contains a date picker followed by five horizontal tabs: Price, Curry, Palya, Snacks and Meal package. Price shows ingredients alongside market, supplier, Blinkit, BigBasket and Instamart references. Each dish tab lists all 50 dishes with their state/region: 150 vegetarian Indian suggestions in total. No dashboards, filters, projections, extra navigation or show-more buttons remain.

Date changes automatically reload the published market feed. Prices use the latest available record on or before that date; actual market dates and undated supplier labels remain in the table. Missing records display a dash. Units are preserved and only matching units receive green/red comparisons. Supplier red rice is ₹55/kg. Existing browser-local supplier quotes remain readable without changing stored data.

The first dish suggestions rotate by date using a pool of lower-priced main ingredients, followed by the rest of the 50-dish list. Missing prices are not treated as zero. Regional associations are not exclusive origin claims. The displayed lists are ideas, not full recipes or nutrition plans. No Google Drive access is used. The public market feed is a dated snapshot; daily ingestion runs through GitHub Actions at 22:30 UTC (04:00 IST the following day), subject to GitHub scheduling delays.

Serve the repository and open `/kitchen/`. Check syntax with `node --check kitchen/app.js`. Run tests with `node --test kitchen/tests/*.test.mjs` (jsdom required).

Dish cards now show an ingredient cost estimate per portion and a native expandable triangle. Expanded cards list sample quantities for ten portions, matching-unit prices, price dates/sources, line costs and a subtotal. Quantities are illustrative templates by ingredient and dish category, not validated recipe yields. Oil and salt are included where priced; additional spices, toppings, labour, fuel and wastage are excluded. Missing prices produce a partial “From” estimate; an unpriced main ingredient shows “Price needed”. No quantity, origin, price or yield is inferred from the private school menu. All 50 dishes in each category remain visible.

## PDF reference prices and retailer listings

The 92-page PDF was scanned locally for quantity/cost rows. `pdf-rates.js` contains only normalized item names, units, rates and page references—not menus, school consumption quantities or weekly budgets. Explicit supplier-list rates take precedence. A matching-unit PDF weekly rate fills gaps and is labelled budget-derived and undated. The first usable occurrence in PDF order is used; it is not asserted to be today's supplier quote. Important recovered references: masoor dal ₹110/kg, ragi flour ₹100/kg, Salem rice ₹44/kg, wheat flour ₹65/kg, rice flour ₹60/kg and besan ₹120/kg. Ambiguous fragments were excluded; grams/litres/pieces/packets/bunches were not conflated. The Ragi entry is treated as ragi flour following the user's clarification. Puffed rice weight pricing is grounded in the pori undai ingredient row on PDF page 90.

Price columns now include Blinkit, BigBasket and Instamart. `retailers.js` stores public listed reference prices with named products, pack evidence, observation date and source links. Rates are normalized per kg. They are not checkout quotes or delivery/availability guarantees. No location is requested or configured. Prior dates do not inherit later retailer observations; absent listings stay blank. Per-portion estimates may use the lowest available matching-unit listed reference. Different brands and grades can differ; product details are retained in link tooltips. No paid feeds, logins, new automations or Drive access were added.

## Meal packages

A fifth horizontal tab, Meal package, shows all 40 date-dependent options. Each includes a morning snack (sweet, curd-based, salted or milk ragi ganji, or pori undai), a red-rice-only lunch with a curry and palya, and an evening snack. Recipe combinations are generated from the public dish library; they are not copied school menu plans. Costs are shown per person with expandable meals and combined ingredients. Sample quantities cover ten people; red rice is 75g dry per person. Morning drinks do not automatically include cooking oil. Quantities are illustrative, not prescribed child portions or verified nutritional plans. Missing prices are explicitly partial.

November 2026 price expansion: 499 linked public product/pack observations, including named reference variants for unspecified PDF labels and regional shops beyond the three comparison retailers. Recipe costing matches exact units; pieces are never converted to kilograms using guessed weights. Observation dates are retained, and changing the date does not invent historical quotes. All 150 dish baskets and 25 light morning options have ingredient rates on the observation date. These are public listed references, not location-specific checkout/live quotes.

Meal package budget is ₹1,900 for 200 people (₹9.50 each). All 40 packages show group totals and budget status. Unpriced ingredients never qualify as within budget. Lunch uses the PDF planning quantity of 40g dry red rice per person; expandable quantities remain illustrative, and costs exclude additional spices, fuel, labour and wastage. Existing recipe quantities are not reduced to manufacture a budget fit.

Date refresh reloads market, supplier and retailer feeds independently with cache disabled and cancels superseded requests. A server-side search implementation is in `server/`; set `search-config.js` only after deploying and verifying it. Search is not active on the GitHub Pages site until that endpoint exists. Bing/product requests are subject to upstream blocking and structured-data availability. Mocked parser tests do not establish production search availability.


Daily automation: `.github/workflows/kitchen-daily-prices.yml` runs from the default branch. It checks out the kitchen source branch, retains existing gh-pages price history, refreshes public market sources, searches primary retailer sources (including explicitly labelled search-indexed references when direct product pages are blocked), then commits only three public price/status JSON files to gh-pages and explicitly requests a Pages rebuild. GitHub tokens stay inside Actions. Supplier rates are retained; web searches never replace supplier quotes. Failed searches retain old prices with their original dates. The job summary records verified offers, search failures and incomplete coverage. A manual Run workflow trigger is also available.

Missing current market/retailer cells use a clearly labelled online reference from another actual seller when available. This is not a verified quote from the column retailer. Historical gaps say No dated quote; absent supplier rows say Not in supplier list. No unknown price is invented.

Government and optional free-tier APIs are implemented in `scripts/providers/`; see that README for key setup, source contracts and quota limits. `api-status.json` records active, unavailable, key-required and budget-exhausted providers. `api-usage.json` contains public usage counters only. Government wholesale prices retain their reported dates and market names and are not treated as grocery delivery prices. The four API keys are GitHub Actions secrets; supplier.json is outside all automated write paths.

Schedule recovery (2 November 2026): the 4am IST cron is supplemented by 04:20 and 04:50 IST backups and an hourly catch-up at minute 17 UTC. A guard skips scheduled collection before 4am IST and after that IST day's full check succeeds; incomplete checks or market-source errors remain due. Manual/push runs always execute. This reduces missed-run risk but GitHub cron delivery is still best-effort. The scheduler guard is tested directly from the workflow in tests/schedule.test.mjs.

Date freshness (3 November 2026): carried-forward market and online quotes retain numeric reference values but display an explicit Not verified for <selected date> / last recorded <quote date> label. They are excluded from current-day low/high colouring and meal costing. Ongoing supplier quotes remain valid until a new user-provided list. The status line counts market/online ingredients actually dated the selected day, separately from the time a collection job checked its sources. A source check never restamps an older quote.


Creative Corner uses `creative.js` to generate up to 36 original recipe concepts from lower-priced suitable ingredients. State labels describe inspiration. Ideas rotate by date, rank by complete ingredient estimates, and keep missing prices out of complete-cost claims.

Browser price refresh merges the automated `retailer-prices.json` history with the compact `manual-latest.json` snapshot. A manual review updates that snapshot, `manual-review.json`, and the bootstrap history in `manual-prices.js`; keep older automated observations and their dates. Automation continues to maintain its own feed. Supplier rates remain outside both automated and manual web-price replacement paths.
