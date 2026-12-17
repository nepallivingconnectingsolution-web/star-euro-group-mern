import { createContext, useContext } from 'react';

export const SiteContext = createContext({ global: {}, pages: {}, locations: [], loaded: false });

export const useSite = () => useContext(SiteContext);
