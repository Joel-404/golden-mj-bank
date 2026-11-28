import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    // Activamos la detección de cambios estándar vinculada a Zone.js
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes)
  ]
};

providers: [
  provideHttpClient(),

]