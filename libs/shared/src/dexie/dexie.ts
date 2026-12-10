/**
 * Dexie, imported from its core build rather than the package entry point.
 *
 * The entry point (`'dexie'`) is an import wrapper: the first Dexie loaded on the page
 * registers itself on `globalThis[Symbol.for('Dexie')]`, and any later copy with a
 * different version throws "Two different versions of Dexie loaded in the same app".
 * Every Spicetify app shares the Spotify client's page, and Marketplace (and some
 * Spotify releases) load their own Dexie into it, so whether an app worked depended on
 * which Dexie version happened to load first.
 *
 * The core build never touches that global, so this copy stays private to the app and
 * its version no longer matters. Always import Dexie from here, and live queries from
 * `@shared/dexie/use-live-query`: importing `'dexie'` or `'dexie-react-hooks'` would load
 * the wrapper again.
 */
export * from 'dexie/dist/dexie.mjs';
export { default } from 'dexie/dist/dexie.mjs';
