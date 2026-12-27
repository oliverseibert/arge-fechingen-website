import { Injector, Type, inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';

/** Ergebnis eines Ladevorgangs; Fehler zeigt die Seite selbst an. */
export type Loaded<T> = { value: T; error: false } | { value: undefined; error: true };

/**
 * Lädt Daten vor dem Seitenwechsel. Die bisherige Seite bleibt so lange stehen, dadurch
 * flackert kein „wird geladen …“ auf. Der Dienst wird erst bei Bedarf nachgeladen.
 */
export function preload<S, T>(
  service: () => Promise<Type<S>>,
  load: (service: S, route: ActivatedRouteSnapshot) => Promise<T>,
): ResolveFn<Loaded<T>> {
  return async (route) => {
    const injector = inject(Injector);
    try {
      return { value: await load(injector.get(await service()), route), error: false };
    } catch (error) {
      console.error('Daten konnten nicht geladen werden', error);
      return { value: undefined, error: true };
    }
  };
}
