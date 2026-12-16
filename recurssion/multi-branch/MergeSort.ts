export class MergeSort {
  sort(array: number[]) {}

  merge1(sortedArrayOne: number[], sortedArrayTwo: number[]): number[] {
    const mergedArray: number[] = [];

    let i = 0;
    let j = 0;
    let k = 0;

    while (true) {
      console.log(
        `One Is ${sortedArrayOne[i]} is smaller than ${sortedArrayTwo[j]}, i ${i}, j ${j}`,
      );

      while (sortedArrayOne[i] < sortedArrayTwo[j]) {
        console.log(
          `One ${sortedArrayOne[i]} is smaller than ${sortedArrayTwo[j]}, i ${i}, j ${j}`,
        );
        mergedArray[k++] = sortedArrayOne[i++];
      }

      if (i > sortedArrayOne.length - 1) {
        while (j <= sortedArrayTwo.length - 1) {
          mergedArray[k++] = sortedArrayTwo[j++];
        }
        break;
      }

      console.log(
        `Two Is ${sortedArrayTwo[j]} is smaller than ${sortedArrayOne[i]}, i ${i}, j ${j}`,
      );
      while (sortedArrayTwo[j] <= sortedArrayOne[i]) {
        console.log(
          `Two ${sortedArrayTwo[j]} is smaller than ${sortedArrayOne[i]}, i ${i}, j ${j}`,
        );
        mergedArray[k++] = sortedArrayTwo[j++];
      }

      if (j > sortedArrayTwo.length - 1) {
        console.log("Here");
        while (i <= sortedArrayOne.length - 1) {
          mergedArray[k++] = sortedArrayOne[i++];
        }
        break;
      }

      console.log(`j and i are ${j} and ${i}`);
    }

    return mergedArray;
  }

  merge2(sortedArrayOne: number[], sortedArrayTwo: number[]): number[] {
    const mergedArray: number[] = [];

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
    const mergedArray: number[] = [];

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

const mergeSort = new MergeSort();
console.log(mergeSort.merge1([1, 2, 3, 10, 12, 15], [4, 5, 6, 14]));

const array = [5, 3, 8, 4, 2];

//console.log(mergeSort.sort(array)); // [2, 3, 4, 5, 8]
