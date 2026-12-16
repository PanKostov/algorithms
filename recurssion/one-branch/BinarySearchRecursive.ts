class BinarySearchRecursive {
  search({
    array,
    searchedNumber,
    begin,
    end,
  }: {
    array: Array<number>;
    searchedNumber: number;
    begin: number;
    end: number;
  }): number {
    if (begin > end) {
      return -1;
    }

    let middleIndex = Math.floor((begin + end) / 2);
    console.log(
      `Calling array ${JSON.stringify(array)} to search ${searchedNumber} and middleIndex ${middleIndex} and  low ${begin} and high ${end}`,
    );

    if (array[middleIndex] === searchedNumber) {
      return middleIndex;
    } else if (searchedNumber < array[middleIndex]) {
      return this.search({
        array,
        searchedNumber,
        begin,
        end: middleIndex - 1,
      });
    } else //(searchedNumber > array[middleIndex])
    {
      return this.search({
        array,
        searchedNumber,
        begin: middleIndex + 1,
        end,
      });
    }
  }
}

const binarySearchRecursive = new BinarySearchRecursive();
const array = [1, 3, 5, 9, 11, 13];
const index = binarySearchRecursive.search({
  array,
  searchedNumber: 2,
  begin: 0,
  end: array.length - 1,
});
console.log("Number is at index ", index);
