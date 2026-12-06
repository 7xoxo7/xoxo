import { h, render } from 'preact';
import { App } from './app.jsx';
import { setLang, getLang } from './i18n.js';

setLang(getLang());
const root = document.getElementById('app');
root.textContent = '';
render(h(App, null), root);
