const oneDecimal = new Intl.NumberFormat("it-IT", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatKilowatts(watts: number): string {
  return `${oneDecimal.format(watts / 1000)} kW`;
}

export function formatDegrees(degrees: number): string {
  return `${oneDecimal.format(degrees)}°`;
}
