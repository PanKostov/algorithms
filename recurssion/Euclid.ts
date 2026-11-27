let result = 0;
let potavane = 0;
let izpluvane = 0;

export class Euclid {
  findGCD(a: number, b: number): number {
    if (b > a || b < 0) {
      throw Error();
    }

    let remainder = a % b; // 48 % 18 = 12
    while (remainder > 0) {
      a = b; // a = 18, a = 12,
      b = remainder; // b = 12, b = 6
      remainder = a % b; //18 % 12 = 6, 6 % 2  = 0
    }

    return b;
  }

  findGCDRecurs(a: number, b: number): number {
    if (b > a || b < 0) {
      throw Error();
    }

    let remainder = a % b;

    if (remainder === 0) {
      return b;
    }

    return this.findGCDRecurs(b, remainder);
  }

  findGCDRecursWithMetrics(a: number, b: number): void {
    // console.log(`Calling with ${a} and ${b}`);
    if (b > a || b < 0) {
      throw Error();
    }

    let remainder = a % b;

    if (remainder === 0) {
      //console.log(`Base case ${b}`);
      result = b;
    } else {
      //console.log(`Potava ${b} and ${remainder}`);
      // potavane++;
      this.findGCDRecursWithMetrics(b, remainder);
      //console.log(`Izpluva ${a} and ${b}`);
      // izpluvane++;
    }
  }
}

const euclid = new Euclid();
const a = 832040;
const b = 514229;
const attempts = 1_000_000;

let start = performance.now();
for (let i = 0; i < attempts; i++) {
  euclid.findGCD(a, b);
}
let elapsed = performance.now() - start;
console.log(`findGCD average: ${elapsed / attempts} ms`);

start = performance.now();
for (let i = 0; i < attempts; i++) {
  euclid.findGCDRecurs(a, b);
}
elapsed = performance.now() - start;
console.log(`findGCDRecurs average: ${elapsed / attempts} ms`);

start = performance.now();
for (let i = 0; i < attempts; i++) {
  euclid.findGCDRecursWithMetrics(a, b);
}
elapsed = performance.now() - start;
console.log(`findGCDRecursWithMetrics average: ${elapsed / attempts} ms`);
// console.log(
//   `result ${result} and potavane ${potavane} and izpluvaniq ${izpluvane}`,
// );
