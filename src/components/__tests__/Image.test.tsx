import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Image } from "../Image";

// Mock IntersectionObserver
const mockIntersectionObserver = vi.fn();
mockIntersectionObserver.mockReturnValue({
  observe: () => null,
  unobserve: () => null,
  disconnect: () => null
});
window.IntersectionObserver = mockIntersectionObserver;

test("renders image with src and alt", () => {
  render(<Image src="test.jpg" alt="Test image" />);
  
  const img = screen.getByRole("img");
  expect(img).toHaveAttribute("src", "test.jpg");
  expect(img).toHaveAttribute("alt", "Test image");
});

test("shows placeholder while loading", () => {
  render(<Image src="test.jpg" alt="Test image" placeholder="Loading..." />);
  
  expect(screen.getByText("🖼️")).toBeInTheDocument();
});

test("calls onLoad when image loads successfully", async () => {
  const onLoad = vi.fn();
  render(<Image src="test.jpg" alt="Test image" onLoad={onLoad} />);
  
  const img = screen.getByRole("img");
  fireEvent.load(img);
  
  expect(onLoad).toHaveBeenCalledTimes(1);
});

test("shows fallback on image error", async () => {
  const onError = vi.fn();
  render(
    <Image 
      src="invalid.jpg" 
      alt="Test image" 
      fallback="fallback.jpg"
      onError={onError}
    />
  );
  
  const img = screen.getByRole("img");
  fireEvent.error(img);
  
  expect(onError).toHaveBeenCalledTimes(1);
  
  await waitFor(() => {
    expect(screen.getByText("Failed to load image")).toBeInTheDocument();
  });
});

test("shows custom fallback component", async () => {
  const CustomFallback = <div>Custom error message</div>;
  render(
    <Image 
      src="invalid.jpg" 
      alt="Test image" 
      fallback={CustomFallback}
    />
  );
  
  const img = screen.getByRole("img");
  fireEvent.error(img);
  
  await waitFor(() => {
    expect(screen.getByText("Custom error message")).toBeInTheDocument();
  });
});

test("enables preview mode", async () => {
  const user = userEvent.setup();
  const onPreview = vi.fn();
  
  render(<Image src="test.jpg" alt="Test image" preview onPreview={onPreview} />);
  
  // Simulate image load first
  const img = screen.getByRole("img");
  fireEvent.load(img);
  
  await waitFor(() => {
    expect(screen.getByRole("button", { name: "Preview Test image" })).toBeInTheDocument();
  });
  
  await user.click(screen.getByRole("button", { name: "Preview Test image" }));
  
  expect(onPreview).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("dialog", { name: "Image preview" })).toBeInTheDocument();
});

test("closes preview on escape key", async () => {
  const user = userEvent.setup();
  render(<Image src="test.jpg" alt="Test image" preview />);
  
  // Load image and open preview
  const img = screen.getByRole("img");
  fireEvent.load(img);
  
  await waitFor(() => {
    const previewButton = screen.getByRole("button", { name: "Preview Test image" });
    expect(previewButton).toBeInTheDocument();
  });
  
  await user.click(screen.getByRole("button", { name: "Preview Test image" }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("closes preview on close button click", async () => {
  const user = userEvent.setup();
  render(<Image src="test.jpg" alt="Test image" preview />);
  
  // Load image and open preview
  const img = screen.getByRole("img");
  fireEvent.load(img);
  
  await waitFor(() => {
    const previewButton = screen.getByRole("button", { name: "Preview Test image" });
    expect(previewButton).toBeInTheDocument();
  });
  
  await user.click(screen.getByRole("button", { name: "Preview Test image" }));
  
  const closeButton = screen.getByLabelText("Close preview");
  await user.click(closeButton);
  
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("uses custom preview source", async () => {
  const user = userEvent.setup();
  render(
    <Image 
      src="test.jpg" 
      alt="Test image" 
      preview 
      previewSrc="high-res.jpg"
    />
  );
  
  // Load image and open preview
  const img = screen.getByRole("img");
  fireEvent.load(img);
  
  await waitFor(() => {
    const previewButton = screen.getByRole("button", { name: "Preview Test image" });
    expect(previewButton).toBeInTheDocument();
  });
  
  await user.click(screen.getByRole("button", { name: "Preview Test image" }));
  
  const previewImage = screen.getByRole("dialog").querySelector("img");
  expect(previewImage).toHaveAttribute("src", "high-res.jpg");
});

test("applies custom dimensions", () => {
  const { container } = render(
    <Image src="test.jpg" alt="Test image" width={200} height={150} />
  );
  
  const imageContainer = container.firstChild as HTMLElement;
  expect(imageContainer).toHaveStyle({
    width: "200px",
    height: "150px"
  });
});

test("applies border radius", () => {
  const { container } = render(
    <Image src="test.jpg" alt="Test image" borderRadius={8} />
  );
  
  const imageContainer = container.firstChild as HTMLElement;
  expect(imageContainer).toHaveStyle({ borderRadius: "8px" });
});

test("applies object fit styles", () => {
  render(<Image src="test.jpg" alt="Test image" objectFit="contain" />);
  
  const img = screen.getByRole("img");
  expect(img).toHaveStyle({ objectFit: "contain" });
});

test("supports lazy loading", () => {
  const mockObserve = vi.fn();
  mockIntersectionObserver.mockReturnValue({
    observe: mockObserve,
    unobserve: vi.fn(),
    disconnect: vi.fn()
  });
  
  render(<Image src="test.jpg" alt="Test image" lazy />);
  
  expect(mockObserve).toHaveBeenCalled();
});

test("loads immediately when not lazy", () => {
  render(<Image src="test.jpg" alt="Test image" lazy={false} />);
  
  const img = screen.getByRole("img");
  expect(img).toHaveAttribute("src", "test.jpg");
});

test("handles keyboard navigation for preview", async () => {
  const user = userEvent.setup();
  const onPreview = vi.fn();
  
  render(<Image src="test.jpg" alt="Test image" preview onPreview={onPreview} />);
  
  // Load image first
  const img = screen.getByRole("img");
  fireEvent.load(img);
  
  await waitFor(() => {
    const previewButton = screen.getByRole("button", { name: "Preview Test image" });
    expect(previewButton).toBeInTheDocument();
  });
  
  const previewButton = screen.getByRole("button", { name: "Preview Test image" });
  previewButton.focus();
  
  await user.keyboard("{Enter}");
  expect(onPreview).toHaveBeenCalledTimes(1);
});

test("shows custom placeholder component", () => {
  const CustomPlaceholder = <div>Custom loading...</div>;
  render(
    <Image src="test.jpg" alt="Test image" placeholder={CustomPlaceholder} />
  );
  
  expect(screen.getByText("Custom loading...")).toBeInTheDocument();
});

test("applies custom className", () => {
  const { container } = render(
    <Image src="test.jpg" alt="Test image" className="custom-image" />
  );
  
  expect(container.firstChild).toHaveClass("custom-image");
});

test("forwards additional props to img element", () => {
  render(
    <Image 
      src="test.jpg" 
      alt="Test image" 
      data-testid="custom-image"
      title="Custom title"
    />
  );
  
  const img = screen.getByTestId("custom-image");
  expect(img).toHaveAttribute("title", "Custom title");
});

test("handles fallback image error", async () => {
  render(
    <Image 
      src="invalid.jpg" 
      alt="Test image" 
      fallback="also-invalid.jpg"
    />
  );
  
  const img = screen.getByRole("img");
  fireEvent.error(img);
  
  await waitFor(() => {
    const fallbackImg = screen.getByRole("img");
    fireEvent.error(fallbackImg);
  });
  
  await waitFor(() => {
    expect(screen.getByText("Failed to load image")).toBeInTheDocument();
  });
});

test("shows preview indicator when preview is enabled and image is loaded", async () => {
  const { container } = render(<Image src="test.jpg" alt="Test image" preview />);
  
  const img = screen.getByRole("img");
  fireEvent.load(img);
  
  await waitFor(() => {
    expect(container.querySelector(".image-preview-indicator")).toBeInTheDocument();
  });
});

test("prevents body scroll when preview is open", async () => {
  const user = userEvent.setup();
  render(<Image src="test.jpg" alt="Test image" preview />);
  
  // Load image and open preview
  const img = screen.getByRole("img");
  fireEvent.load(img);
  
  await waitFor(() => {
    const previewButton = screen.getByRole("button", { name: "Preview Test image" });
    expect(previewButton).toBeInTheDocument();
  });
  
  await user.click(screen.getByRole("button", { name: "Preview Test image" }));
  
  expect(document.body.style.overflow).toBe("hidden");
  
  // Close preview
  await user.keyboard("{Escape}");
  expect(document.body.style.overflow).toBe("");
})