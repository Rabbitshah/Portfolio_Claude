import { describe, expect, it } from "vitest";
import { createCar, step, TRACKS } from "@/lib/drive/engine";

const none = { up: false, down: false, left: false, right: false };
const gas = { ...none, up: true };
const oval = TRACKS[0]!;

describe("TRACKS", () => {
  it("builds the three canvas tracks", () => {
    expect(TRACKS.map((t) => [t.id, t.name, t.level, t.width, t.max])).toEqual([
      ["oval", "Rookie Oval", "easy", 96, 6.2],
      ["hairpin", "Hairpin GP", "medium", 74, 6.8],
      ["esses", "The Esses", "hard", 60, 7.2],
    ]);
    expect(TRACKS.map((t) => t.path.length)).toEqual([192, 288, 288]);
    for (const track of TRACKS) {
      expect(track.seg).toHaveLength(track.path.length);
      expect(track.total).toBeCloseTo(track.seg.reduce((a, b) => a + b, 0));
    }
  });
});

describe("createCar", () => {
  it("puts a stopped car on the start line, facing along the track", () => {
    const [a, b] = [oval.path[0]!, oval.path[1]!];
    expect(createCar(oval)).toEqual({
      x: 0.15 * 960,
      y: 0.5 * 600,
      ang: Math.atan2(b[1] - a[1], b[0] - a[0]),
      v: 0,
      idx: 0,
      dist: 0,
      laps: 0,
      top: 0,
      crashed: false,
    });
  });
});

describe("step", () => {
  it("accelerates with drag and leaves the old car untouched", () => {
    const car = createCar(oval);
    const next = step(car, oval, gas, 1);
    expect(next.v).toBeCloseTo(0.13 * 0.985);
    expect(next.top).toBeCloseTo(next.v);
    expect(car).toEqual(createCar(oval));
  });

  it("limits reverse and forward speed", () => {
    const car = createCar(oval);
    expect(step({ ...car, v: -2 }, oval, { ...none, down: true }, 1).v).toBe(
      -2,
    );
    expect(step({ ...car, v: 50 }, oval, none, 1).v).toBe(oval.max);
  });

  it("steers only while moving", () => {
    const car = createCar(oval);
    const right = { ...none, right: true };
    expect(step(car, oval, right, 1).ang).toBe(car.ang);
    expect(step({ ...car, v: 4 }, oval, right, 1).ang).toBeCloseTo(
      car.ang + 0.055,
    );
  });

  it("counts a lap and the distance when following the centre line", () => {
    let car = createCar(oval);
    for (let n = 0; n < 2000 && car.laps === 0; n++) {
      const [x, y] = oval.path[(car.idx + 6) % oval.path.length]!;
      const ang = Math.atan2(y - car.y, x - car.x);
      car = step({ ...car, ang, v: 3 }, oval, none, 1);
    }
    expect(car.crashed).toBe(false);
    expect(car.laps).toBe(1);
    expect(Math.abs(car.dist - oval.total)).toBeLessThan(30);
  });

  // Puts the car on a point of the centre line and takes one tiny step there.
  const moveTo = (car: ReturnType<typeof createCar>, index: number) => {
    const [x, y] = oval.path[(index + oval.path.length) % oval.path.length]!;
    return step({ ...car, x, y, v: 0 }, oval, none, 1);
  };

  it("adds no lap for idling on the start line and then driving", () => {
    let car = createCar(oval);
    for (let n = 0; n < 10; n++) car = step(car, oval, none, 1);
    for (let n = 0; n < 20; n++) car = step(car, oval, gas, 1);
    expect(car.crashed).toBe(false);
    expect(car.idx).toBeGreaterThan(0);
    expect(car.idx).toBeLessThan(oval.path.length / 2);
    expect(car.laps).toBe(0);
  });

  it("adds no lap for reversing over the line and returning", () => {
    let car = createCar(oval);
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i >= -10; i -= 2) car = moveTo(car, i);
      for (let i = -10; i <= 10; i += 2) car = moveTo(car, i);
    }
    expect(car.crashed).toBe(false);
    expect(car.laps).toBe(0);
  });

  it("crashes at the wall and then stays put", () => {
    let car = createCar(oval);
    car = { ...car, ang: car.ang + Math.PI / 2 };
    for (let n = 0; n < 200 && !car.crashed; n++) {
      car = step(car, oval, gas, 1);
    }
    expect(car.crashed).toBe(true);
    expect(step(car, oval, gas, 1)).toEqual(car);
  });

  it("ignores a bad time step and caps a long one", () => {
    const car = { ...createCar(oval), v: 3 };
    for (const dt of [NaN, Infinity, -1, 0]) {
      expect(step(car, oval, gas, dt)).toEqual(car);
    }
    expect(step(car, oval, gas, 500)).toEqual(step(car, oval, gas, 3));
  });
});
