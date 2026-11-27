import { BinarySearchForInsertionIndexes } from "../binary-search/BinarySearchForInsertionIndexes";

export class InsertionSortOneArrayBinarySearchIndexes {
  sort(array: Array<number>): Array<number> {
    console.log("Here");
    const binarySearch = new BinarySearchForInsertionIndexes();
    console.log("Here");
    for (let i = 1; i < array.length; i++) {
      console.log(`Will search array from 0 to ${i}`, JSON.stringify(array));
      const index = binarySearch.search(array, array[i], 0, i - 1);
      const numberToInsert = array[i];
      for (let k = i; k > index; k--) {
        array[k] = array[k - 1];
      }
      array[index] = numberToInsert;
      console.log(`After array `, JSON.stringify(array));
    }

    return array;
  }
}

const insertionSort = new InsertionSortOneArrayBinarySearchIndexes();
const array = [5, 3, 8, 4, 2];

const newArray = insertionSort.sort(array);

console.log("New Array ", newArray);
console.log("Array ", array);
