export class PowerOf {
  powerSimple(x: number, n: number): number {
    if (n === 0) return 1;

    return x * this.power(x, n - 1);
  }

  power(x: number, n: number): number {
    if (n === 0) return 1;

    const halfPower = this.power(x, Math.floor(n / 2));

    if (n % 2 !== 0) {
      return x * halfPower * halfPower;
    } else {
      return halfPower * halfPower;
    }
  }
}

const powerOf = new PowerOf();

console.log(powerOf.power(2, 10));
