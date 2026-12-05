/**
 * Generate a 10-digit virtual account number from a Nigerian phone number.
 * Accepts formats like:
 *   - "08012345678"  (local, leading 0)
 *   - "+2348012345678" (international with +)
 *   - "2348012345678"  (international without +)
 * Strips the leading '0' or '+234'/'234' prefix to yield 10 digits.
 * Example: "08012345678" → "8012345678"
 */
export function generateAccountNumber(phoneNumber: string): string {
  // Remove spaces, dashes, parentheses, and plus sign
  let cleaned = phoneNumber.replace(/[\s\-()+]/g, "").replace(/^\+/, "");

  // Strip leading '0' (local Nigerian format)
  if (cleaned.startsWith("0")) {
    cleaned = cleaned.slice(1);
  }

  // Strip leading '234' (country code without +)
  if (cleaned.startsWith("234")) {
    cleaned = cleaned.slice(3);
  }

  // Validate: must be exactly 10 digits
  if (!/^\d{10}$/.test(cleaned)) {
    throw new Error(
      "Invalid Nigerian phone number. Expected 10 digits after stripping country/area code."
    );
  }

  return cleaned;
}