export class MergeSort {
  sort(array: number[]): number[] {
    console.log(`Called with array ${array}`);
    if (array.length <= 1) {
      return array;
    }
    let middle = Math.floor(array.length / 2);
    console.log(`middle is ${middle}`);
    let array1 = array.slice(0, middle);
    console.log(`Calling left recursion with array ${array1}`);
    array1 = this.sort(array1);

    let array2 = array.slice(middle, array.length);
    console.log(`Calling right recursion with ${array2}`);
    array2 = this.sort(array2);
    const sortedArray = this.merge(array1, array2);

    console.log(`returing sorted array ${sortedArray}`);
    return sortedArray;
  }

  merge(sortedArrayOne: number[], sortedArrayTwo: number[]): number[] {
    const mergedArray = new Array<number>(
      sortedArrayOne.length + sortedArrayTwo.length,
    );

    let i = 0;
    let j = 0;
    let k = 0;

    while (i <= sortedArrayOne.length - 1 && j <= sortedArrayTwo.length - 1) {
      if (sortedArrayOne[i] <= sortedArrayTwo[j]) {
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
//console.log(mergeSort.merge1([1, 2, 3, 10, 12, 15], [4, 5, 6, 14]));

const array = [9, 8, 2, 8, 0, 190, 62];

console.log(mergeSort.sort(array)); // [2, 3, 4, 5, 8]
