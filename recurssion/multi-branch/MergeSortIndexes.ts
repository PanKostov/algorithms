export class MergeSortIndexes {
  sort(array: number[], start: number, end: number) {
    console.log(`Array from index ${start} to index ${end} - ${array}`);
    if (end <= start) {
      return array;
    }
    let middle = Math.ceil((start + end) / 2);

    this.sort(array, start, middle - 1);
    this.sort(array, middle, end);
    this.merge({
      array,
      start1: start,
      end1: middle - 1,
      start2: middle,
      end2: end,
    });
  }

  merge({
    array,
    start1,
    end1,
    start2,
    end2,
  }: {
    array: number[];
    start1: number;
    end1: number;
    start2: number;
    end2: number;
  }): number[] {
    const mergedArray = [];

    let i = start1;
    let j = start2;
    let k = 0;

    while (i <= end1 && j <= end2) {
      if (array[i] <= array[j]) {
        mergedArray[k++] = array[i++];
      } else {
        mergedArray[k++] = array[j++];
      }
    }

    while (j <= end2) {
      mergedArray[k++] = array[j++];
    }

    while (i <= end1) {
      mergedArray[k++] = array[i++];
    }

    console.log(`Merged array ${mergedArray}, start ${start1}, end ${end2}`);
    let z = 0;
    for (let i = start1; i <= end2; i++) {
      array[i] = mergedArray[z++];
    }
    console.log(`Array after ${array}`);
    return mergedArray;
  }
}

const mergeSort = new MergeSortIndexes();

const array = [9, 8, 2, 8, 0, 190, 62];
// const array = [2, 8, 9, 0, 8, 62, 190];
// let middle = Math.floor(array.length / 2);
// console.log(
//   mergeSort.merge({
//     array,
//     start1: 0,
//     end1: middle - 1,
//     start2: middle,
//     end2: array.length - 1,
//   }),
// );

console.log(mergeSort.sort(array, 0, array.length - 1)); // [2, 3, 4, 5, 8]
console.log("Here");
