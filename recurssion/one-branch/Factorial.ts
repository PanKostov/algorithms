class Factorial {
  calculateFactorial(n: number): number {
    const absoluteNumber = Math.abs(n);
    if (absoluteNumber === 0) {
      return 1;
    }
    console.log(`Calculating factorial of ${absoluteNumber}`);
    let factorial: number = absoluteNumber * this.calculateFactorial(n - 1);

    console.log(`Returning ${factorial}`);
    return factorial;
  }

  calculateIteratively(n: number) {
    let res = 1;
    while (n > 1) {
      res = res * n;
      n--;
    }

    return res;
  }
}

const factorialClass = new Factorial();

const result = factorialClass.calculateFactorial(4);
console.log(result);
