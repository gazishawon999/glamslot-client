"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ToastHost() {
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={4500}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="light"
      limit={3}
      aria-label="Notifications"
    />
  );
}
