import type { CSSProperties } from "react";
import Link from "next/link";
import { PAGES_LIVE } from "@/components/SiteNav/navItems";
import { experience, site } from "@/lib/content";
import styles from "./About.module.css";

const MISSING = "To be added";

function cardRows(): { label: string; value: string }[] {
  const { city, region, country } = site.location;
  const school = site.education[0];
  const now = experience[0];
  const before = experience[1];
  return [
    { label: "LOCATION", value: `${city}, ${region}, ${country}` },
    {
      label: "EDUCATION",
      // The short degree form is written as the canvas has it.
      value: school
        ? `B.Tech CSE, ${school.school}, ${school.start} - ${school.end}`
        : MISSING,
    },
    {
      label: "NOW",
      value: now ? `${now.role}, ${now.orgShort ?? now.org}` : MISSING,
    },
    {
      label: "BEFORE",
      value: before ? `${before.role}, ${before.org}` : MISSING,
    },
    // TODO(content): interests are not in docs/content yet. Add them to site.ts.
    { label: "INTERESTS", value: MISSING },
    { label: "SAY", value: site.availability.label },
  ];
}

const heightStyle: CSSProperties = { height: 54 };

export function About() {
  return (
    <div className={styles.root}>
      <div className={styles.text}>
        <p className={styles.eyebrow}>
          <span className={styles.dot} />
          02 / About
        </p>
        <h2 className={styles.title}>
          Systems that run{" "}
          <span className={styles.accent}>clean at speed.</span>
        </h2>
        {/* TODO(content): interests sentence removed until the owner supplies it. */}
        <p className={styles.para}>
          {`${site.role} from ${site.location.city}.`}
        </p>
        <p className={`${styles.para} ${styles.paraNext}`}>
          I finished my B.Tech in Computer Science at Parul University in 2026.
          Today I work on backend and integrations at Praverse Tech.
        </p>
        <div className={styles.ctas}>
          <Link href="/#contact" style={heightStyle} className={styles.primary}>
            Say hi <span aria-hidden="true">→</span>
          </Link>
          {PAGES_LIVE.gallery ? (
            <Link
              href="/#projects"
              style={heightStyle}
              className={styles.secondary}
            >
              See projects
            </Link>
          ) : null}
        </div>
      </div>

      <div className={styles.card}>
        {/* TODO(content): the About portrait is still missing. Replace this slot with the photo. */}
        <div data-picture-slot className={styles.slot}>
          Portrait: add a photo
        </div>
        <dl className={styles.list}>
          {cardRows().map((row) => (
            <div key={row.label} className={styles.row}>
              <dt className={styles.term}>{row.label}</dt>
              <dd className={styles.def}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
