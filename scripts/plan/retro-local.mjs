// scripts/plan/retro-local.mjs: Miserere's own check on a chunk close's `retro:` line (docs/nexus-deviations.md).
//
// Every closing verb ends with a Retro, and a clean Retro used to leave no mark, so a skipped one and a clean one looked
// the same. A chunk's pending close now says how its Retro went, in its front matter:
//
//   retro: clean                                   the Retro ran and found nothing
//   retro: footgun, needs-t:<slug>                 what it filed (any mix; `clean` stands alone)
//
// `parsePending` reads the key as written and never throws on it (retroError is the grammar). The rules that need the rest of the file or the repo live here
// (retroProblems) and run in the settled view, so plan-check fails the pull request while its author can still fix it;
// settle on main prints the same findings as warnings and settles anyway, because a close nobody can amend must not
// be stranded.

/** A close dated on or after this day must carry `retro:`; an earlier one passes, so a branch cut before this landed is not stranded. */
export const RETRO_FROM = '2026-12-10';

/** A same-repo PR opened on or after this day that closes no chunk carries a `Retro:` line whatever its labels (spec 207, RC1c); an earlier one is held to it only when labelled `loop:pr` or `plot`. */
export const RETRO_ALL_FROM = '2026-12-16';

/** A close or PR body dated on or after this day may no longer name `lesson:<slug>` (spec 207, RC1f; D212): what a Retro learns is a line of identity/footguns.md, filed through a pending file. An earlier one is read by the old rule. */
export const LESSON_RETIRED_FROM = '2026-12-17';

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
const TOKEN = new RegExp(`^(?:clean|footgun|needs-t:${SLUG})$`);
const LESSON = new RegExp(`^lesson:${SLUG}$`);

/** The tokens of a `retro:` value, or null when it is empty. */
export function retroTokens(value) {
  const tokens = String(value ?? '').split(',').map((s) => s.trim());
  return tokens.length === 1 && tokens[0] === '' ? null : tokens;
}

/**
 * What is wrong with a `retro:` value's grammar, or null. `day` is the date of the close or the PR (YYYY-MM-DD): from
 * LESSON_RETIRED_FROM `lesson:<slug>` is refused; before it the old token still reads.
 */
export function retroError(value, day = LESSON_RETIRED_FROM) {
  const tokens = retroTokens(value);
  const old = day < LESSON_RETIRED_FROM;
  if (!tokens) return old ? 'is empty (clean, or a list of lesson:<slug>, footgun, needs-t:<slug>)' : 'is empty (clean, or a list of footgun, needs-t:<slug>)';
  const bad = tokens.find((t) => !TOKEN.test(t) && !(old && LESSON.test(t)));
  if (bad !== undefined) {
    if (!old && bad.startsWith('lesson:')) return `has "${bad}": lesson:<slug> retired on ${LESSON_RETIRED_FROM} (file what bit as a "footguns:" sighting or a "## Footguns" line of a pending file, and say footgun)`;
    return old ? `has "${bad}", which is not clean, lesson:<slug>, footgun or needs-t:<slug>` : `has "${bad}", which is not clean, footgun or needs-t:<slug>`;
  }
  if (tokens.includes('clean') && tokens.length > 1) return 'says clean together with something it filed';
  return null;
}

const hasSlug = (text, slug) => new RegExp(`^- \\*\\*${String(slug).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\*\\* ·`, 'm').test(text ?? '');

/**
 * The `lesson:<slug>` and `needs-t:<slug>` tokens whose slug has no line in identity/footguns.md (where the lessons rows
 * moved, slugs kept, spec 207.7) or no row in plan/NEEDS_T.md, each as a sentence. `read` gives a repo-relative file's text or null. Shared by a pending close and a PR body's `Retro:` line.
 */
export function slugErrors(tokens, read) {
  const out = [];
  for (const t of tokens) {
    const [kind, slug] = t.split(':');
    if (kind === 'lesson' && !hasSlug(read('identity/footguns.md'), slug)) out.push(`lesson:${slug} is not in identity/footguns.md`);
    if (kind === 'needs-t' && !hasSlug(read('plan/NEEDS_T.md'), slug)) out.push(`needs-t:${slug} is not in plan/NEEDS_T.md`);
  }
  return out;
}

/**
 * What stops a parsed pending close from standing, as lines naming its file. `p` is a `parsePending` result, `read`
 * gives a repo-relative file's text or null. A file with no `close:` carries no Retro and gives nothing.
 */
export function retroProblems(p, read) {
  const at = `${p.file ?? p.name}: retro`;
  if (!p.close) return p.retro === null ? [] : [`${at}: "retro:" goes on a chunk's close`];
  const trapped = p.footguns.length > 0 || p.newFootguns.length > 0;
  if (p.retro === null) {
    return p.date >= RETRO_FROM ? [`${at}: a close dated ${p.date} needs "retro:" (clean, or what the Retro filed: footgun, needs-t:<slug>)`] : [];
  }
  const bad = retroError(p.retro, p.date);
  if (bad) return [`${at} ${bad}`];
  const tokens = retroTokens(p.retro) ?? [];
  const out = [];
  if (tokens.includes('clean') && trapped) out.push(`${at}: clean contradicts the footguns this close names`);
  if (tokens.includes('footgun') && !trapped) out.push(`${at}: footgun needs a "footguns:" sighting or a "## Footguns" section in this file`);
  for (const e of slugErrors(tokens, read)) out.push(`${at}: ${e}`);
  return out;
}
