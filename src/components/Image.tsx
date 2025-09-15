import * as React from "react";

export interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallback?: string | React.ReactNode;
  placeholder?: string | React.ReactNode;
  preview?: boolean;
  previewSrc?: string;
  lazy?: boolean;
  objectFit?: "fill" | "contain" | "cover" | "none" | "scale-down";
  borderRadius?: string | number;
  onLoad?: () => void;
  onError?: () => void;
  onPreview?: () => void;
  width?: string | number;
  height?: string | number;
  rootMargin?: string;
  threshold?: number;
}

export const Image = React.forwardRef<HTMLImageElement, ImageProps>(
  ({
    src,
    alt,
    fallback,
    placeholder,
    preview = false,
    previewSrc,
    lazy = false,
    objectFit = "cover",
    borderRadius,
    onLoad,
    onError,
    onPreview,
    width,
    height,
    rootMargin = "50px",
    threshold = 0.1,
    className,
    style,
    ...rest
  }, ref) => {
    const [imageState, setImageState] = React.useState<"loading" | "loaded" | "error">("loading");
    const [isVisible, setIsVisible] = React.useState(!lazy);
    const [showPreview, setShowPreview] = React.useState(false);
    const imgRef = React.useRef<HTMLImageElement>(null);
    const combinedRef = React.useMemo(() => ref || imgRef, [ref]);

    // Intersection Observer for lazy loading
    React.useEffect(() => {
      if (!lazy || isVisible) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        },
        {
          rootMargin,
          threshold,
        }
      );

      if (combinedRef && "current" in combinedRef && combinedRef.current) {
        observer.observe(combinedRef.current);
      }

      return () => observer.disconnect();
    }, [lazy, isVisible, rootMargin, threshold, combinedRef]);

    const handleLoad = () => {
      setImageState("loaded");
      if (onLoad) {
        onLoad();
      }
    };

    const handleError = () => {
      setImageState("error");
      if (onError) {
        onError();
      }
    };

    const handleImageClick = () => {
      if (preview) {
        setShowPreview(true);
        if (onPreview) {
          onPreview();
        }
      }
    };

    const handlePreviewClose = () => {
      setShowPreview(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (preview && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        handleImageClick();
      }
    };

    const containerStyle: React.CSSProperties = {
      ...style,
      width: typeof width === "number" ? `${width}px` : width,
      height: typeof height === "number" ? `${height}px` : height,
      borderRadius: typeof borderRadius === "number" ? `${borderRadius}px` : borderRadius,
      overflow: "hidden",
      position: "relative",
      display: "inline-block",
    };

    const imageStyle: React.CSSProperties = {
      width: "100%",
      height: "100%",
      objectFit,
      cursor: preview ? "pointer" : "default",
    };

    const classes = `image-container ${preview ? "image-preview-enabled" : ""} ${
      imageState === "loading" ? "image-loading" : ""
    } ${imageState === "error" ? "image-error" : ""} ${className || ""}`.trim();

    const renderPlaceholder = () => {
      if (typeof placeholder === "string") {
        return (
          <div className="image-placeholder">
            <div className="image-placeholder-content">{placeholder}</div>
          </div>
        );
      }
      if (React.isValidElement(placeholder)) {
        return <div className="image-placeholder">{placeholder}</div>;
      }
      return (
        <div className="image-placeholder">
          <div className="image-placeholder-content">
            <div className="image-placeholder-icon">🖼️</div>
            <div className="image-placeholder-text">Loading...</div>
          </div>
        </div>
      );
    };

    const renderFallback = () => {
      if (typeof fallback === "string") {
        return (
          <div className="image-fallback">
            <img
              src={fallback}
              alt={alt}
              style={imageStyle}
              onError={() => {
                // If fallback image also fails, show error state
                setImageState("error");
              }}
            />
          </div>
        );
      }
      if (React.isValidElement(fallback)) {
        return <div className="image-fallback">{fallback}</div>;
      }
      return (
        <div className="image-fallback">
          <div className="image-fallback-content">
            <div className="image-fallback-icon">❌</div>
            <div className="image-fallback-text">Failed to load image</div>
          </div>
        </div>
      );
    };

    const renderPreview = () => {
      if (!showPreview) return null;

      return (
        <div
          className="image-preview-overlay"
          onClick={handlePreviewClose}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              handlePreviewClose();
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          tabIndex={-1}
        >
          <div className="image-preview-container">
            <button
              type="button"
              className="image-preview-close"
              onClick={handlePreviewClose}
              aria-label="Close preview"
            >
              ×
            </button>
            <img
              src={previewSrc || src}
              alt={alt}
              className="image-preview-image"
              onError={(e) => {
                // If preview image fails, fall back to original src
                if (previewSrc && e.currentTarget.src !== src) {
                  e.currentTarget.src = src;
                }
              }}
            />
          </div>
        </div>
      );
    };

    // Close preview on escape key
    React.useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape" && showPreview) {
          setShowPreview(false);
        }
      };

      if (showPreview) {
        document.addEventListener("keydown", handleEscape);
        document.body.style.overflow = "hidden";
      }

      return () => {
        document.removeEventListener("keydown", handleEscape);
        document.body.style.overflow = "";
      };
    }, [showPreview]);

    return (
      <>
        <div className={classes} style={containerStyle}>
          {imageState === "loading" && renderPlaceholder()}
          
          {imageState === "error" && renderFallback()}
          
          {isVisible && imageState !== "error" && (
            <img
              {...rest}
              ref={combinedRef}
              src={src}
              alt={alt}
              style={{
                ...imageStyle,
                opacity: imageState === "loaded" ? 1 : 0,
                transition: "opacity 0.3s ease",
              }}
              onLoad={handleLoad}
              onError={handleError}
              onClick={handleImageClick}
              onKeyDown={handleKeyDown}
              tabIndex={preview ? 0 : -1}
              role={preview ? "button" : undefined}
              aria-label={preview ? `Preview ${alt}` : undefined}
            />
          )}
          
          {preview && imageState === "loaded" && (
            <div className="image-preview-indicator">
              <div className="image-preview-icon">🔍</div>
            </div>
          )}
        </div>
        
        {renderPreview()}
      </>
    );
  }
);
Image.displayName = "Image";