export class InsertionSortOneArray {
  sort(array: Array<number>): Array<number> {
    for (let i = 1; i < array.length; i++) {
      let j = 0;

      console.log(`Comparing j ${j} to length ${i}`);
      while (j < i) {
        console.log(
          `Before array working with number ${array[i]}`,
          JSON.stringify(array),
        );
        if (array[i] < array[j]) {
          const numberToInsert = array[i];
          console.log(`Will inert ${numberToInsert} at position ${j}`);
          for (let k = i; k > j; k--) {
            array[k] = array[k - 1];
          }

          array[j] = numberToInsert;
          break;
        }
        j++;
      }
      console.log(`After array `, JSON.stringify(array));
    }

    return array;
  }
}

const insertionSort = new InsertionSortOneArray();
const array = [5, 3, 8, 4, 2];

const newArray = insertionSort.sort(array);

console.log("New Array ", newArray);
console.log("Array ", array);
