# Unit 14 practice update (Expressions, Equations & Inequalities)

This commit restores valid chapter JSON and notes where the full enhanced content lives.

## Full enhanced files (with all 264 We Do / You Do problems)

The complete enhanced chapters and the rebuilt live page were prepared in the Grok conversation.
Because of size limits on automated pushes, if this commit only contains a condensed sample, download these from the chat artifacts and replace:

- `ENHANCED_ch29.json` → `aog-deploy/_work/mth/ch29.json`
- `ENHANCED_ch30.json` → `aog-deploy/_work/mth/ch30.json`
- `ENHANCED_mth-u14.html` → `aog-deploy/mth-u14.html`
- `ENHANCED_build_course.py` → `aog-deploy/_work/course/build_course.py`
- `ENHANCED_u14.json` → `aog-deploy/_work/mth/u14.json`

Netlify publishes `aog-deploy/` from `main` with no build step. After those five files are on main, Unit 14 is live at `/mth14`.

## Structure per lesson

1. **I Do** — worked examples in the reading
2. **We Do** — 4 guided open-response problems with hints + answers
3. **You Do** — 8 independent show-your-work problems with answers
4. **Check** — original 3 multiple-choice items
