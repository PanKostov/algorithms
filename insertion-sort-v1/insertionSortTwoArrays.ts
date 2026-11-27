export class InsertionSortTwoArrays {
  sort(array: Array<number>): Array<number> {
    const array2: Array<number> = [];

    for (let i = 0; i < array.length; i++) {
      let j = 0;

      while (j <= array2.length) {
        if (j == array2.length) {
          array2.push(array[i]);
          break;
        }
        if (array[i] < array2[j]) {
          array2.push(0);
          for (let k = array2.length - 1; k > j; k--) {
            array2[k] = array2[k - 1];
          }

          array2[j] = array[i];
          break;
        }
        j++;
      }
    }

    return array2;
  }
}

const insertionSort = new InsertionSortTwoArrays();
const array = [5, 3, 8, 4, 2];

const newArray = insertionSort.sort(array);

console.log("New Array ", newArray);
console.log("Array ", array);
