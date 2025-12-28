import React from 'react';
import { createRoot } from 'react-dom/client';
import ChatApp from './components/ChatApp';
import '../css/app.css';

// Mount the React app
const container = document.getElementById('app');
if (container) {
    const root = createRoot(container);
    root.render(<ChatApp />);
}
