export class QuickSort {
  sort({
    array,
    start = 0,
    end = array.length - 1,
  }: {
    array: number[];
    start?: number;
    end?: number;
  }) {
    console.log(`Borders from ${start} to ${end}`);
    if (start >= end) {
      console.log(`Hitting base case ${array} and ${array[start]}`);
      return array;
    }

    let i = start;
    let j = end;
    let pivotIndex = Math.floor((start + end) / 2);
    let pivot = array[pivotIndex];
    console.log(
      `The pivot is at index ${pivotIndex} and the pivot is ${pivot}`,
    );

    while (i <= j) {
      while (array[i] < pivot) {
        i++;
      }

      while (array[j] > pivot) {
        j--;
      }

      if (i <= j) {
        console.log(
          `Swapping ${array[i]} - index(${i}) with ${array[j]} - index(${j})`,
        );
        let temp = array[i];
        array[i] = array[j];
        array[j] = temp;
        i++;
        j--;
      }
    }

    console.log(`Calling left recursion`);
    this.sort({ array, start, end: j });
    console.log(`Izpluvane left`);

    console.log(`Callng right recursion`);
    this.sort({ array, start: i, end });
    console.log(`Izpluvane right`);

    console.log(`Returning array ${array}`);
    return array;
  }
}

const quickSort = new QuickSort();

const array = [9, 8, 2, 8, 0, 190, 62];

console.log(quickSort.sort({ array })); // [2, 3, 4, 5, 8]
