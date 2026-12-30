"use client";

import { toggleTheme } from "@/lib/theme";
import Link from "next/link";
import styles from "./SiteNav.module.css";
import { GitHubIcon, LinkedInIcon } from "./icons";
import {
  CV_URL,
  GITHUB_URL,
  LINKEDIN_URL,
  VISIBLE_NAV_ITEMS,
} from "./navItems";
import type { NavId } from "./navItems";
import { useCurrentSection } from "./useCurrentSection";

export function SiteNav({ active }: { active?: NavId }) {
  const current = useCurrentSection(active);

  return (
    <nav
      aria-label="Primary"
      className={styles.nav}
      style={{
        height: "76px",
        boxSizing: "border-box",
        padding: "0 40px 0 36px",
        position: "sticky",
        top: 0,
        zIndex: 50,
        background:
          "linear-gradient(90deg, var(--nav-bg), var(--nav-bg-mid) 55%, var(--nav-bg))",
        borderBottom: "1px solid var(--nav-line)",
      }}
    >
      <div className={styles.links}>
        {VISIBLE_NAV_ITEMS.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={styles.link}
            aria-current={item.id === current ? "page" : undefined}
            style={{
              height: "44px",
              borderBottomWidth: "2px",
              borderBottomStyle: "solid",
            }}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <a
          href={GITHUB_URL}
          aria-label="GitHub"
          className={styles.icon}
          style={{ width: "44px", height: "44px" }}
        >
          <GitHubIcon />
        </a>
        <a
          href={LINKEDIN_URL}
          aria-label="LinkedIn"
          className={styles.icon}
          style={{ width: "44px", height: "44px" }}
        >
          <LinkedInIcon />
        </a>
        <button
          type="button"
          aria-label="Toggle day and night theme"
          className={styles.icon}
          onClick={(event) => toggleTheme(event.currentTarget)}
          style={{ width: "44px", height: "44px" }}
        >
          <svg
            className={styles.sun}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            style={{
              stroke: "currentColor",
              strokeWidth: 1.8,
              strokeLinecap: "round",
            }}
          >
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            <circle cx="12" cy="12" r="4" />
          </svg>
          <svg
            className={styles.moon}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            style={{
              stroke: "currentColor",
              strokeWidth: 1.8,
              strokeLinecap: "round",
            }}
          >
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
        </button>
        <span aria-hidden="true" className={styles.divider} />
        {CV_URL === null ? (
          <button
            type="button"
            disabled
            title="CV coming soon"
            className={styles.cv}
            style={{ height: "44px" }}
          >
            [GET_CV]
          </button>
        ) : (
          <a href={CV_URL} className={styles.cv} style={{ height: "44px" }}>
            [GET_CV]
          </a>
        )}
      </div>
    </nav>
  );
}
