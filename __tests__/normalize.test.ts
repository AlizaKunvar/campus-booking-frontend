import { extractMessage } from "@/lib/normalize";

describe("extractMessage", () => {
  it("returns the API's own 409 message", () => {
    expect(extractMessage({ message: "Not enough units left" }, 409)).toBe("Not enough units left");
  });
  it("joins 422 validation errors", () => {
    expect(extractMessage({ errors: [{ message: "quantity must be >= 1" }, "resourceId required"] }, 422)).toBe("quantity must be >= 1; resourceId required");
  });
  it("falls back to a friendly default", () => {
    expect(extractMessage(null, 409)).toMatch(/conflicts/i);
  });
});
