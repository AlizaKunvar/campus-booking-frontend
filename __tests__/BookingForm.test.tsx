import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import BookingForm from "@/components/BookingForm";
import type { Resource } from "@/lib/types";

const resources: Resource[] = [
  { id: "1", name: "Oscilloscope", description: "", category: "Electronics", availableQuantity: 3, totalQuantity: 5 },
];

function renderForm() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(<QueryClientProvider client={client}><BookingForm resources={resources} /></QueryClientProvider>);
}

describe("BookingForm", () => {
  it("shows a validation message when submitted empty", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: /borrow/i }));
    expect(await screen.findByText("Choose a piece of equipment.")).toBeInTheDocument();
  });

  it("asks for a valid quantity once equipment is chosen", async () => {
    renderForm();
    await userEvent.selectOptions(screen.getByLabelText(/equipment/i, { selector: "select" }), "1");
    await userEvent.click(screen.getByRole("button", { name: /borrow/i }));
    expect(await screen.findByText("Enter a quantity of at least 1.")).toBeInTheDocument();
  });
});
