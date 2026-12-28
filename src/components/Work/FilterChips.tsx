import type { Project } from "@/lib/content";
import styles from "./FilterChips.module.css";

export type ProjectCategory = NonNullable<Project["category"]>;

export type FilterValue = "All" | ProjectCategory;

export type Chip = {
  value: FilterValue;
  label: string;
  count: number;
};

type Props = {
  chips: Chip[];
  active: FilterValue;
  onSelect: (value: FilterValue) => void;
};

export function FilterChips({ chips, active, onSelect }: Props) {
  return (
    <div role="group" aria-label="Filter projects" className={styles.group}>
      {chips.map((chip) => (
        <button
          key={chip.value}
          type="button"
          aria-pressed={active === chip.value}
          className={styles.chip}
          onClick={() => onSelect(chip.value)}
        >
          {`${chip.label} · ${chip.count}`}
        </button>
      ))}
    </div>
  );
}
