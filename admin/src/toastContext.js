import { createContext, useContext } from 'react';

export const ToastContext = createContext(() => {});

/* returns show(message, type) for the toast messages */
export const useToast = () => useContext(ToastContext);
