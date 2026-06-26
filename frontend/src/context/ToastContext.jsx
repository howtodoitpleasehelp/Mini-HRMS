import { createContext, useContext, useState } from "react";
import ToastNotification from "../components/common/ToastNotification";

const ToastContext = createContext();

export function ToastProvider({ children }) {

  const [toast, setToast] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const showSuccess = (message) => {
    setToast({
      show: true,
      title: "Success",
      message,
      type: "success",
    });
  };

  const showError = (message) => {
    setToast({
      show: true,
      title: "Error",
      message,
      type: "danger",
    });
  };

  const closeToast = () => {
    setToast((prev) => ({
      ...prev,
      show: false,
    }));
  };

  return (
    <ToastContext.Provider
      value={{
        showSuccess,
        showError,
      }}
    >
      {children}

      <ToastNotification
        {...toast}
        onClose={closeToast}
      />

    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}