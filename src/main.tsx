import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadSavedGame } from './game/save/session';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root');

const startup = loadSavedGame();
createRoot(root).render(<App startupMessage={startup.message} />);
