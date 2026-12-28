import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ReplaySlider } from "@/components/Research/ReplaySlider";

afterEach(cleanup);

describe("replay slider value text", () => {
  it("starts at later generations", () => {
    render(<ReplaySlider />);
    expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toBe(
      "later generations",
    );
  });

  it("follows the half of the range on change", () => {
    render(<ReplaySlider />);
    const slider = screen.getByRole("slider");
    const textAt = (value: string) => {
      fireEvent.change(slider, { target: { value } });
      return slider.getAttribute("aria-valuetext");
    };

    expect(textAt("1")).toBe("early generations");
    expect(textAt("26")).toBe("later generations");
    expect(textAt("25")).toBe("early generations");
    expect(textAt("50")).toBe("later generations");
  });
});
