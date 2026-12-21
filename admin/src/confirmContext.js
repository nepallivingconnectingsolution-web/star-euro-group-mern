import { createContext, useContext } from 'react';

/* the confirmation card: askConfirm({ title, message, confirmLabel, danger }) resolves to true or false */
export const ConfirmContext = createContext(() => Promise.resolve(false));

export const useConfirm = () => useContext(ConfirmContext);
