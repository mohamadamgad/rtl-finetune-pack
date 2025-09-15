import * as React from "react";

export interface NotificationItem {
  id: string;
  title: string;
  message?: string;
  type?: "info" | "success" | "warning" | "error";
  duration?: number;
  closable?: boolean;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  onClose?: () => void;
}

export interface NotificationProps {
  placement?: "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "top" | "bottom";
  maxCount?: number;
  zIndex?: number;
}

// Global notification manager
class NotificationManager {
  private notifications: NotificationItem[] = [];
  private listeners: ((notifications: NotificationItem[]) => void)[] = [];
  private defaultDuration = 4500;

  subscribe(listener: (notifications: NotificationItem[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(listener => listener([...this.notifications]));
  }

  add(notification: Omit<NotificationItem, "id">): string {
    const id = `notification-${Date.now()}-${Math.random()}`;
    const item: NotificationItem = {
      ...notification,
      id,
      duration: notification.duration ?? this.defaultDuration,
    };

    this.notifications.push(item);
    this.notify();

    // Auto remove after duration
    if (item.duration > 0) {
      setTimeout(() => {
        this.remove(id);
      }, item.duration);
    }

    return id;
  }

  remove(id: string) {
    const notification = this.notifications.find(n => n.id === id);
    this.notifications = this.notifications.filter(n => n.id !== id);
    
    if (notification?.onClose) {
      notification.onClose();
    }
    
    this.notify();
  }

  clear() {
    this.notifications = [];
    this.notify();
  }

  // Convenience methods
  info(title: string, message?: string, options?: Partial<NotificationItem>) {
    return this.add({ title, message, type: "info", ...options });
  }

  success(title: string, message?: string, options?: Partial<NotificationItem>) {
    return this.add({ title, message, type: "success", ...options });
  }

  warning(title: string, message?: string, options?: Partial<NotificationItem>) {
    return this.add({ title, message, type: "warning", ...options });
  }

  error(title: string, message?: string, options?: Partial<NotificationItem>) {
    return this.add({ title, message, type: "error", ...options });
  }
}

const notificationManager = new NotificationManager();

// Individual notification component
const NotificationCard: React.FC<{
  notification: NotificationItem;
  onClose: (id: string) => void;
}> = ({ notification, onClose }) => {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isLeaving, setIsLeaving] = React.useState(false);

  React.useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onClose(notification.id);
    }, 300); // Match CSS animation duration
  };

  const getIcon = () => {
    if (notification.icon) return notification.icon;
    
    switch (notification.type) {
      case "success": return "✅";
      case "warning": return "⚠️";
      case "error": return "❌";
      default: return "ℹ️";
    }
  };

  const classes = `notification-card notification-${notification.type || "info"} ${
    isVisible ? "notification-enter" : ""
  } ${isLeaving ? "notification-exit" : ""}`.trim();

  return (
    <div className={classes} role="alert" aria-live="polite">
      <div className="notification-icon">
        {getIcon()}
      </div>
      
      <div className="notification-content">
        <div className="notification-title">{notification.title}</div>
        {notification.message && (
          <div className="notification-message">{notification.message}</div>
        )}
        
        {notification.action && (
          <div className="notification-actions">
            <button
              type="button"
              className="notification-action-button"
              onClick={notification.action.onClick}
            >
              {notification.action.label}
            </button>
          </div>
        )}
      </div>
      
      {notification.closable !== false && (
        <button
          type="button"
          className="notification-close"
          onClick={handleClose}
          aria-label="Close notification"
        >
          ×
        </button>
      )}
    </div>
  );
};

// Main notification container component
export const Notification: React.FC<NotificationProps> = ({
  placement = "topRight",
  maxCount = 10,
  zIndex = 1000,
}) => {
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);

  React.useEffect(() => {
    return notificationManager.subscribe(setNotifications);
  }, []);

  const handleClose = (id: string) => {
    notificationManager.remove(id);
  };

  const displayedNotifications = maxCount 
    ? notifications.slice(-maxCount)
    : notifications;

  const containerClasses = `notification-container notification-${placement}`;
  
  const containerStyle: React.CSSProperties = {
    zIndex,
  };

  if (displayedNotifications.length === 0) {
    return null;
  }

  return (
    <div className={containerClasses} style={containerStyle}>
      {displayedNotifications.map(notification => (
        <NotificationCard
          key={notification.id}
          notification={notification}
          onClose={handleClose}
        />
      ))}
    </div>
  );
};

// Hook for using notifications
export const useNotification = () => {
  return {
    info: notificationManager.info.bind(notificationManager),
    success: notificationManager.success.bind(notificationManager),
    warning: notificationManager.warning.bind(notificationManager),
    error: notificationManager.error.bind(notificationManager),
    open: notificationManager.add.bind(notificationManager),
    close: notificationManager.remove.bind(notificationManager),
    clear: notificationManager.clear.bind(notificationManager),
  };
};

// Static methods for imperative usage
Notification.info = notificationManager.info.bind(notificationManager);
Notification.success = notificationManager.success.bind(notificationManager);
Notification.warning = notificationManager.warning.bind(notificationManager);
Notification.error = notificationManager.error.bind(notificationManager);
Notification.open = notificationManager.add.bind(notificationManager);
Notification.close = notificationManager.remove.bind(notificationManager);
Notification.clear = notificationManager.clear.bind(notificationManager);

Notification.displayName = "Notification";