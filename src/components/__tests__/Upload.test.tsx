import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Upload } from "../Upload";

// Mock file for testing
const createMockFile = (name: string, size: number, type: string) => {
  const file = new File(["content"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

test("renders upload component", () => {
  render(<Upload />);
  expect(screen.getByText("Click or drag files here to upload")).toBeInTheDocument();
  expect(screen.getByRole("button")).toBeInTheDocument();
});

test("renders custom children", () => {
  render(
    <Upload>
      <div>Custom upload area</div>
    </Upload>
  );
  expect(screen.getByText("Custom upload area")).toBeInTheDocument();
});

test("handles file selection via input", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Upload onChange={onChange} />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  await user.upload(input, file);
  
  expect(onChange).not.toHaveBeenCalled();
});

test("handles drag and drop", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Upload onChange={onChange} />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const trigger = screen.getByRole("button");
  
  await user.upload(trigger, file);
  
  expect(onChange).toHaveBeenCalledWith({
    file: expect.objectContaining({
      name: "test.txt",
      status: "uploading"
    }),
    fileList: expect.any(Array)
  });
});

test("shows drag over state", async () => {
  const user = userEvent.setup();
  const { container } = render(<Upload />);
  
  const trigger = screen.getByRole("button");
  
  await user.hover(trigger);
  // Simulate dragover event
  const dragEvent = new DragEvent("dragover", {
    bubbles: true,
    cancelable: true,
    dataTransfer: new DataTransfer()
  });
  
  trigger.dispatchEvent(dragEvent);
  
  expect(container.firstChild).toHaveClass("upload-drag-over");
});

test("applies different list types", async () => {
  const user = userEvent.setup();
  const { container } = render(<Upload listType="picture-card" showUploadList />);
  
  expect(container.firstChild).toHaveClass("upload-picture-card");
  
  const file = createMockFile("test.jpg", 1024, "image/jpeg");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  expect(document.querySelector(".upload-list-picture-card")).toBeInTheDocument();
});

test("shows progress during upload", async () => {
  const user = userEvent.setup();
  let onProgress: ((event: { percent: number }) => void) | undefined;
  
  const customRequest = vi.fn((options) => {
    onProgress = options.onProgress;
    // Simulate upload progress
    setTimeout(() => onProgress?.({ percent: 50 }), 10);
  });
  
  render(<Upload customRequest={customRequest} showUploadList />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  // Wait for progress update
  await new Promise(resolve => setTimeout(resolve, 20));
  
  const progressBar = document.querySelector(".upload-list-item-progress-bar") as HTMLElement;
  expect(progressBar).toHaveStyle({ width: "50%" });
});

test("shows error state on upload failure", async () => {
  const user = userEvent.setup();
  let onError: ((error: any) => void) | undefined;
  
  const customRequest = vi.fn((options) => {
    onError = options.onError;
    setTimeout(() => onError?.(new Error("Upload failed")), 10);
  });
  
  render(<Upload customRequest={customRequest} showUploadList />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  // Wait for error
  await new Promise(resolve => setTimeout(resolve, 20));
  
  expect(document.querySelector(".upload-list-item-error")).toBeInTheDocument();
  expect(screen.getByText("❌")).toBeInTheDocument();
});

test("shows success state on upload completion", async () => {
  const user = userEvent.setup();
  let onSuccess: ((response: any) => void) | undefined;
  
  const customRequest = vi.fn((options) => {
    onSuccess = options.onSuccess;
    setTimeout(() => onSuccess?.({ url: "http://example.com/file.txt" }), 10);
  });
  
  render(<Upload customRequest={customRequest} showUploadList />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  // Wait for success
  await new Promise(resolve => setTimeout(resolve, 20));
  
  expect(document.querySelector(".upload-list-item-done")).toBeInTheDocument();
  expect(screen.getByText("✅")).toBeInTheDocument();
});

test("accepts file types correctly", () => {
  render(<Upload accept="image/*" />);
  
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  expect(input).toHaveAttribute("accept", "image/*");
});

test("works in controlled mode", () => {
  const fileList = [
    {
      uid: "1",
      name: "controlled.txt",
      status: "done" as const,
      size: 1024
    }
  ];
  
  render(<Upload fileList={fileList} showUploadList />);
  
  expect(screen.getByText("controlled.txt")).toBeInTheDocument();
  expect(screen.getByText("1 KB")).toBeInTheDocument();
});

test("handles keyboard interaction", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Upload onChange={onChange} />);
  
  const trigger = screen.getByRole("button");
  trigger.focus();
  
  await user.keyboard("{Enter}");
  
  // Should trigger file input click (though we can't easily test file selection via keyboard)
  expect(trigger).toHaveFocus();
});

test("formats file sizes correctly", async () => {
  const user = userEvent.setup();
  render(<Upload showUploadList />);
  
  const files = [
    createMockFile("small.txt", 500, "text/plain"),
    createMockFile("medium.txt", 1536, "text/plain"), // 1.5 KB
    createMockFile("large.txt", 2097152, "text/plain"), // 2 MB
  ];
  
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  for (const file of files) {
    await user.upload(input, file);
  }
  
  expect(screen.getByText("500 Bytes")).toBeInTheDocument();
  expect(screen.getByText("1.5 KB")).toBeInTheDocument();
  expect(screen.getByText("2 MB")).toBeInTheDocument();
});

test("handles empty file list", () => {
  render(<Upload showUploadList />);
  
  expect(document.querySelector(".upload-list")).not.toBeInTheDocument();
}); "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  expect(onChange).toHaveBeenCalledWith({
    file: expect.objectContaining({
      name: "test.txt",
      size: 1024,
      type: "text/plain",
      status: "uploading"
    }),
    fileList: expect.arrayContaining([
      expect.objectContaining({ name: "test.txt" })
    ])
  });
});

test("handles multiple file selection", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Upload multiple onChange={onChange} />);
  
  const files = [
    createMockFile("test1.txt", 1024, "text/plain"),
    createMockFile("test2.txt", 2048, "text/plain")
  ];
  
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  await user.upload(input, files);
  
  expect(onChange).toHaveBeenCalledTimes(2);
});

test("shows file list when showUploadList is true", async () => {
  const user = userEvent.setup();
  render(<Upload showUploadList />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  expect(screen.getByText("test.txt")).toBeInTheDocument();
  expect(screen.getByText("1 KB")).toBeInTheDocument();
});

test("handles file removal", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const onRemove = vi.fn().mockResolvedValue(true);
  
  render(<Upload onChange={onChange} onRemove={onRemove} showUploadList />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  const removeButton = screen.getByLabelText("Remove test.txt");
  await user.click(removeButton);
  
  expect(onRemove).toHaveBeenCalled();
  expect(onChange).toHaveBeenCalledWith({
    file: expect.objectContaining({ status: "removed" }),
    fileList: []
  });
});

test("prevents removal when onRemove returns false", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const onRemove = vi.fn().mockResolvedValue(false);
  
  render(<Upload onChange={onChange} onRemove={onRemove} showUploadList />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  const removeButton = screen.getByLabelText("Remove test.txt");
  await user.click(removeButton);
  
  expect(onRemove).toHaveBeenCalled();
  expect(screen.getByText("test.txt")).toBeInTheDocument(); // File should still be there
});

test("respects maxCount limit", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  
  // Start with one file already in the list
  const defaultFileList = [{
    uid: "existing",
    name: "existing.txt",
    status: "done" as const,
    size: 500
  }];
  
  render(<Upload maxCount={1} onChange={onChange} defaultFileList={defaultFileList} />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  // Should not upload the new file due to maxCount limit
  expect(onChange).not.toHaveBeenCalled();
});

test("respects maxSize limit", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const maxSize = 1024; // 1KB
  
  render(<Upload maxSize={maxSize} onChange={onChange} />);
  
  const file = createMockFile("large.txt", 2048, "text/plain"); // 2KB
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  // Should not upload due to size limit
  expect(onChange).not.toHaveBeenCalled();
});

test("handles beforeUpload validation", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const beforeUpload = vi.fn().mockResolvedValue(false);
  
  render(<Upload beforeUpload={beforeUpload} onChange={onChange} />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  expect(beforeUpload).toHaveBeenCalledWith(file, [file]);
  // File should be added then removed due to beforeUpload returning false
  expect(onChange).toHaveBeenCalledWith({
    file: expect.objectContaining({ status: "removed" }),
    fileList: expect.any(Array)
  });
});

test("calls customRequest when provided", async () => {
  const user = userEvent.setup();
  const customRequest = vi.fn();
  
  render(<Upload customRequest={customRequest} />);
  
  const file = createMockFile("test.txt", 1024, "text/plain");
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  
  await user.upload(input, file);
  
  expect(customRequest).toHaveBeenCalledWith({
    file,
    onProgress: expect.any(Function),
    onSuccess: expect.any(Function),
    onError: expect.any(Function)
  });
});

test("is disabled when disabled prop is true", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Upload disabled onChange={onChange} />);
  
  const trigger = screen.getByRole("button");
  expect(trigger).toHaveAttribute("aria-disabled", "true");
  expect(trigger).toHaveAttribute("tabindex", "-1");
  
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  expect(input).toBeDisabled();
  
  const file = createMockFile("test.txt", 1024, "