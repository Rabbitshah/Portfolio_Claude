import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { certifications } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { Certifications } from "./Certifications";

afterEach(cleanup);

it("shows the canvas heading copy", () => {
  const { container } = render(<Certifications />);
  const h2 = screen.getByRole("heading", { level: 2 });
  expect(h2.textContent).toBe("Proof, on paper.");
  expect(h2.querySelector("span")?.textContent).toBe("on paper.");
  expect(container.textContent).toContain("05 / Certifications");
  expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
});

it("has no links to break (the section holds none)", () => {
  const { container } = render(<Certifications />);
  for (const link of Array.from(container.querySelectorAll("a"))) {
    expect(link.getAttribute("href")).toBeTruthy();
  }
  expect(container.querySelector('a[href^="tel:"]')).toBeNull();
});

it("renders one li card per certification, in file order", () => {
  const { container } = render(<Certifications />);
  const list = container.querySelector("ul");
  const items = Array.from(container.querySelectorAll("ul > li"));
  expect(certifications).toHaveLength(5);
  expect(items).toHaveLength(certifications.length);
  expect(list?.children).toHaveLength(certifications.length);
  items.forEach((item, index) => {
    const cert = certifications[index];
    if (!cert) throw new Error("missing certification");
    const number = String(index + 1).padStart(2, "0");
    expect(item.querySelector("span")?.textContent).toBe(`CERT / ${number}`);
    expect(item.querySelector("h3")?.textContent).toBe(cert.title);
    const paragraphs = item.querySelectorAll("p");
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[1]?.textContent).toBe(cert.description);
    if (cert.issued) {
      expect(paragraphs[0]?.textContent).toBe(
        `${cert.issuer} · ${formatDate(cert.issued).toUpperCase()}`,
      );
    }
  });
});

it("writes the example meta line in the canvas form", () => {
  const { container } = render(<Certifications />);
  const meta = container.querySelector("ul > li p");
  expect(meta?.textContent).toBe("NPTEL · APR 2024");
});

it("shows only the issuer when the date is missing", () => {
  const { container } = render(<Certifications />);
  const index = certifications.findIndex((cert) => !cert.issued);
  const item = container.querySelectorAll("ul > li")[index];
  expect(item?.querySelector("p")?.textContent).toBe("Coursera");
  expect(container.textContent).not.toContain("[DATE TO ADD]");
});

it("never shows a phone number", () => {
  const { container } = render(<Certifications />);
  const text = container.textContent ?? "";
  expect(text).not.toMatch(/\+\d/);
  expect(text).not.toMatch(/\(\d{3}\)/);
  expect(text).not.toMatch(/\b\d{3}[ -]\d{3,4}[ -]\d{4}\b/);
  expect(text).not.toMatch(/\b\d{10}\b/);
  expect(container.querySelector('a[href^="tel:"]')).toBeNull();
});
