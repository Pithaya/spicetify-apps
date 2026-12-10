// Dexie's core build has no declaration file of its own: it is the same API as the
// package entry point, so borrow those types. See @shared/dexie/dexie.
declare module 'dexie/dist/dexie.mjs' {
    export * from 'dexie';
    export { default } from 'dexie';
}
