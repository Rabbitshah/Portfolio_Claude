"use client";

// The bar on phones and tablets: icons, and the current one opens to show its name.
// Modelled on the Expandable Tabs component by victorwelander on 21st.dev.
import { useState } from "react";
import Link from "next/link";
import {
  Award,
  Briefcase,
  FlaskConical,
  FolderKanban,
  House,
  Mail,
  User,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PullCord } from "@/components/PullCord/PullCord";
import { VISIBLE_NAV_ITEMS } from "@/components/SiteNav/navItems";
import type { NavId } from "@/components/SiteNav/navItems";
import { useCurrentSection } from "@/components/SiteNav/useCurrentSection";
import styles from "./MobileMenu.module.css";

// Short names, so the open tab fits a 390px phone.
const TABS: Record<NavId, { name: string; icon: LucideIcon }> = {
  about: { name: "About", icon: User },
  experience: { name: "Work", icon: Briefcase },
  projects: { name: "Projects", icon: FolderKanban },
  research: { name: "Research", icon: FlaskConical },
  certifications: { name: "Certs", icon: Award },
  skills: { name: "Skills", icon: Wrench },
  contact: { name: "Contact", icon: Mail },
};

export function MobileMenu() {
  const current = useCurrentSection();
  // The tapped tab opens at once; scrolling then takes over.
  const [tapped, setTapped] = useState<{ id: NavId; at?: NavId }>();
  const open = tapped && tapped.at === current ? tapped.id : current;

  return (
    <header className={styles.bar}>
      <nav aria-label="Mobile" className={styles.tabs}>
        <Link
          href="/#top"
          aria-label="Maanav Shah, home"
          className={styles.tab}
          data-open={open === undefined || undefined}
        >
          <House size={18} aria-hidden="true" />
          {open === undefined && <span className={styles.name}>Home</span>}
        </Link>
        <span aria-hidden="true" className={styles.separator} />
        {VISIBLE_NAV_ITEMS.map((item) => {
          const { name, icon: Icon } = TABS[item.id];
          const selected = open === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-label={name}
              aria-current={selected ? "page" : undefined}
              className={styles.tab}
              data-open={selected || undefined}
              onClick={() => setTapped({ id: item.id, at: current })}
            >
              <Icon size={18} aria-hidden="true" />
              {selected && <span className={styles.name}>{name}</span>}
            </Link>
          );
        })}
      </nav>
      <PullCord />
    </header>
  );
}
