import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Textarea } from "../Textarea";

test("renders textarea", () => {
    render(<Textarea />);
    expect(screen.getByRole("textbox")).toBeInTheDocument();
});

test("renders with label", () => {
    render(<Textarea label="Message" />);
    expect(screen.getByLabelText("Message")).toBeInTheDocument();
});

test("handles user input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Textarea onChange={onChange} />);

    const textarea = screen.getByRole("textbox");
    await user.type(textarea, "Hello world");

    expect(onChange).toHaveBeenCalled();
    expect(textarea).toHaveValue("Hello world");
});

test("shows error state", () => {
    render(<Textarea error="This field is required" />);
    const textarea = screen.getByRole("textbox");

    expect(textarea).toHaveClass("textarea-error");
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("This field is required");
});

test("shows helper text", () => {
    render(<Textarea helperText="Enter your message here" />);
    expect(screen.getByText("Enter your message here")).toBeInTheDocument();
});

test("applies variant classes", () => {
    render(<Textarea variant="outlined" />);
    expect(screen.getByRole("textbox")).toHaveClass("textarea", "textarea-outlined");
});

test("applies resize classes", () => {
    render(<Textarea resize="horizontal" />);
    expect(screen.getByRole("textbox")).toHaveClass("textarea-resize-horizontal");
});

test("shows character count when enabled", () => {
    render(
        <Textarea
            value="Hello"
            maxLength={100}
            showCharacterCount
            onChange={() => { }}
        />
    );
    expect(screen.getByText("5/100")).toBeInTheDocument();
});

test("shows over limit styling when character count exceeds maxLength", () => {
    render(
        <Textarea
            value="This is way too long"
            maxLength={10}
            showCharacterCount
            onChange={() => { }}
        />
    );
    const characterCount = screen.getByText("21/10");
    expect(characterCount).toHaveClass("textarea-over-limit");
});

test("respects maxLength attribute", async () => {
    const user = userEvent.setup();
    render(<Textarea maxLength={5} />);

    const textarea = screen.getByRole("textbox");
    await user.type(textarea, "123456789");

    expect(textarea).toHaveValue("12345");
});

test("associates helper text with textarea", () => {
    render(<Textarea helperText="Helper text" />);
    const textarea = screen.getByRole("textbox");
    const helperText = screen.getByText("Helper text");

    expect(textarea).toHaveAttribute("aria-describedby", expect.stringContaining(helperText.id));
});

test("associates character count with textarea", () => {
    render(
        <Textarea
            value="test"
            maxLength={10}
            showCharacterCount
            onChange={() => { }}
        />
    );
    const textarea = screen.getByRole("textbox");
    const characterCount = screen.getByText("4/10");

    expect(textarea).toHaveAttribute("aria-describedby", expect.stringContaining(characterCount.id));
});