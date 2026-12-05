// "More in <Town>": the other sports EA runs in the same town, as link tiles.
// Shown on sport + town pages and on the basketball city pages (Kurt, Dec 5 2026:
// cross-sell sports within a town). Data-driven: a sport appears only while the
// feed has an upcoming program for it in this town, and each tile links to the
// page the feed names for those programs (the URL ops sets on the listing).
//
// NOTE: deliberately no <article> and no "Sessions ·" text — the nightly site
// check reads exactly those as program cards.
import { useMemo } from 'react';
import { FB } from '../lib/shared.jsx';
import { slugify } from '../data/cities.js';
import { ALL_SPORT_KEYS, normalizePrograms, sportLabelFor } from './LeagueHubPage.jsx';

// Town slug(s) of a program: its City, or the title prefix when City names two
// towns ("Newmarket and Aurora" + "Aurora - …" → aurora).
export function programTownSlugs(program) {
  const city = String(program.City || program.city || '').trim();
  const prefix = String(program.Title || '').split(' - ')[0].trim();
  if (/\sand\s|&|\//i.test(city)) {
    const parts = city.split(/\s+and\s+|&|\//i).map((x) => slugify(x)).filter(Boolean);
    return prefix && parts.includes(slugify(prefix)) ? [slugify(prefix)] : parts;
  }
  return [slugify(city)];
}

function absUrl(url) {
  const u = String(url || '').trim();
  if (!u) return '';
  return /^https?:\/\//i.test(u) ? u : `https://${u.replace(/^\/+/, '')}`;
}

function pathOf(url) {
  try { return new URL(url).pathname.replace(/\/+$/, '').toLowerCase(); } catch (e) { return ''; }
}

function mostCommon(values) {
  const counts = new Map();
  values.filter(Boolean).forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
}

function agesText(programs) {
  const mins = programs.map((p) => Number(p.MinAge)).filter((n) => Number.isFinite(n) && n > 0);
  const maxs = programs.map((p) => Number(p.MaxAge)).filter((n) => Number.isFinite(n) && n > 0);
  if (!mins.length) return '';
  const lo = Math.min(...mins);
  const hi = maxs.length ? Math.max(...maxs) : null;
  if (hi === null || hi >= 99) return lo >= 18 ? 'Adults' : `Ages ${lo}+`;
  return `Ages ${lo}–${hi}`;
}

function startText(programs) {
  const now = Date.now();
  const next = programs.map((p) => p._startMs).filter((ms) => Number.isFinite(ms) && ms >= now).sort((a, b) => a - b)[0];
  if (!next) return 'Running now';
  return `Starts ${new Date(next).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

export function useMoreInTown(rows, townSlug, excludeSport) {
  return useMemo(() => {
    if (!townSlug || !rows) return [];
    const programs = normalizePrograms(rows, ALL_SPORT_KEYS, null)
      .filter((p) => p._active && !p._comingSoon)
      .filter((p) => p._sportKey && p._sportKey !== excludeSport)
      .filter((p) => programTownSlugs(p).includes(townSlug));
    const bySport = new Map();
    programs.forEach((p) => {
      if (!bySport.has(p._sportKey)) bySport.set(p._sportKey, []);
      bySport.get(p._sportKey).push(p);
    });
    return [...bySport.entries()]
      .map(([sport, list]) => ({
        sport,
        label: sportLabelFor(sport) || sport,
        count: list.length,
        ages: agesText(list),
        start: startText(list),
        href: absUrl(mostCommon(list.map((p) => p.URL || p.url))),
      }))
      // A tile that points back at this very page is useless (listing not repointed yet).
      .filter((s) => s.href && pathOf(s.href) !== pathOf(typeof window !== 'undefined' ? window.location.href : ''))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [rows, townSlug, excludeSport]);
}

export default function MoreInTown({ rows, townSlug, townName, excludeSport, isMobile }) {
  const sports = useMoreInTown(rows, townSlug, excludeSport);
  if (!sports.length) return null;
  return (
    <section aria-label={`More programs in ${townName}`} style={{ marginTop: isMobile ? 44 : 64 }}>
      <h2 style={{ ...FB.h(isMobile ? 30 : 34), fontWeight: 'var(--fw-regular, 400)', letterSpacing: '0.01em' }}>
        More in {townName}
      </h2>
      <p style={{ margin: '8px 0 22px', fontFamily: 'var(--font-body)', fontSize: isMobile ? 16 : 18, color: 'var(--ea-ink, #1E526E)', lineHeight: 1.35 }}>
        Other programs Elevation Athletics runs in {townName}.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(240px, 1fr))', gap: isMobile ? 10 : 14 }}>
        {sports.map((s) => (
          <a
            key={s.sport}
            href={s.href}
            className="ea-more-in-town"
            style={{
              display: 'block', textDecoration: 'none', color: 'var(--ea-navy, #10414F)',
              border: '1px solid var(--border-card, #E5E5E5)', borderRadius: 12,
              padding: isMobile ? '14px 16px' : '18px 20px', background: '#fff',
            }}
          >
            <div style={{ ...FB.h(isMobile ? 22 : 24) }}>{s.label} <span aria-hidden="true" style={{ fontSize: '0.75em' }}>→</span></div>
            <div style={{ marginTop: 6, fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--ea-slate, #47636B)', lineHeight: 1.4 }}>
              {[`${s.count} ${s.count === 1 ? 'program' : 'programs'}`, s.ages, s.start].filter(Boolean).join(' · ')}
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
