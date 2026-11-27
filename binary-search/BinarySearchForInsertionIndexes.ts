export class BinarySearchForInsertionIndexes {
  search(
    array: Array<number>,
    searchedNumber: number,
    begin: number,
    end: number,
  ): number {
    let low = begin;
    let high = end;
    console.log("inside");

    while (low <= high) {
      let middleIndex = Math.floor((low + high) / 2);

      if (searchedNumber < array[middleIndex]) {
        high = middleIndex - 1;
      } else {
        low = middleIndex + 1;
      }
    }

    return low;
  }
}

const binarySearch = new BinarySearchForInsertionIndexes();
const array = [1, 4, 8, 10];
const index = binarySearch.search(array, 11, 0, array.length - 1); // 0(0), 3(1), 7(2),9(3),11(4)
console.log("Number is at index ", index);
