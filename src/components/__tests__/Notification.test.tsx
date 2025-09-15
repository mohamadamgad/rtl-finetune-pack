import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Notification, useNotification } from "../Notification";

// Test component that uses the hook
const TestComponent = () => {
  const notification = useNotification();
  
  return (
    <div>
      <button onClick={() => notification.info("Info", "Info message")}>
        Show Info
      </button>
      <button onClick={() => notification.success("Success", "Success message")}>
        Show Success
      </button>
      <button onClick={() => notification.warning("Warning", "Warning message")}>
        Show Warning
      </button>
      <button onClick={() => notification.error("Error", "Error message")}>
        Show Error
      </button>
      <button onClick={() => notification.clear()}>
        Clear All
      </button>
    </div>
  );
};

// Test wrapper component
const TestWrapper = () => {
  return (
    <>
      <TestComponent />
      <Notification />
    </>
  );
};

beforeEach(() => {
  // Clear any existing notifications before each test
  Notification.clear();
});

test("renders notification container", () => {
  render(<Notification />);
  // Container only renders when there are notifications
  expect(document.querySelector(".notification-container")).not.toBeInTheDocument();
});

test("shows info notification", async () => {
  const user = userEvent.setup();
  render(<TestWrapper />);
  
  await user.click(screen.getByText("Show Info"));
  
  expect(screen.getByText("Info")).toBeInTheDocument();
  expect(screen.getByText("Info message")).toBeInTheDocument();
  expect(screen.getByText("ℹ️")).toBeInTheDocument();
});

test("shows success notification", async () => {
  const user = userEvent.setup();
  render(<TestWrapper />);
  
  await user.click(screen.getByText("Show Success"));
  
  expect(screen.getByText("Success")).toBeInTheDocument();
  expect(screen.getByText("Success message")).toBeInTheDocument();
  expect(screen.getByText("✅")).toBeInTheDocument();
});

test("shows warning notification", async () => {
  const user = userEvent.setup();
  render(<TestWrapper />);
  
  await user.click(screen.getByText("Show Warning"));
  
  expect(screen.getByText("Warning")).toBeInTheDocument();
  expect(screen.getByText("Warning message")).toBeInTheDocument();
  expect(screen.getByText("⚠️")).toBeInTheDocument();
});

test("shows error notification", async () => {
  const user = userEvent.setup();
  render(<TestWrapper />);
  
  await user.click(screen.getByText("Show Error"));
  
  expect(screen.getByText("Error")).toBeInTheDocument();
  expect(screen.getByText("Error message")).toBeInTheDocument();
  expect(screen.getByText("❌")).toBeInTheDocument();
});

test("closes notification on close button click", async () => {
  const user = userEvent.setup();
  render(<TestWrapper />);
  
  await user.click(screen.getByText("Show Info"));
  expect(screen.getByText("Info")).toBeInTheDocument();
  
  const closeButton = screen.getByLabelText("Close notification");
  await user.click(closeButton);
  
  await waitFor(() => {
    expect(screen.queryByText("Info")).not.toBeInTheDocument();
  });
});

test("clears all notifications", async () => {
  const user = userEvent.setup();
  render(<TestWrapper />);
  
  await user.click(screen.getByText("Show Info"));
  await user.click(screen.getByText("Show Success"));
  
  expect(screen.getByText("Info")).toBeInTheDocument();
  expect(screen.getByText("Success")).toBeInTheDocument();
  
  await user.click(screen.getByText("Clear All"));
  
  await waitFor(() => {
    expect(screen.queryByText("Info")).not.toBeInTheDocument();
    expect(screen.queryByText("Success")).not.toBeInTheDocument();
  });
});

test("auto-removes notification after duration", async () => {
  const user = userEvent.setup();
  
  // Use a shorter duration for testing
  const TestComponentWithDuration = () => {
    const notification = useNotification();
    return (
      <button onClick={() => notification.info("Auto Remove", "Message", { duration: 100 })}>
        Show Auto Remove
      </button>
    );
  };
  
  render(
    <>
      <TestComponentWithDuration />
      <Notification />
    </>
  );
  
  await user.click(screen.getByText("Show Auto Remove"));
  expect(screen.getByText("Auto Remove")).toBeInTheDocument();
  
  await waitFor(() => {
    expect(screen.queryByText("Auto Remove")).not.toBeInTheDocument();
  }, { timeout: 200 });
});

test("shows custom icon", async () => {
  const user = userEvent.setup();
  
  const TestComponentWithIcon = () => {
    const notification = useNotification();
    return (
      <button onClick={() => notification.info("Custom", "Message", { icon: <span>🎉</span> })}>
        Show Custom Icon
      </button>
    );
  };
  
  render(
    <>
      <TestComponentWithIcon />
      <Notification />
    </>
  );
  
  await user.click(screen.getByText("Show Custom Icon"));
  expect(screen.getByText("🎉")).toBeInTheDocument();
});

test("shows action button", async () => {
  const user = userEvent.setup();
  const actionFn = vi.fn();
  
  const TestComponentWithAction = () => {
    const notification = useNotification();
    return (
      <button onClick={() => notification.info("Action", "Message", { 
        action: { label: "Undo", onClick: actionFn }
      })}>
        Show Action
      </button>
    );
  };
  
  render(
    <>
      <TestComponentWithAction />
      <Notification />
    </>
  );
  
  await user.click(screen.getByText("Show Action"));
  
  const actionButton = screen.getByText("Undo");
  expect(actionButton).toBeInTheDocument();
  
  await user.click(actionButton);
  expect(actionFn).toHaveBeenCalledTimes(1);
});

test("handles non-closable notification", async () => {
  const user = userEvent.setup();
  
  const TestComponentNonClosable = () => {
    const notification = useNotification();
    return (
      <button onClick={() => notification.info("Non Closable", "Message", { closable: false })}>
        Show Non Closable
      </button>
    );
  };
  
  render(
    <>
      <TestComponentNonClosable />
      <Notification />
    </>
  );
  
  await user.click(screen.getByText("Show Non Closable"));
  expect(screen.getByText("Non Closable")).toBeInTheDocument();
  expect(screen.queryByLabelText("Close notification")).not.toBeInTheDocument();
});

test("respects maxCount limit", async () => {
  const user = userEvent.setup();
  
  const TestComponentMany = () => {
    const notification = useNotification();
    return (
      <button onClick={() => {
        notification.info("Notification 1");
        notification.info("Notification 2");
        notification.info("Notification 3");
        notification.info("Notification 4");
      }}>
        Show Many
      </button>
    );
  };
  
  render(
    <>
      <TestComponentMany />
      <Notification maxCount={2} />
    </>
  );
  
  await user.click(screen.getByText("Show Many"));
  
  // Should only show the last 2 notifications
  expect(screen.queryByText("Notification 1")).not.toBeInTheDocument();
  expect(screen.queryByText("Notification 2")).not.toBeInTheDocument();
  expect(screen.getByText("Notification 3")).toBeInTheDocument();
  expect(screen.getByText("Notification 4")).toBeInTheDocument();
});

test("applies correct placement class", () => {
  render(<Notification placement="bottomLeft" />);
  
  // Add a notification to make container render
  Notification.info("Test");
  
  const container = document.querySelector(".notification-bottomLeft");
  expect(container).toBeInTheDocument();
});

test("applies custom z-index", () => {
  render(<Notification zIndex={2000} />);
  
  // Add a notification to make container render
  Notification.info("Test");
  
  const container = document.querySelector(".notification-container") as HTMLElement;
  expect(container).toHaveStyle({ zIndex: "2000" });
});

test("calls onClose callback", async () => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  
  const TestComponentWithCallback = () => {
    const notification = useNotification();
    return (
      <button onClick={() => notification.info("With Callback", "Message", { onClose })}>
        Show With Callback
      </button>
    );
  };
  
  render(
    <>
      <TestComponentWithCallback />
      <Notification />
    </>
  );
  
  await user.click(screen.getByText("Show With Callback"));
  
  const closeButton = screen.getByLabelText("Close notification");
  await user.click(closeButton);
  
  await waitFor(() => {
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

test("static methods work correctly", async () => {
  render(<Notification />);
  
  Notification.info("Static Info");
  expect(screen.getByText("Static Info")).toBeInTheDocument();
  
  const id = Notification.success("Static Success");
  expect(screen.getByText("Static Success")).toBeInTheDocument();
  
  Notification.close(id);
  await waitFor(() => {
    expect(screen.queryByText("Static Success")).not.toBeInTheDocument();
  });
});

test("has proper accessibility attributes", async () => {
  const user = userEvent.setup();
  render(<TestWrapper />);
  
  await user.click(screen.getByText("Show Info"));
  
  const notification = screen.getByRole("alert");
  expect(notification).toHaveAttribute("aria-live", "polite");
});