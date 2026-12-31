import { render, screen } from "@testing-library/react";
import ResourceCard from "@/components/ResourceCard";

const base = { id: "7", name: "Multimeter", description: "Digital", category: "Electronics" };

describe("ResourceCard", () => {
  it("shows its availability", () => {
    render(<ResourceCard resource={{ ...base, availableQuantity: 4, totalQuantity: 10 }} />);
    expect(screen.getByTestId("availability")).toHaveTextContent("4 of 10 units available");
    expect(screen.getByRole("link", { name: "Multimeter" })).toHaveAttribute("href", "/resources/7");
  });

  it("says when nothing is left", () => {
    render(<ResourceCard resource={{ ...base, availableQuantity: 0, totalQuantity: 10 }} />);
    expect(screen.getByTestId("availability")).toHaveTextContent("None left");
  });
});
