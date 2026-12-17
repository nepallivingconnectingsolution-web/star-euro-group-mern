import { createContext, useContext } from 'react';

/* shared by every admin section: counts for the sidebar, the active locations, and the website-page country */
export const AdminContext = createContext({
  counts: {},
  locations: [],
  country: '',
  countryName: '',
  reload: () => {},
  go: () => {}
});

export const useAdmin = () => useContext(AdminContext);
