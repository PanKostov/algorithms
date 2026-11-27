import { BinarySearchForInsertionIndexes } from "../binary-search/BinarySearchForInsertionIndexes";

export class InsertionSortOneArrayBinarySearchIndexes {
  sort(array: number[]): number[] {
    const binarySearch = new BinarySearchForInsertionIndexes();

    for (let i = 1; i < array.length; i++) {
      const numberToInsert = array[i];

      if (numberToInsert >= array[i - 1]) {
        continue;
      }

      const index = binarySearch.search(array, numberToInsert, 0, i - 1);

      for (let j = i; j > index; j--) {
        array[j] = array[j - 1];
      }

      array[index] = numberToInsert;
    }

    return array;
  }
}
