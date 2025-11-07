import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { removeToast } from '../store/toastSlice';

function Toast() {
  const toasts = useSelector((state) => state.toast.toasts);
  const dispatch = useDispatch();

  return (
    <div 
      className="fixed bottom-4 right-4 z-50 space-y-2"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <ToastItem 
          key={toast.id} 
          toast={toast} 
          onRemove={() => dispatch(removeToast(toast.id))} 
        />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove();
    }, toast.duration);

    return () => clearTimeout(timer);
  }, [toast.duration, onRemove]);

  const bgColor = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  }[toast.type] || 'bg-gray-500';

  const icon = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
  }[toast.type] || 'ℹ';

  return (
    <div 
      className={`${bgColor} text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 min-w-[300px] animate-slide-in backdrop-blur-sm border border-white/20`}
      role="alert"
    >
      <span className="text-2xl font-bold animate-bounce-in">{icon}</span>
      <p className="flex-1 font-medium">{toast.message}</p>
      <button 
        onClick={onRemove}
        className="text-white/90 hover:text-white transition-all duration-200 rounded-lg p-1 hover:bg-white/20 transform hover:scale-110 active:scale-95"
        aria-label="Close notification"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

export default Toast;
