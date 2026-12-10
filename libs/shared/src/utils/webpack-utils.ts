type WebpackRequire = ((id: string) => Record<string, unknown>) & {
    m: Record<string, () => unknown>;
};

type WebpackChunks = {
    push: (
        chunk: [symbol[], object, (require: WebpackRequire) => void],
    ) => void;
};

/**
 * Get the Spotify client's webpack `require`, the same way the Spicetify wrapper does.
 * @returns The require function, or null if the client's chunk array is not available.
 */
function getWebpackRequire(): WebpackRequire | null {
    const globals = window as unknown as Record<
        string,
        WebpackChunks | undefined
    >;
    const chunks =
        globals.rspackChunk ??
        globals.rspackChunkclient_web ??
        globals.webpackChunkclient_web;

    let webpackRequire: WebpackRequire | null = null;
    chunks?.push([
        [Symbol('spicetify-apps')],
        {},
        (require) => {
            webpackRequire = require;
        },
    ]);

    return webpackRequire;
}

/**
 * Find the exports of the Spotify client module whose source contains every given marker.
 * Module ids and export names change between Spotify releases, so this matches on strings
 * in the module's source, as the Spicetify wrapper does for `Spicetify.ReactComponent`.
 * Modules Spicetify adds (`spicetify-routes-*`, i.e. custom apps) are skipped: the caller's
 * own bundle contains the markers too.
 * @param markers Strings that must all appear in the module's source.
 * @returns The module's exports, or null if no single loaded module matches.
 */
export function findModuleBySource(
    markers: string[],
): Record<string, unknown> | null {
    const require = getWebpackRequire();

    if (require === null) {
        return null;
    }

    const ids = Object.keys(require.m).filter((id) => {
        if (id.startsWith('spicetify-')) {
            return false;
        }

        const source = require.m[id].toString();
        return markers.every((marker) => source.includes(marker));
    });

    return ids.length === 1 ? require(ids[0]) : null;
}
