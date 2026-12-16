class Fibonacci {
  fibonacciNumbers: Record<number, number> = {};
  memoNumbers: Record<number, number> = {};

  calculateFibonacci(n: number): number {
    if (n === 0 || n === 1) {
      return n;
    }

    let firstNumber = 0;
    let secondNumber = 1;
    let nextNumber = 0;

    for (let i = 2; i <= n; i++) {
      nextNumber = firstNumber + secondNumber;
      firstNumber = secondNumber;
      secondNumber = nextNumber;
    }

    return nextNumber;
  }

  calculateFibonacciRecursively(n: number): number {
    if (n === 0 || n === 1) {
      return n;
    }

    return (
      this.calculateFibonacciRecursively(n - 1) +
      this.calculateFibonacciRecursively(n - 2)
    );
  }

  calculateFibonacciRecursivelyOptimized(n: number): number {
    console.log(`Start calculating fibonacci ${n}`);
    if (n === 0 || n === 1) {
      return n;
    }

    console.log(`Will calculate fibonacci ${n - 1}`);
    //this.fibonacciNumbers[n - 1] ?? - can add here for improved repeated calls
    let firstNumber = this.calculateFibonacciRecursivelyOptimized(n - 1);
    console.log(
      `Calculated fibonacci of ${n - 1} and will save it ${firstNumber}`,
    );
    this.fibonacciNumbers[n - 1] = firstNumber;

    console.log(`Does it exist ${this.fibonacciNumbers[n - 2]} for ${n - 2}`);
    let secondNumber =
      this.fibonacciNumbers[n - 2] ??
      this.calculateFibonacciRecursivelyOptimized(n - 2);

    return firstNumber + secondNumber;
  }

  calculateFibonacciStandardMemoization(n: number): number {
    if (n === 0 || n === 1) {
      return n;
    }

    if (this.memoNumbers[n] !== undefined) {
      return this.memoNumbers[n];
    }

    this.memoNumbers[n] =
      this.calculateFibonacci(n - 1) + this.calculateFibonacci(n - 2);

    return this.memoNumbers[n];
  }
}

const fibonacci = new Fibonacci();
// console.log(fibonacci.calculateFibonacci(10));
// console.log(fibonacci.calculateFibonacciRecursively(10));
console.log(fibonacci.calculateFibonacciRecursivelyOptimized(5));
console.log(fibonacci.calculateFibonacciStandardMemoization(5));
