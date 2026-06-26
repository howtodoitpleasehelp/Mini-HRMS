import { useEffect, useRef } from "react";
import { Toast } from "bootstrap";

export default function ToastNotification({
  show,
  title,
  message,
  type,
  onClose,
}) {

  const toastRef = useRef();

  useEffect(() => {

    if (!show) return;

    const toast = new Toast(toastRef.current);

    toast.show();

    const element = toastRef.current;

    element.addEventListener(
      "hidden.bs.toast",
      onClose
    );

    return () => {
      element.removeEventListener(
        "hidden.bs.toast",
        onClose
      );
    };

  }, [show]);

  return (
    <div
      className="toast-container position-fixed top-0 end-0 p-3"
      style={{ zIndex: 9999 }}
    >

      <div
        ref={toastRef}
        className="toast"
        role="alert"
        data-bs-delay="3000"
      >

        <div
          className={`toast-header ${
            type === "success"
              ? "bg-success text-white"
              : "bg-danger text-white"
          }`}
        >

          <strong className="me-auto">
            {title}
          </strong>

          <button
            className="btn-close btn-close-white"
            data-bs-dismiss="toast"
          />

        </div>

        <div className="toast-body">

          {message}

        </div>

      </div>

    </div>
  );
}