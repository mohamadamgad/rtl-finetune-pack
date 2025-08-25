import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Form } from "../Form";

test("validation disables submit; enables when valid", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  render(<Form onSubmit={onSubmit} />);

  const submit = screen.getByRole("button", { name: /sign in/i });
  expect(submit).toBeDisabled();

  await user.type(screen.getByLabelText(/email/i), "user@example.com");
  await user.type(screen.getByLabelText(/password/i), "secret1");
  expect(submit).toBeEnabled();

  await user.click(submit);
  await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: "user@example.com", password: "secret1" }));
});

test("shows server error on rejected submit", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn().mockRejectedValue(new Error("Invalid credentials"));
  render(<Form onSubmit={onSubmit} />);

  await user.type(screen.getByLabelText(/email/i), "user@example.com");
  await user.type(screen.getByLabelText(/password/i), "secret1");
  await user.click(screen.getByRole("button", { name: /sign in/i }));

  expect(screen.getByRole("button", { name: /signing in…/i })).toBeDisabled();
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/invalid credentials/i));
});
