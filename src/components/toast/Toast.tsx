import React, { useEffect, useState } from 'react';
import { Toast as ToastType } from '../../context/ToastContext.tsx';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import './toast.css';

interface ToastProps {
  toast: ToastType;
  onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (toast.autoClose !== false && toast.autoClose && toast.autoClose > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, toast.autoClose);

      return () => clearTimeout(timer);
    }
  }, [toast.autoClose, toast.id]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose(toast.id);
    }, 350); // Animation duration (matches CSS)
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle className="toast-icon toast-icon-success" />;
      case 'error':
        return <XCircle className="toast-icon toast-icon-error" />;
      case 'info':
        return <Info className="toast-icon toast-icon-info" />;
      case 'warning':
        return <AlertTriangle className="toast-icon toast-icon-warning" />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`toast toast-${toast.type} ${isExiting ? 'toast-exit' : 'toast-enter'}`}
      role="alert"
    >
      <div className="toast-content">
        {getIcon()}
        <div className="toast-message">{toast.message}</div>
      </div>
      <button
        className="toast-close-button"
        onClick={handleClose}
        aria-label="Close"
      >
        <X size={18} />
      </button>
    </div>
  );
};

export default Toast;

