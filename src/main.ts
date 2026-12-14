import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

const options = new URLSearchParams(location.search);
const palette = options.get('palette');
const palettes = ['rose-red', 'azure-blue', 'magenta-violet', 'cyan-orange'];

if (palette && palettes.includes(palette)) {
  document.body.dataset['palette'] = palette;
}
document.body.classList.toggle('dark-theme', options.get('mode') === 'dark');

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
