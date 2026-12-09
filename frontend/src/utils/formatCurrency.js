export function formatCurrency(amount) {
  return `KSh ${Math.round(amount).toLocaleString("en-KE")}`;
}
