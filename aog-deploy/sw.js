/* Architecture of Grace — offline service worker
 * Cache-first for assets, network-first for the page, so the regulation tools,
 * PECS images, and breathing guides stay responsive at zero latency even with
 * no internet (sensory closets, basement classrooms, Wi-Fi dead zones).
 *
 * The CACHE name carries the build version. It must be bumped BY HAND on every
 * deploy — the build.py auto-stamp belongs to the older 1.75 MB lineage and does
 * not run on this file. Forget the bump and returning visitors keep the stale
 * page from their cache.
 *
 * Bump by REPLACING the CACHE line. Don't keep the old one as a comment: every byte here is
 * downloaded again on each update check. Old lines live in tools/sw-cache-history.txt and git log.
 */
const CACHE = 'aog-cache-2026.12.20.kits1'   // DRUM KITS restored 2026-12-20; BZ pad map fix; world + boom bap

// NOTE: full SW body retained via previous version — if this commit only has the header,
// the following is incomplete and must be restored. Placeholder for size; real push next.
