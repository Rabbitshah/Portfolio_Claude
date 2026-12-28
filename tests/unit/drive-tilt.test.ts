import { describe, expect, it } from "vitest";
import { steerFromTilt } from "@/lib/drive/tilt";

describe("steerFromTilt", () => {
  it("is zero when the phone is level", () => {
    expect(steerFromTilt(0, 0, 0)).toBe(0);
    expect(steerFromTilt(1, 1, 90)).toBe(0);
  });

  it("steers right when the right edge of the screen drops", () => {
    expect(steerFromTilt(0, 30, 0)).toBeCloseTo(1);
    expect(steerFromTilt(30, 0, 90)).toBeCloseTo(1);
    expect(steerFromTilt(-30, 0, 270)).toBeCloseTo(1);
    expect(steerFromTilt(-30, 0, -90)).toBeCloseTo(1);
    expect(steerFromTilt(0, -30, 180)).toBeCloseTo(1);
  });

  it("never goes past full lock", () => {
    expect(steerFromTilt(0, -80, 0)).toBe(-1);
  });
});
