import { ToastType } from '../context/ToastContext';

// This will be set by the ToastProvider
let toastContext: {
  addToast: (message: string, type?: ToastType, autoClose?: number | false) => string;
} | null = null;

export const setToastContext = (context: {
  addToast: (message: string, type?: ToastType, autoClose?: number | false) => string;
}) => {
  toastContext = context;
};

const defaultAutoClose = 2000;

const createToast = (message: string, type: ToastType = 'default', autoClose: number | false = defaultAutoClose) => {
  if (!toastContext) {
    console.warn('Toast context not initialized. Make sure ToastProvider is mounted.');
    return '';
  }
  return toastContext.addToast(message, type, autoClose);
};

export const toast = {
  success: (message: string, autoClose: number | false = defaultAutoClose) => {
    return createToast(message, 'success', autoClose);
  },
  error: (message: string, autoClose: number | false = defaultAutoClose) => {
    return createToast(message, 'error', autoClose);
  },
  info: (message: string, autoClose: number | false = defaultAutoClose) => {
    return createToast(message, 'info', autoClose);
  },
  warning: (message: string, autoClose: number | false = defaultAutoClose) => {
    return createToast(message, 'warning', autoClose);
  },
  default: (message: string, autoClose: number | false = defaultAutoClose) => {
    return createToast(message, 'default', autoClose);
  },
};

