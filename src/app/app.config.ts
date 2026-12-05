import { ApplicationConfig, LOCALE_ID, provideZoneChangeDetection } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEsCo from '@angular/common/locales/es-CO';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { routes } from './app.routes';

// Fechas y números en español de Colombia: "6:03 p. m.", "4 dic 2026"
registerLocaleData(localeEsCo);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // withViewTransitions: fundido suave entre pantallas (login → cajero → retiro...)
    // withComponentInputBinding: los query params llegan como input() (ej. /cajero/retirar?monto=100000)
    provideRouter(routes, withViewTransitions(), withComponentInputBinding()),
    // Listo para cuando se conecte la API de golden-DB o Supabase
    provideHttpClient(withFetch()),
    provideClientHydration(withEventReplay()),
    { provide: LOCALE_ID, useValue: 'es-CO' },
  ],
};
