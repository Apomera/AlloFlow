import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { installDesktopSpeechRecognition } from './localSpeechRecognition';

// District self-host build-time policy hooks for Live Class Share signaling.
if (typeof window !== 'undefined') {
    if (String(process.env.REACT_APP_ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER || '').toLowerCase() === 'true') {
        window.__alloDisableDefaultMatchmaker = true;
    }
    if (typeof process.env.REACT_APP_ALLOFLOW_MATCHMAKER_URL === 'string' && process.env.REACT_APP_ALLOFLOW_MATCHMAKER_URL.trim()) {
        window.__alloLiveShareMatchmakerUrl = process.env.REACT_APP_ALLOFLOW_MATCHMAKER_URL.trim();
    }
}

// App sets the desktop flag during module evaluation. Install before
// first render so tools that probe speech support see it synchronously.
installDesktopSpeechRecognition(window);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
