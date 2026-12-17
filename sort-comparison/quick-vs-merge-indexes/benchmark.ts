import { writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { join } from "node:path";

function quickSort(array: number[], start = 0, end = array.length - 1): number[] {
  if (start >= end) return array;

  let i = start;
  let j = end;
  const pivot = array[Math.floor((start + end) / 2)];

  while (i <= j) {
    while (array[i] < pivot) i++;
    while (array[j] > pivot) j--;
    if (i <= j) {
      const temp = array[i];
      array[i] = array[j];
      array[j] = temp;
      i++;
      j--;
    }
  }

  quickSort(array, start, j);
  quickSort(array, i, end);
  return array;
}

function merge(array: number[], start1: number, end1: number, start2: number, end2: number): number[] {
  const mergedArray: number[] = [];
  let i = start1;
  let j = start2;
  let k = 0;

  while (i <= end1 && j <= end2) {
    if (array[i] <= array[j]) mergedArray[k++] = array[i++];
    else mergedArray[k++] = array[j++];
  }
  while (j <= end2) mergedArray[k++] = array[j++];
  while (i <= end1) mergedArray[k++] = array[i++];

  let z = 0;
  for (let index = start1; index <= end2; index++) {
    array[index] = mergedArray[z++];
  }
  return mergedArray;
}

function mergeSortIndexes(array: number[], start = 0, end = array.length - 1): number[] | undefined {
  if (end <= start) return array;

  const middle = Math.ceil((start + end) / 2);
  mergeSortIndexes(array, start, middle - 1);
  mergeSortIndexes(array, middle, end);
  merge(array, start, middle - 1, middle, end);
}

let seed = 123456789;
function random(): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

function randomArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(random() * 1_000_000));
}

type Sorter = (array: number[]) => number[] | undefined;
type Result = { size: number; trial: number; quickMs: number; mergeMs: number };

function measure(sort: Sorter, input: number[], expected: number[]): number {
  const copy = input.slice();
  const start = performance.now();
  sort(copy);
  const elapsed = performance.now() - start;
  if (copy.length !== expected.length || copy.some((value, i) => value !== expected[i])) {
    throw new Error("Резултатът от сортирането е неправилен");
  }
  return elapsed;
}

for (const input of [[], [1], [2, 1], [3, 1, 3, 0, -1, 0]]) {
  const expected = input.slice().sort((a, b) => a - b);
  measure(quickSort, input, expected);
  measure(mergeSortIndexes, input, expected);
}

for (let i = 0; i < 50; i++) {
  const input = randomArray(1000);
  quickSort(input.slice());
  mergeSortIndexes(input.slice());
}

const trials = 30;
const rows: Result[] = [];
for (let size = 2000; size <= 10000; size += 1000) {
  for (let trial = 1; trial <= trials; trial++) {
    const input = randomArray(size);
    const expected = input.slice().sort((a, b) => a - b);
    let quickMs: number;
    let mergeMs: number;

    if (trial % 2 === 1) {
      quickMs = measure(quickSort, input, expected);
      mergeMs = measure(mergeSortIndexes, input, expected);
    } else {
      mergeMs = measure(mergeSortIndexes, input, expected);
      quickMs = measure(quickSort, input, expected);
    }
    rows.push({ size, trial, quickMs, mergeMs });
  }
  console.log(`Измерени ${size} елемента (${trials} опита)`);
}

const outputDir = import.meta.dirname;
const raw = ["size,trial,quick_ms,merge_ms", ...rows.map(r =>
  `${r.size},${r.trial},${r.quickMs.toFixed(6)},${r.mergeMs.toFixed(6)}`,
)];
writeFileSync(join(outputDir, "raw-results.csv"), raw.join("\n") + "\n");

const averages = ["size,quick_average_ms,merge_average_ms"];
for (let size = 2000; size <= 10000; size += 1000) {
  const samples = rows.filter(r => r.size === size);
  const quick = samples.reduce((sum, r) => sum + r.quickMs, 0) / samples.length;
  const merge = samples.reduce((sum, r) => sum + r.mergeMs, 0) / samples.length;
  averages.push(`${size},${quick.toFixed(6)},${merge.toFixed(6)}`);
}
writeFileSync(join(outputDir, "averages.csv"), averages.join("\n") + "\n");
console.log("Записани са raw-results.csv и averages.csv");
