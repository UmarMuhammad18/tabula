import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import './styles.css';
import App from './App';
import { makeStore } from './store';
import { persistNow } from './api/mockApi';

const store = makeStore();

// Autosave is debounced, so write any pending edits straight away if the tab is closed.
window.addEventListener('pagehide', () => {
  const { tables, loading } = store.getState().tables;
  if (!loading && tables.length) persistNow(tables);
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
);
