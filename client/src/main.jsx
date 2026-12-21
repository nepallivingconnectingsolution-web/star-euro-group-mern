import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import LanguageProvider from './i18n/LanguageProvider';
import './styles/site.css';
import './styles/legal.css';
import './styles/notice.css';
import NoticeProvider from './components/common/NoticeProvider';
import './styles/theme.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <NoticeProvider>
          <App />
        </NoticeProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>
);
