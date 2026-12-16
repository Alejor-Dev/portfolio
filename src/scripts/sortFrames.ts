export function sortFrames(input: number[], method: string) {
  const list = [...input];
  let comparisons = 0,
    swaps = 0;
  const frames = [
    { list: [...list], comparisons, swaps, a: -1, b: -1, action: "ready" },
  ];
  function record(a: number, b: number, action: string) {
    frames.push({ list: [...list], comparisons, swaps, a, b, action });
  }
  function greater(a: number, b: number) {
    comparisons++;
    record(a, b, "compare");
    return list[a] > list[b];
  }
  function swap(a: number, b: number) {
    [list[a], list[b]] = [list[b], list[a]];
    swaps++;
    record(a, b, "swap");
  }
  for (let i = 0; i < list.length - 1; i++) {
    if (method === "selection") {
      let min = i;
      for (let j = i + 1; j < list.length; j++) if (greater(min, j)) min = j;
      if (min !== i) swap(i, min);
    } else if (method === "insertion") {
      for (let j = i + 1; j > 0 && greater(j - 1, j); j--) swap(j - 1, j);
    } else {
      const before = swaps;
      for (let j = 0; j < list.length - i - 1; j++)
        if (greater(j, j + 1)) swap(j, j + 1);
      if (swaps === before) break;
    }
  }
  record(-1, -1, "done");
  return frames;
}
