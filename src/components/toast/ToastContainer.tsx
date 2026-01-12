import React from 'react';
import { useToastContext } from '../../context/ToastContext.tsx';
import Toast from './Toast.tsx';
import './toast.css';

const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastContext();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="toast-container" id="toast-container">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={removeToast} />
      ))}
    </div>
  );
};

export default ToastContainer;

