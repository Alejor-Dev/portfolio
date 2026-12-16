import assert from "node:assert/strict";
import { sortFrames } from "../src/scripts/sortFrames.ts";

for (const method of ["bubble", "selection", "insertion"]) {
  for (const values of [
    [],
    [1],
    [3, 1, 2, 1],
    [1, 2, 3, 4],
    [5, 4, 3, 2, 1],
    [8, 3, 11, 6, 2, 10, 4, 12, 7, 1, 9, 5],
  ]) {
    const current = [...values];
    const frames = sortFrames(values, method);
    let comparisons = 0,
      swaps = 0;
    for (const frame of frames) {
      const { a, b, action } = frame;
      if (action === "compare") comparisons++;
      if (action === "swap") {
        [current[a], current[b]] = [current[b], current[a]];
        swaps++;
      }
      assert.deepEqual(frame.list, current);
      assert.equal(frame.comparisons, comparisons);
      assert.equal(frame.swaps, swaps);
    }
    assert.equal(frames.at(-1).action, "done");
    assert.deepEqual(
      current,
      [...values].sort((a, b) => a - b),
    );
    assert.deepEqual(values, frames[0].list);
  }
}
console.log("Verified sorting frames and counters for all three methods.");
