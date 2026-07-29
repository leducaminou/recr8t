"use client";

import { toast } from "react-toastify";

export const adminToast = {
  success: (message: string) =>
    toast.success(message, {
      position: "top-right",
      autoClose: 3500,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
    }),
  error: (message: string) =>
    toast.error(message, {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
    }),
  info: (message: string) =>
    toast.info(message, {
      position: "top-right",
      autoClose: 3000,
    }),
  loading: (message: string) =>
    toast.loading(message, {
      position: "top-right",
    }),
};
