import './app/icons/app-svg-icon';
import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication, runNativeScriptAngularApp } from '@nativescript/angular';
import { Application, isIOS } from '@nativescript/core';
import { NativeShowcase } from './app/app.component';

// NativeScript's global style parser also applies to separately presented UIKit views.
if (isIOS) {
  Application.addCss('Label, Button, TextField, TextView { ios-a11y-adjusts-font-size: true; }');
}

runNativeScriptAngularApp({
  appModuleBootstrap: () =>
    bootstrapApplication(NativeShowcase, { providers: [provideZonelessChangeDetection()] }),
});
