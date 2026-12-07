import { describe, expect, it } from "vitest";
import { calculateBookingPrice, formatINR } from "@/lib/pricing";

describe("pricing calculator", () => {
  it("computes zero totals for empty selection", () => {
    expect(calculateBookingPrice([])).toEqual({
      seatCount: 0,
      subtotal: 0,
      convenienceFee: 0,
      totalAmount: 0,
    });
  });

  it("computes subtotal, 6% convenience fee, and total amount", () => {
    const res = calculateBookingPrice([{ price: 1850 }, { price: 1250 }]);
    expect(res.seatCount).toBe(2);
    expect(res.subtotal).toBe(3100);
    expect(res.convenienceFee).toBe(186);
    expect(res.totalAmount).toBe(3286);
  });

  it("formats INR values clearly", () => {
    expect(formatINR(3286)).toBe("₹3,286");
  });
});
