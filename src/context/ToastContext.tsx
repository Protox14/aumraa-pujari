import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { setToastContext } from '../utils/toast.ts';

export type ToastType = 'success' | 'error' | 'info' | 'warning' | 'default';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  autoClose?: number | false;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (message: string, type?: ToastType, autoClose?: number | false) => string;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToastContext = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToastContext must be used within ToastProvider');
  }
  return context;
};

interface ToastProviderProps {
  children: ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: ToastType = 'default', autoClose: number | false = 2000): string => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: Toast = {
      id,
      message,
      type,
      autoClose: autoClose === false ? false : autoClose,
    };

    setToasts((prev) => [...prev, newToast]);

    // Auto remove toast if autoClose is set
    if (autoClose !== false && autoClose > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, autoClose);
    }

    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  // Initialize toast utility
  useEffect(() => {
    setToastContext({ addToast });
  }, [addToast]);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
};

