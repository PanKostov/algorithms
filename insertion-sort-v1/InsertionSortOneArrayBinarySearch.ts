import { BinarySearchForInsertion } from "../binary-search/BinarySearchForInsertion";

export class InsertionSortOneArrayBinarySearch {
  sort(array: Array<number>): Array<number> {
    const binarySearch = new BinarySearchForInsertion();

    for (let i = 1; i < array.length; i++) {
      const arrayToSearch = [];
      for (let j = 0; j < i; j++) {
        arrayToSearch.push(array[j]);
      }

      console.log("Will search array ", JSON.stringify(arrayToSearch));
      const index = binarySearch.search(arrayToSearch, array[i]);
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

const insertionSort = new InsertionSortOneArrayBinarySearch();
const array = [5, 3, 8, 4, 2];

const newArray = insertionSort.sort(array);

console.log("New Array ", newArray);
console.log("Array ", array);
