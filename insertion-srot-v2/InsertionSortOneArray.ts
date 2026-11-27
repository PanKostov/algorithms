export class InsertionSortOneArray {
  sort(array: number[]): number[] {
    for (let i = 1; i < array.length; i++) {
      const numberToInsert = array[i];
      let j = i - 1;

      while (j >= 0 && array[j] > numberToInsert) {
        array[j + 1] = array[j];
        j--;
      }

      array[j + 1] = numberToInsert;
    }

    return array;
  }
}

const insertionSort = new InsertionSortOneArray();
const array = [5, 3, 8, 4, 2];

console.log(insertionSort.sort(array)); // [2, 3, 4, 5, 8]
