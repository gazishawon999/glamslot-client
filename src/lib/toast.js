import { toast } from "react-toastify";

export const notify = {
  success(message) {
    return toast.success(message, { autoClose: 4000 });
  },
  error(message) {
    return toast.error(message, { autoClose: 6000 });
  },
  warning(message) {
    return toast.warning(message, { autoClose: 5000 });
  },
  info(message) {
    return toast.info(message, { autoClose: 4500 });
  },
};

export { toast };
