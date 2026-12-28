import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { SiteNav } from "@/components/SiteNav/SiteNav";

const route = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.path }));

class FakeObserver {
  static live: FakeObserver[] = [];
  targets: Element[] = [];
  constructor(private callback: IntersectionObserverCallback) {
    FakeObserver.live.push(this);
  }
  observe(el: Element) {
    this.targets.push(el);
  }
  disconnect() {
    FakeObserver.live = FakeObserver.live.filter((o) => o !== this);
  }
  show() {
    const entries = this.targets.map((target) => ({
      target,
      isIntersecting: true,
    }));
    this.callback(
      entries as unknown as IntersectionObserverEntry[],
      this as unknown as IntersectionObserver,
    );
  }
}

// Points the mocked router at `path` and returns that page. The mock is set
// here, outside the component, because a render must not modify it.
function page(path: string) {
  route.path = path;
  return <Page path={path} />;
}

function Page({ path }: { path: string }) {
  return (
    <>
      <SiteNav />
      {path === "/" ? <section key="about" id="about" /> : null}
    </>
  );
}

const scrollIntoBand = () =>
  act(() => FakeObserver.live.forEach((o) => o.show()));

const current = () =>
  Array.from(document.querySelectorAll('[aria-current="page"]')).map(
    (el) => el.textContent,
  );

beforeEach(() => {
  FakeObserver.live = [];
  vi.stubGlobal("IntersectionObserver", FakeObserver);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("SiteNav section highlight across route changes", () => {
  it("observes the sections after navigating to the home page", () => {
    const { rerender } = render(page("/drive"));
    expect(current()).toEqual([]);
    rerender(page("/"));
    scrollIntoBand();
    expect(current()).toEqual(["ABOUT"]);
  });

  it("drops the highlight after leaving the home page", () => {
    const { rerender } = render(page("/"));
    scrollIntoBand();
    expect(current()).toEqual(["ABOUT"]);
    rerender(page("/drive"));
    expect(current()).toEqual([]);
  });

  it("does not reuse an old highlight on return, until seen again", () => {
    const { rerender } = render(page("/"));
    scrollIntoBand();
    rerender(page("/drive"));
    rerender(page("/"));
    expect(current()).toEqual([]);
    scrollIntoBand();
    expect(current()).toEqual(["ABOUT"]);
  });
});
