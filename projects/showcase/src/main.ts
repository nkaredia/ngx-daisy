import { bootstrapApplication } from '@angular/platform-browser';
import { previewParameter } from './app/playground/preview-protocol';

const query = new URLSearchParams(location.search);
const start = query.has(previewParameter)
  ? import('./app/playground/preview-app').then(({ startPreviewApp }) => startPreviewApp(query))
  : Promise.all([import('./app/app'), import('./app/app.config')]).then(
      ([{ App }, { appConfig }]) => bootstrapApplication(App, appConfig),
    );

start.catch((error) => console.error(error));
