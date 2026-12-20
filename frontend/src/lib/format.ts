export function formatSek(amount: number, decimals = 0): string {
  return `${amount.toFixed(decimals)} kr`
}

export function parseDecimal(value: string): number {
  return Number(value.replace(',', '.'))
}
