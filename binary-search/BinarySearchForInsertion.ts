export class BinarySearchForInsertion {
  search(array: Array<number>, searchedNumber: number): number {
    let low = 0;
    let high = array.length - 1;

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

const binarySearch = new BinarySearchForInsertion();
const array = [1, 4, 8, 10];
const index = binarySearch.search(array, 11); // 0(0), 3(1), 7(2),9(3),11(4)
console.log("Number is at index ", index);
