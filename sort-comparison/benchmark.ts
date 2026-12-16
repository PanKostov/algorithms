import { writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { join } from "node:path";

// Използва явен стек, за да не препълни рекурсивния стек при нареден вход.
// Опорният елемент винаги е най-левият в текущия дял.
export function quickSort(array: number[]): number[] {
  const stack: [number, number][] = [[0, array.length - 1]];
  while (stack.length > 0) {
    const [left, right] = stack.pop()!;
    if (left >= right) continue;

    const pivot = array[left];
    let pivotPosition = left;
    for (let i = left + 1; i <= right; i++) {
      if (array[i] < pivot) {
        pivotPosition++;
        [array[pivotPosition], array[i]] = [array[i], array[pivotPosition]];
      }
    }
    [array[left], array[pivotPosition]] = [array[pivotPosition], array[left]];
    if (left < pivotPosition - 1) stack.push([left, pivotPosition - 1]);
    if (pivotPosition + 1 < right) stack.push([pivotPosition + 1, right]);
  }
  return array;
}

export function selectionSort(array: number[]): number[] {
  for (let i = 0; i < array.length - 1; i++) {
    let minIndex = i;
    for (let j = i + 1; j < array.length; j++) {
      if (array[j] < array[minIndex]) minIndex = j;
    }
    if (minIndex !== i) {
      [array[i], array[minIndex]] = [array[minIndex], array[i]];
    }
  }
  return array;
}

// Детерминистичен генератор: позволява повторение на експеримента.
let seed = 123456789;
function random(): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

function randomArray(size: number): number[] {
  // Различни случайни стойности, разбъркани с Fisher–Yates.
  const array = Array.from({ length: size }, (_, i) => i * 3 + Math.floor(random() * 3));
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

type Sorter = (array: number[]) => number[];
type Result = { input: string; size: number; trial: number; quickMs: number; selectionMs: number };

function measure(sort: Sorter, source: number[], expected: number[]): number {
  const array = source.slice(); // Копирането не влиза в измереното време.
  const start = performance.now();
  sort(array);
  const elapsed = performance.now() - start;
  if (array.length !== expected.length || array.some((value, i) => value !== expected[i])) {
    throw new Error("Алгоритъмът върна неправилно сортиран масив");
  }
  return elapsed;
}

const trials = 5;
const rows: Result[] = [];

// Загряване на двата алгоритъма преди измерванията.
for (let i = 0; i < 20; i++) {
  const input = randomArray(300);
  quickSort(input.slice());
  selectionSort(input.slice());
}

for (let size = 2000; size <= 10000; size += 1000) {
  for (let trial = 1; trial <= trials; trial++) {
    const randomInput = randomArray(size);
    const sortedInput = randomInput.slice().sort((a, b) => a - b);
    for (const [input, source] of [["random", randomInput], ["sorted", sortedInput]] as const) {
      let quickMs: number;
      let selectionMs: number;
      // Редът се редува между опитите, за да се намали влиянието му.
      if (trial % 2 === 1) {
        quickMs = measure(quickSort, source, sortedInput);
        selectionMs = measure(selectionSort, source, sortedInput);
      } else {
        selectionMs = measure(selectionSort, source, sortedInput);
        quickMs = measure(quickSort, source, sortedInput);
      }
      rows.push({ input, size, trial, quickMs, selectionMs });
    }
  }
  console.log(`Измерени ${size} елемента (${trials} опита за всеки вход)`);
}

const outputDir = import.meta.dirname;
const raw = ["input,size,trial,quick_ms,selection_ms", ...rows.map(r =>
  `${r.input},${r.size},${r.trial},${r.quickMs.toFixed(6)},${r.selectionMs.toFixed(6)}`,
)].join("\n") + "\n";
writeFileSync(join(outputDir, "raw-results.csv"), raw);

const lines = ["input,size,quick_average_ms,selection_average_ms"];
for (const input of ["random", "sorted"]) {
  for (let size = 2000; size <= 10000; size += 1000) {
    const samples = rows.filter(r => r.input === input && r.size === size);
    const quick = samples.reduce((sum, r) => sum + r.quickMs, 0) / samples.length;
    const selection = samples.reduce((sum, r) => sum + r.selectionMs, 0) / samples.length;
    lines.push(`${input},${size},${quick.toFixed(6)},${selection.toFixed(6)}`);
  }
}
writeFileSync(join(outputDir, "averages.csv"), lines.join("\n") + "\n");
console.log("Записани са raw-results.csv и averages.csv");
