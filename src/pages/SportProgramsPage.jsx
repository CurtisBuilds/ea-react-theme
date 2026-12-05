// Sport + town page (template-sport-programs.php) for sports without their own site:
//   /tennis/           hub — every program of the sport, grouped by town (towns link to their page)
//   /tennis/innisfil/  town — that sport's programs in the town, then "More in Innisfil"
// Programs are picked by sport + town from the feed, so a new page shows its cards
// the moment it is published, whatever URL the listing carries.
import { useMemo, useState } from 'react';
import { ActionButton, FB, Layout, getThemeData, useDSComponents, useViewport } from '../lib/shared.jsx';
import { NewsletterModal, ProgramCard, cityDisplayName, normalizePrograms, sportLabelFor, useProgramsFeed } from './LeagueHubPage.jsx';
import MoreInTown, { programTownSlugs } from './MoreInTown.jsx';
import { slugify } from '../data/cities.js';

function route() {
  const root = typeof document !== 'undefined' ? document.getElementById('ea-react-root') : null;
  let towns = {};
  try { towns = JSON.parse((root && root.dataset.towns) || '{}') || {}; } catch (e) { towns = {}; }
  return {
    sport: String((root && root.dataset.sport) || '').trim(),
    town: slugify((root && root.dataset.town) || ''),
    hubUrl: (root && root.dataset.hubUrl) || '/',
    towns,
  };
}

const FOOTER_SPORTS = [
  { label: 'Basketball', href: 'https://elevationathletics.ca/home/' },
  { label: 'Badminton', href: 'https://eabadminton.com/' },
  { label: 'Pickleball', href: 'https://eapickleball.com/' },
];

export default function SportProgramsPage() {
  const DS = useDSComponents();
  const { isMobile } = useViewport();
  const t = getThemeData();
  const { rows, status } = useProgramsFeed();
  const r = useMemo(route, []);
  // Subscribe on a card → newsletter signup tagged with this page's sport (Kurt, Dec 5).
  const [subscribeLoc, setSubscribeLoc] = useState(null);
  const label = sportLabelFor(r.sport) || (r.sport ? r.sport.charAt(0).toUpperCase() + r.sport.slice(1) : 'Sports');
  const lower = label.toLowerCase();

  const programs = useMemo(
    () => normalizePrograms(rows || [], [r.sport], null)
      .filter((p) => !p._comingSoon)
      .filter((p) => !r.town || programTownSlugs(p).includes(r.town)),
    [rows, r.sport, r.town]
  );
  const townName = r.town
    ? (programs[0] && !/\sand\s|&|\//i.test(String(programs[0].City || '')) ? String(programs[0].City).trim() : '')
      || r.town.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    : '';

  const groups = useMemo(() => {
    const map = new Map();
    programs.forEach((p) => {
      const town = programTownSlugs(p)[0] || 'other';
      const city = r.town ? townName : (String(p.City || '').trim() || label);
      if (!map.has(town)) map.set(town, { key: town, title: cityDisplayName(city, String(p.Province || '').trim()), href: r.town ? '' : (r.towns[town] || ''), programs: [] });
      map.get(town).programs.push(p);
    });
    return [...map.values()];
  }, [programs, r.town, r.towns, townName, label]);

  const anchor = 'sport-programs';
  const layoutOverrides = {
    logoSrc: t.asset('ea-logo-horizontal.png'),
    logoHref: 'https://elevationathletics.ca/',
    navLinks: [{ label: 'Programs', href: `#${anchor}` }, { label: 'All Sports', href: 'https://elevationathletics.ca/' }],
    navCtaLabel: 'View Programs',
    navCtaLink: { url: `#${anchor}` },
    navConnectLabel: 'Contact',
    footerQuickLinksTitle: 'Quick Links',
    footerMoreSportsTitle: 'More Sports',
    footerSocialsHeading: 'Follow us on our socials!',
    footerQuickLinks: [{ label: `${label} Programs`, href: `#${anchor}` }, { label: 'Community Partnerships', href: 'https://elevationathletics.ca/partnerships/' }],
    footerMoreSports: FOOTER_SPORTS,
    footerContact: [{ label: 'info@elevationathletics.ca', href: 'mailto:info@elevationathletics.ca' }],
    footerSocials: [],
  };

  const heading = townName ? `${label} in ${townName}` : `${label} Programs`;
  const sub = townName
    ? `${label} programs in ${townName}, run by Elevation Athletics with our community partners. Pick a session below and register.`
    : `${label} programs run by Elevation Athletics and our community partners. Choose your town and register for the session that fits your schedule.`;

  return (
    <Layout overrides={layoutOverrides}>
      <main style={{ background: '#fff', color: 'var(--ea-navy, #10414F)', fontFamily: 'var(--font-body)', overflow: 'hidden' }}>
        <section style={{ maxWidth: 1184, margin: '0 auto', padding: isMobile ? '54px 18px 36px' : '84px 32px 48px', textAlign: 'center' }}>
          <h1 style={{ ...FB.h(isMobile ? 52 : 78), textAlign: 'center' }}>{heading}</h1>
          <p style={{ margin: isMobile ? '16px auto 0' : '22px auto 0', maxWidth: 760, fontFamily: 'var(--font-body)', fontSize: isMobile ? 18 : 23, lineHeight: 1.42, color: 'var(--ea-ink, #1E526E)' }}>
            {sub}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 10 : 16, maxWidth: 680, margin: isMobile ? '28px auto 0' : '36px auto 0' }}>
            <ActionButton DS={DS} link={{ url: `#${anchor}` }} full>View Programs</ActionButton>
            {townName
              ? <ActionButton DS={DS} link={{ url: r.hubUrl }} variant="secondary" full>{`All ${label} Locations`}</ActionButton>
              : <ActionButton DS={DS} link={{ url: 'https://elevationathletics.ca/partnerships/' }} variant="secondary" full>Community Partnerships</ActionButton>}
          </div>
        </section>

        <section id={anchor} style={{ maxWidth: 1184, margin: '0 auto', padding: isMobile ? '12px 18px 52px' : '20px 32px 76px', scrollMarginTop: 100 }}>
          {groups.length ? groups.map((g) => (
            <section key={g.key} style={{ marginTop: isMobile ? 24 : 32 }}>
              {!townName && (
                <h3 style={{ ...FB.h(isMobile ? 34 : 42), marginBottom: isMobile ? 14 : 16 }}>
                  {g.href ? <a href={g.href} style={{ color: 'inherit', textDecoration: 'none' }}>{g.title} <span aria-hidden="true" style={{ fontSize: '0.6em' }}>→</span></a> : g.title}
                </h3>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
                {g.programs.map((p) => (
                  <ProgramCard key={p._key} program={p} isMobile={isMobile} stacked={isMobile} t={t} sportOverride={label} onSubscribe={setSubscribeLoc} />
                ))}
              </div>
            </section>
          )) : status === 'loading' ? (
            <div style={{ ...FB.card, textAlign: 'center' }}><strong>{`Loading ${lower} programs...`}</strong></div>
          ) : (
            <div style={{ ...FB.card, textAlign: 'center' }}>
              <strong>{townName ? `No active ${lower} programs in ${townName} right now.` : `No active ${lower} programs are listed right now.`}</strong>
              <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-body)', color: 'var(--ea-slate, #47636B)' }}>Please check back soon.</p>
            </div>
          )}

          {r.town && <MoreInTown rows={rows} townSlug={r.town} townName={townName} excludeSport={r.sport} isMobile={isMobile} />}
        </section>
        {subscribeLoc && <NewsletterModal DS={DS} t={t} location={{ ...subscribeLoc, sport: r.sport }} onClose={() => setSubscribeLoc(null)} />}
      </main>
    </Layout>
  );
}
