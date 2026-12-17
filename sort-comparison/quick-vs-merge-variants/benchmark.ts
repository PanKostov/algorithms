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

function mergeIndexes(array: number[], start: number, middle: number, end: number): number[] {
  const merged: number[] = [];
  let i = start;
  let j = middle;
  let k = 0;
  while (i <= middle - 1 && j <= end) {
    if (array[i] <= array[j]) merged[k++] = array[i++];
    else merged[k++] = array[j++];
  }
  while (j <= end) merged[k++] = array[j++];
  while (i <= middle - 1) merged[k++] = array[i++];
  let z = 0;
  for (let index = start; index <= end; index++) array[index] = merged[z++];
  return merged;
}

function sortIndexes(array: number[], start: number, end: number): number[] | undefined {
  if (end <= start) return array;
  const middle = Math.ceil((start + end) / 2);
  sortIndexes(array, start, middle - 1);
  sortIndexes(array, middle, end);
  mergeIndexes(array, start, middle, end);
}

function mergeSortIndexes(array: number[]): number[] {
  sortIndexes(array, 0, array.length - 1);
  return array;
}

function mergeSortSlice(array: number[]): number[] {
  if (array.length <= 1) return array;
  const middle = Math.floor(array.length / 2);
  const one = mergeSortSlice(array.slice(0, middle));
  const two = mergeSortSlice(array.slice(middle, array.length));
  const merged = new Array<number>(one.length + two.length);
  let i = 0, j = 0, k = 0;
  while (i < one.length && j < two.length) {
    if (one[i] <= two[j]) merged[k++] = one[i++];
    else merged[k++] = two[j++];
  }
  while (j < two.length) merged[k++] = two[j++];
  while (i < one.length) merged[k++] = one[i++];
  return merged;
}

function mergeSortBuffer(array: number[]): number[] {
  const buffer = new Array<number>(array.length);

  function sort(start: number, end: number): void {
    if (end <= start) return;
    const middle = Math.ceil((start + end) / 2);
    sort(start, middle - 1);
    sort(middle, end);

    let i = start, j = middle, k = start;
    while (i <= middle - 1 && j <= end) {
      if (array[i] <= array[j]) buffer[k++] = array[i++];
      else buffer[k++] = array[j++];
    }
    while (j <= end) buffer[k++] = array[j++];
    while (i <= middle - 1) buffer[k++] = array[i++];
    for (let index = start; index <= end; index++) array[index] = buffer[index];
  }

  sort(0, array.length - 1);
  return array;
}

let seed = 123456789;
function random(): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

function randomArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(random() * 1_000_000));
}

type Sorter = (array: number[]) => number[];
type Method = { name: string; sort: Sorter };
const methods: Method[] = [
  { name: "quick", sort: quickSort },
  { name: "indexes", sort: mergeSortIndexes },
  { name: "slice", sort: mergeSortSlice },
  { name: "buffer", sort: mergeSortBuffer },
];

function measure(method: Method, input: number[], expected: number[]): number {
  const copy = input.slice();
  const start = performance.now();
  const result = method.sort(copy);
  const elapsed = performance.now() - start;
  if (result.length !== expected.length || result.some((value, i) => value !== expected[i])) {
    throw new Error(`Неправилен резултат от ${method.name}`);
  }
  return elapsed;
}

for (const input of [[], [1], [2, 1], [3, 1, 3, 0, -1, 0]]) {
  const expected = input.slice().sort((a, b) => a - b);
  for (const method of methods) measure(method, input, expected);
}

for (let i = 0; i < 50; i++) {
  const input = randomArray(1000);
  for (const method of methods) method.sort(input.slice());
}

type Result = { size: number; trial: number; times: number[] };
const trials = 32;
const results: Result[] = [];
for (let size = 2000; size <= 10000; size += 1000) {
  for (let trial = 0; trial < trials; trial++) {
    const input = randomArray(size);
    const expected = input.slice().sort((a, b) => a - b);
    const times = new Array<number>(methods.length);
    for (let offset = 0; offset < methods.length; offset++) {
      const index = (trial + offset) % methods.length;
      times[index] = measure(methods[index], input, expected);
    }
    results.push({ size, trial: trial + 1, times });
  }
  console.log(`Измерени ${size} елемента (${trials} опита)`);
}

const outputDir = import.meta.dirname;
const headers = methods.map(method => `${method.name}_ms`);
const raw = [`size,trial,${headers.join(",")}`, ...results.map(result =>
  `${result.size},${result.trial},${result.times.map(time => time.toFixed(6)).join(",")}`,
)];
writeFileSync(join(outputDir, "raw-results.csv"), raw.join("\n") + "\n");

const averages = [`size,${headers.join(",")}`];
for (let size = 2000; size <= 10000; size += 1000) {
  const samples = results.filter(result => result.size === size);
  const values = methods.map((_, index) =>
    samples.reduce((sum, result) => sum + result.times[index], 0) / samples.length,
  );
  averages.push(`${size},${values.map(value => value.toFixed(6)).join(",")}`);
}
writeFileSync(join(outputDir, "averages.csv"), averages.join("\n") + "\n");
console.log("Записани са raw-results.csv и averages.csv");
