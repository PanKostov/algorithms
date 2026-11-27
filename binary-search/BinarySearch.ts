export class BinarySearch {
  search(array: Array<number>, searchedNumber: number): number {
    let low = 0;
    let high = array.length - 1;

    while (low <= high) {
      let middleIndex = Math.floor((low + high) / 2);
      console.log(`low ${low}, high ${high}`);

      if (searchedNumber === array[middleIndex]) {
        return middleIndex;
      }

      if (searchedNumber < array[middleIndex]) {
        high = middleIndex - 1;
      }

      if (searchedNumber > array[middleIndex]) {
        low = middleIndex + 1;
      }
    }

    return -1;
  }
}

const binarySearch = new BinarySearch();
const array = [1, 2, 5, 9, 11, 13];
const index = binarySearch.search(array, 9);
console.log("Number is at index ", index);
