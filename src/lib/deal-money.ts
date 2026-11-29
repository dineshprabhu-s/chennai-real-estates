/** Financial arithmetic is in paise, with no floating-point rounding. */
export function parseDealMoney(value: unknown): bigint | null {
  if (typeof value !== "string" || !/^[0-9]{1,12}(\.[0-9]{1,2})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole!) * BigInt(100) + BigInt(fraction.padEnd(2, "0"));
}

export function formatDealMoney(value: string): string {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value);
  if (!match) throw new Error("Invalid financial amount");
  const fraction = (match[2] ?? "").padEnd(2, "0");
  return `₹${BigInt(match[1]!).toLocaleString("en-IN")}${fraction === "00" ? "" : `.${fraction}`}`;
}

export function paiseToDecimal(value: bigint): string {
  return `${value / BigInt(100)}.${(value % BigInt(100)).toString().padStart(2, "0")}`;
}

/** Suggested commission uses exact paise and rounds half a paise upwards. */
export function suggestBrokerage(price: string, type: string | null, value: string | null): string {
  if (type === "none") return "0";
  if (type === "fixed") return value !== null && parseDealMoney(value) !== null ? value : "";
  if (type !== "percentage" || value === null) return "";
  const amount = parseDealMoney(price), percentage = parseDealMoney(value);
  if (amount === null || percentage === null) return "";
  return paiseToDecimal((amount * percentage + BigInt(5000)) / BigInt(10000));
}
