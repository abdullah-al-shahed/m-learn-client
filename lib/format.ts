export function formatFee(fee: number): string {
  return fee > 0 ? `৳${fee.toLocaleString("en-US")}` : "Free";
}

// Always shows Bangladesh time, whatever the device's timezone is
export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });
}