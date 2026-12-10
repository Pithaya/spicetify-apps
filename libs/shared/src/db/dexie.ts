/**
 * Dexie, from its core build rather than the `'dexie'` entry point.
 *
 * The entry point registers the first Dexie loaded on the page on `globalThis[Symbol.for('Dexie')]`
 * and throws if a later copy has a different version. Spicetify apps share the Spotify client's page
 * with Marketplace and others that load their own Dexie, so whichever loaded first decided whether
 * an app worked. The core build never touches that global, so this copy stays private to the app.
 *
 * Import Dexie from here and `useLiveQuery` from `@shared/hooks/use-live-query`, never from `'dexie'`
 * or `'dexie-react-hooks'`, which load the entry point.
 */
export * from 'dexie/dist/dexie.mjs';
export { default } from 'dexie/dist/dexie.mjs';
