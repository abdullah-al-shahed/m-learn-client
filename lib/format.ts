export function formatFee(fee: number): string {
  return fee > 0 ? `৳${fee.toLocaleString("en-US")}` : "Free";
}