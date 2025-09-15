import * as React from "react";

export interface UploadFile {
  uid: string;
  name: string;
  status: "uploading" | "done" | "error" | "removed";
  size?: number;
  type?: string;
  url?: string;
  response?: any;
  error?: any;
  percent?: number;
}

export interface UploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  accept?: string;
  multiple?: boolean;
  maxCount?: number;
  maxSize?: number; // in bytes
  disabled?: boolean;
  fileList?: UploadFile[];
  defaultFileList?: UploadFile[];
  onChange?: (info: { file: UploadFile; fileList: UploadFile[] }) => void;
  onRemove?: (file: UploadFile) => boolean | Promise<boolean>;
  beforeUpload?: (file: File, fileList: File[]) => boolean | Promise<File | Blob | string>;
  customRequest?: (options: {
    file: File;
    onProgress: (event: { percent: number }) => void;
    onSuccess: (response: any) => void;
    onError: (error: any) => void;
  }) => void;
  action?: string;
  headers?: Record<string, string>;
  data?: Record<string, any> | ((file: File) => Record<string, any>);
  name?: string;
  withCredentials?: boolean;
  showUploadList?: boolean;
  listType?: "text" | "picture" | "picture-card";
  previewFile?: (file: File | Blob) => Promise<string>;
  children?: React.ReactNode;
}

let fileIndex = 0;

export const Upload = React.forwardRef<HTMLDivElement, UploadProps>(
  ({
    accept,
    multiple = false,
    maxCount,
    maxSize,
    disabled = false,
    fileList: controlledFileList,
    defaultFileList = [],
    onChange,
    onRemove,
    beforeUpload,
    customRequest,
    action,
    headers,
    data,
    name = "file",
    withCredentials = false,
    showUploadList = true,
    listType = "text",
    previewFile,
    children,
    className,
    ...rest
  }, ref) => {
    const [internalFileList, setInternalFileList] = React.useState<UploadFile[]>(defaultFileList);
    const [dragOver, setDragOver] = React.useState(false);
    const inputRef = React.useRef<HTMLInputElement>(null);

    const isControlled = controlledFileList !== undefined;
    const fileList = isControlled ? controlledFileList : internalFileList;

    const classes = `upload ${listType === "picture-card" ? "upload-picture-card" : ""} ${
      dragOver ? "upload-drag-over" : ""
    } ${disabled ? "upload-disabled" : ""} ${className || ""}`.trim();

    const updateFileList = (newFileList: UploadFile[]) => {
      if (!isControlled) {
        setInternalFileList(newFileList);
      }
    };

    const getFileItem = (file: File): UploadFile => {
      return {
        uid: `upload-${Date.now()}-${fileIndex++}`,
        name: file.name,
        size: file.size,
        type: file.type,
        status: "uploading",
        percent: 0,
      };
    };

    const updateFileStatus = (
      uid: string, 
      updates: Partial<UploadFile>
    ) => {
      const newFileList = fileList.map(file => 
        file.uid === uid ? { ...file, ...updates } : file
      );
      updateFileList(newFileList);
      
      const updatedFile = newFileList.find(file => file.uid === uid);
      if (updatedFile && onChange) {
        onChange({ file: updatedFile, fileList: newFileList });
      }
    };

    const uploadFile = async (file: File) => {
      const fileItem = getFileItem(file);
      const newFileList = [...fileList, fileItem];
      updateFileList(newFileList);

      if (onChange) {
        onChange({ file: fileItem, fileList: newFileList });
      }

      // Check before upload
      if (beforeUpload) {
        try {
          const result = await beforeUpload(file, [file]);
          if (result === false) {
            updateFileStatus(fileItem.uid, { status: "removed" });
            return;
          }
          if (result instanceof File || result instanceof Blob) {
            file = result as File;
          }
        } catch (error) {
          updateFileStatus(fileItem.uid, { status: "error", error });
          return;
        }
      }

      // Custom request or default upload
      if (customRequest) {
        customRequest({
          file,
          onProgress: ({ percent }) => {
            updateFileStatus(fileItem.uid, { percent });
          },
          onSuccess: (response) => {
            updateFileStatus(fileItem.uid, { status: "done", response, percent: 100 });
          },
          onError: (error) => {
            updateFileStatus(fileItem.uid, { status: "error", error });
          },
        });
      } else if (action) {
        // Default XMLHttpRequest upload
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        
        formData.append(name, file);
        
        if (data) {
          const extraData = typeof data === "function" ? data(file) : data;
          Object.keys(extraData).forEach(key => {
            formData.append(key, extraData[key]);
          });
        }

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            updateFileStatus(fileItem.uid, { percent });
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              updateFileStatus(fileItem.uid, { status: "done", response, percent: 100 });
            } catch {
              updateFileStatus(fileItem.uid, { status: "done", response: xhr.responseText, percent: 100 });
            }
          } else {
            updateFileStatus(fileItem.uid, { status: "error", error: new Error(`Upload failed: ${xhr.status}`) });
          }
        };

        xhr.onerror = () => {
          updateFileStatus(fileItem.uid, { status: "error", error: new Error("Upload failed") });
        };

        if (headers) {
          Object.keys(headers).forEach(key => {
            xhr.setRequestHeader(key, headers[key]);
          });
        }

        xhr.withCredentials = withCredentials;
        xhr.open("POST", action);
        xhr.send(formData);
      } else {
        // No upload action, just mark as done
        updateFileStatus(fileItem.uid, { status: "done", percent: 100 });
      }
    };

    const validateFile = (file: File): string | null => {
      if (maxSize && file.size > maxSize) {
        return `File size exceeds ${Math.round(maxSize / 1024 / 1024)}MB limit`;
      }
      if (maxCount && fileList.length >= maxCount) {
        return `Cannot upload more than ${maxCount} files`;
      }
      return null;
    };

    const handleFileSelect = async (files: FileList | null) => {
      if (!files || disabled) return;

      const fileArray = Array.from(files);
      
      for (const file of fileArray) {
        const error = validateFile(file);
        if (error) {
          console.warn(error);
          continue;
        }
        
        await uploadFile(file);
      }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFileSelect(e.target.files);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    };

    const handleRemove = async (file: UploadFile) => {
      if (onRemove) {
        const shouldRemove = await onRemove(file);
        if (!shouldRemove) return;
      }

      const newFileList = fileList.filter(f => f.uid !== file.uid);
      updateFileList(newFileList);
      
      if (onChange) {
        onChange({ file: { ...file, status: "removed" }, fileList: newFileList });
      }
    };

    const handleClick = () => {
      if (!disabled && inputRef.current) {
        inputRef.current.click();
      }
    };

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      if (!disabled) {
        setDragOver(true);
      }
    };

    const handleDragLeave = (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (!disabled) {
        handleFileSelect(e.dataTransfer.files);
      }
    };

    const getStatusIcon = (status: UploadFile["status"]) => {
      switch (status) {
        case "uploading": return "⏳";
        case "done": return "✅";
        case "error": return "❌";
        default: return "📄";
      }
    };

    const formatFileSize = (bytes?: number) => {
      if (!bytes) return "";
      const sizes = ["Bytes", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(1024));
      return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`;
    };

    return (
      <div {...rest} ref={ref} className={classes}>
        <div
          className="upload-trigger"
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleClick();
            }
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleInputChange}
            disabled={disabled}
            style={{ display: "none" }}
            aria-hidden="true"
          />
          
          {children || (
            <div className="upload-default-content">
              <div className="upload-icon">📁</div>
              <div className="upload-text">
                <p>Click or drag files here to upload</p>
              </div>
            </div>
          )}
        </div>

        {showUploadList && fileList.length > 0 && (
          <div className={`upload-list upload-list-${listType}`}>
            {fileList.map((file) => (
              <div
                key={file.uid}
                className={`upload-list-item upload-list-item-${file.status}`}
              >
                {listType === "picture" || listType === "picture-card" ? (
                  <div className="upload-list-item-info">
                    <div className="upload-list-item-thumbnail">
                      {file.url ? (
                        <img src={file.url} alt={file.name} />
                      ) : (
                        <div className="upload-list-item-icon">
                          {getStatusIcon(file.status)}
                        </div>
                      )}
                    </div>
                    <div className="upload-list-item-name">{file.name}</div>
                  </div>
                ) : (
                  <div className="upload-list-item-info">
                    <span className="upload-list-item-icon">
                      {getStatusIcon(file.status)}
                    </span>
                    <span className="upload-list-item-name">{file.name}</span>
                    <span className="upload-list-item-size">
                      {formatFileSize(file.size)}
                    </span>
                  </div>
                )}

                {file.status === "uploading" && (
                  <div className="upload-list-item-progress">
                    <div
                      className="upload-list-item-progress-bar"
                      style={{ width: `${file.percent || 0}%` }}
                    />
                  </div>
                )}

                <div className="upload-list-item-actions">
                  <button
                    type="button"
                    className="upload-list-item-remove"
                    onClick={() => handleRemove(file)}
                    aria-label={`Remove ${file.name}`}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
);
Upload.displayName = "Upload";