import { useEffect, useRef } from "react";
import "./UploadNotification.css";

export default function UploadNotification({ type = "success", fileName, message, onClose }) {
  const success = type === "success";
  const closeButton = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    closeButton.current?.focus();
    const timer = window.setTimeout(onClose, 4000);

    return () => {
      window.clearTimeout(timer);
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) {
        previousFocus.focus();
      }
    };
  }, [onClose]);

  return (
    <div className="upload-notification-overlay">
      <section
        className={`upload-notification-card ${success ? "success" : "error"}`}
        role={success ? "dialog" : "alertdialog"}
        aria-modal="true"
        aria-labelledby="upload-notification-title"
        aria-describedby="upload-notification-message"
      >
        <button
          ref={closeButton}
          className="upload-notification-close"
          type="button"
          aria-label="Close upload notification"
          onClick={onClose}
        >
          ×
        </button>
        <div className="upload-notification-icon" aria-hidden="true">
          <svg viewBox="0 0 52 52">
            <circle cx="26" cy="26" r="23" />
            {success
              ? <path d="M14 27 L22 35 L39 17" />
              : <path d="M17 17 L35 35 M35 17 L17 35" />}
          </svg>
        </div>
        <h2 id="upload-notification-title">
          {success ? "File Uploaded Successfully!" : "File Upload Failed"}
        </h2>
        <p className="upload-notification-file">{fileName}</p>
        <p id="upload-notification-message" className="upload-notification-message">{message}</p>
        <div className="upload-notification-timeout" aria-hidden="true" />
      </section>
    </div>
  );
}
