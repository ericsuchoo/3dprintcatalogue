# Cinema V3.6.4 — Portadas eficientes
Base: Cinema V3.6.3, character-covers patch applied. No new tables/indexes, migrations or R2 listing.

* Character cards: one public representative cover, prefer non-cosplay products, otherwise cosplay; stable order by id_producto. No automatic card image timer, no observer, native lazy loading. Missing/broken covers use a placeholder. Counts are models, not editions. Detail galleries remain unchanged. Search, normal exploration and cosplay scopes use the same cover policy.
* Universe images: one daily deterministic cover, preference for figures, same query and cache key across Home and Explore. Uses indexed ID seeks rather than random sort/window ranking. Cache API TTL 60 seconds per location, bounded in-memory fallback; no global cache guarantee or instant invalidation. Daily selection can repeat if candidates are sparse. UTC day boundary. Safety is based on the exact URL in the safe gallery and absence of conflicting classification; no HTTP verification, no fallback to unverified URLs. Existing historical product covers are not modified.
* Local comparison on supplied backup: query for all 1276 character IDs previously returned 780 eligible URLs; new query returns 396 single covers, 49.2% fewer references. SQLite query plan uses existing product owner/universe and edition indexes. 12/12 universes have eligible covers. These are not live D1/R2 billing measurements. No R2 images copied or deleted.
* Tests: five character/universe tests, Astro compiler transform for edited Astro files, TypeScript syntax transpilation. Full Astro build not run here (original dependency archive has Windows native modules). Run npm run build locally and check preview.

## Apply in 3dprintcatalogue
```
git switch main && git pull --ff-only origin main && git switch -c feature/media-optimization-v364
git -c core.whitespace=cr-at-eol apply --check DCIMPRESS3D_V364_OPTIMIZACION.patch && git -c core.whitespace=cr-at-eol apply DCIMPRESS3D_V364_OPTIMIZACION.patch && npm run build
git add src tests/character-covers.test.mjs RELEASE_V364_OPTIMIZACION.md && git commit -m "perf: Cinema V3.6.4 static character covers" && git push -u origin feature/media-optimization-v364 && npx wrangler@4.169.0 pages deploy dist --project-name=3dprintcatalogue --branch=feature/media-optimization-v364
```
Preview: check Thor, Hinata, anime/cartoons in home and explorer, cosplay, character search, product carousel and favorites. DevTools Network: after images load and no scroll/navigation, character cards should not initiate new image downloads every 3.5 seconds. Do not delete img_load until all other consumers are checked.
