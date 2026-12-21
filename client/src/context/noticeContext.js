import { createContext, useContext } from 'react';

/* the notice card: notify({ tone: 'success' | 'error', title, message }) */
export const NoticeContext = createContext(() => {});

export const useNotice = () => useContext(NoticeContext);
