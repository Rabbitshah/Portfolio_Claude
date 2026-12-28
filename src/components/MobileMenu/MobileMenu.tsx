"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { toggleTheme } from "@/lib/theme";
import { GitHubIcon, LinkedInIcon } from "@/components/SiteNav/icons";
import {
  CV_URL,
  GITHUB_URL,
  LINKEDIN_URL,
  PAGES_LIVE,
  VISIBLE_NAV_ITEMS,
} from "@/components/SiteNav/navItems";
import styles from "./MobileMenu.module.css";

const CIRCLE = {
  width: "44px",
  height: "44px",
} as const;

const ICON_STROKE = {
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
} as const;

// Rooted at "/" so it also works on sub pages.
const HOME_HREF = "/#top";

function HamburgerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2 5h14M2 13h14" style={ICON_STROKE} />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 3l12 12M15 3L3 15" style={ICON_STROKE} />
    </svg>
  );
}

function HomeLink() {
  return (
    <a
      href={HOME_HREF}
      aria-label="Maanav Shah, home"
      className={styles.home}
      style={CIRCLE}
    >
      MS
    </a>
  );
}

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  // true when a menu link was chosen; the browser follows the link itself
  const linkChosen = useRef(false);

  function handleCloseAutoFocus(event: Event) {
    const chosen = linkChosen.current;
    linkChosen.current = false;
    // Escape / Close button: focus returns to the trigger (default)
    if (chosen) event.preventDefault();
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <header className={styles.bar}>
        <HomeLink />
        <div className={styles.actions}>
          {PAGES_LIVE.drive && (
            <Link
              href="/#drive"
              className={styles.drive}
              style={{ height: "44px" }}
            >
              Drive mode
            </Link>
          )}
          <button
            type="button"
            aria-label="Toggle day and night theme"
            className={styles.round}
            style={CIRCLE}
            onClick={toggleTheme}
          >
            <span aria-hidden="true">◐</span>
          </button>
          <Dialog.Trigger asChild>
            <button
              type="button"
              aria-label="Open menu"
              className={styles.round}
              style={CIRCLE}
            >
              <HamburgerIcon />
            </button>
          </Dialog.Trigger>
        </div>
      </header>
      <Dialog.Portal>
        <Dialog.Content
          className={styles.dialog}
          aria-describedby={undefined}
          onCloseAutoFocus={handleCloseAutoFocus}
        >
          <Dialog.Title className={styles.sr}>Site menu</Dialog.Title>
          <div className={styles.top}>
            <Dialog.Close asChild>
              <a
                href={HOME_HREF}
                aria-label="Maanav Shah, home"
                onClick={() => {
                  linkChosen.current = true;
                }}
                className={styles.home}
                style={CIRCLE}
              >
                MS
              </a>
            </Dialog.Close>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close menu"
                className={styles.round}
                style={CIRCLE}
              >
                <CloseIcon />
              </button>
            </Dialog.Close>
          </div>
          <nav aria-label="Mobile" className={styles.list}>
            {VISIBLE_NAV_ITEMS.map((item) => (
              <Dialog.Close asChild key={item.id}>
                <a
                  href={item.href}
                  onClick={() => {
                    linkChosen.current = true;
                  }}
                  className={styles.item}
                  style={{ minHeight: "60px" }}
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true" className={styles.arrow}>
                    →
                  </span>
                </a>
              </Dialog.Close>
            ))}
          </nav>
          <div className={styles.bottom}>
            <a
              href={GITHUB_URL}
              aria-label="GitHub"
              className={styles.icon}
              style={{ height: "44px" }}
            >
              <GitHubIcon />
            </a>
            <a
              href={LINKEDIN_URL}
              aria-label="LinkedIn"
              className={styles.icon}
              style={{ height: "44px" }}
            >
              <LinkedInIcon />
            </a>
            <button
              type="button"
              aria-label="Toggle day and night theme"
              className={styles.icon}
              onClick={toggleTheme}
              style={{ height: "44px" }}
            >
              <span aria-hidden="true">◐</span>
            </button>
            {CV_URL === null ? (
              <button
                type="button"
                disabled
                title="CV coming soon"
                className={styles.cv}
                style={{ height: "52px" }}
              >
                [GET_CV]
              </button>
            ) : (
              <a href={CV_URL} className={styles.cv} style={{ height: "52px" }}>
                [GET_CV]
              </a>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
