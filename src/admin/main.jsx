import { h, render } from 'preact';
import { App } from './app.jsx';
import { setLang, getLang } from './i18n.js';

setLang(getLang());
render(h(App, null), document.getElementById('app'));
