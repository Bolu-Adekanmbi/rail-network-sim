import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import {CurrencyProvider} from './Currency';
import 'leaflet/dist/leaflet.css';
import './styles.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><CurrencyProvider><App/></CurrencyProvider></React.StrictMode>);
