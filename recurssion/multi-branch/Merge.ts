export class Merge {
  merge1(sortedArrayOne: number[], sortedArrayTwo: number[]): number[] {
    const mergedArray: number[] = new Array(
      sortedArrayOne.length + sortedArrayTwo.length,
    );
    let i = 0;
    let j = 0;
    let k = 0;

    while (true) {
      while (
        i < sortedArrayOne.length &&
        sortedArrayOne[i] < sortedArrayTwo[j]
      ) {
        mergedArray[k++] = sortedArrayOne[i++];
      }

      if (i > sortedArrayOne.length - 1) {
        while (j <= sortedArrayTwo.length - 1) {
          mergedArray[k++] = sortedArrayTwo[j++];
        }
        break;
      }

      while (
        j < sortedArrayTwo.length &&
        sortedArrayTwo[j] <= sortedArrayOne[i]
      ) {
        mergedArray[k++] = sortedArrayTwo[j++];
      }

      if (j > sortedArrayTwo.length - 1) {
        while (i <= sortedArrayOne.length - 1) {
          mergedArray[k++] = sortedArrayOne[i++];
        }
        break;
      }
    }

    return mergedArray;
  }

  merge2(sortedArrayOne: number[], sortedArrayTwo: number[]): number[] {
    const mergedArray: number[] = new Array(
      sortedArrayOne.length + sortedArrayTwo.length,
    );
    let i = 0;
    let j = 0;
    let k = 0;

    while (i <= sortedArrayOne.length - 1 && j <= sortedArrayTwo.length - 1) {
      while (sortedArrayOne[i] < sortedArrayTwo[j]) {
        mergedArray[k++] = sortedArrayOne[i++];
      }

      while (sortedArrayTwo[j] <= sortedArrayOne[i]) {
        mergedArray[k++] = sortedArrayTwo[j++];
      }
    }

    while (j <= sortedArrayTwo.length - 1) {
      mergedArray[k++] = sortedArrayTwo[j++];
    }

    while (i <= sortedArrayOne.length - 1) {
      mergedArray[k++] = sortedArrayOne[i++];
    }

    return mergedArray;
  }

  merge3(sortedArrayOne: number[], sortedArrayTwo: number[]): number[] {
    const mergedArray: number[] = new Array(
      sortedArrayOne.length + sortedArrayTwo.length,
    );
    let i = 0;
    let j = 0;
    let k = 0;

    while (i <= sortedArrayOne.length - 1 && j <= sortedArrayTwo.length - 1) {
      if (sortedArrayOne[i] < sortedArrayTwo[j]) {
        mergedArray[k++] = sortedArrayOne[i++];
      } else {
        mergedArray[k++] = sortedArrayTwo[j++];
      }
    }

    while (j <= sortedArrayTwo.length - 1) {
      mergedArray[k++] = sortedArrayTwo[j++];
    }

    while (i <= sortedArrayOne.length - 1) {
      mergedArray[k++] = sortedArrayOne[i++];
    }

    return mergedArray;
  }
}

const merge = new Merge();
const attempts = 100000;
const warmupAttempts = 10;

function randomSortedArray(size: number): number[] {
  return Array.from({ length: size }, () =>
    Math.floor(Math.random() * 1_000_000),
  ).sort((a, b) => a - b);
}

for (let size = 2_000; size <= 10_000; size += 2_000) {
  const sortedArrayOne = randomSortedArray(size);
  const sortedArrayTwo = randomSortedArray(size);
  const methods = [
    { name: "merge3", run: () => merge.merge3(sortedArrayOne, sortedArrayTwo) },
    { name: "merge2", run: () => merge.merge2(sortedArrayOne, sortedArrayTwo) },
    { name: "merge1", run: () => merge.merge1(sortedArrayOne, sortedArrayTwo) },
  ];

  console.log(`\n${size} elements in each array (${attempts} attempts):`);

  for (const method of methods) {
    for (let i = 0; i < warmupAttempts; i++) {
      method.run();
    }

    const start = performance.now();
    for (let i = 0; i < attempts; i++) {
      method.run();
    }
    const elapsed = performance.now() - start;

    console.log(`${method.name} average: ${elapsed / attempts} ms`);
  }
}
