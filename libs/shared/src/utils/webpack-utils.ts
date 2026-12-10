type WebpackModuleFactory = (...args: unknown[]) => unknown;

type WebpackRequire = ((id: string) => Record<string, unknown>) & {
    m: Record<string, WebpackModuleFactory>;
};

type WebpackChunkArray = {
    push: (
        chunk: [symbol[], object, (require: WebpackRequire) => void],
    ) => unknown;
};

let webpackRequire: WebpackRequire | null | undefined;

/**
 * Get the Spotify client's webpack `require`, the same way the Spicetify wrapper does.
 * @returns The require function, or null if the client's chunk array is not available.
 */
export function getWebpackRequire(): WebpackRequire | null {
    if (webpackRequire !== undefined) {
        return webpackRequire;
    }

    const globals = window as unknown as Record<
        string,
        WebpackChunkArray | undefined
    >;
    const chunks =
        globals.rspackChunk ??
        globals.rspackChunkclient_web ??
        globals.webpackChunkclient_web;

    webpackRequire = null;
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
 * Find the exports of the first Spotify client module whose source contains every given string.
 * Module ids and export names change between Spotify releases; the strings in a module's source are more stable.
 * @param sourceIncludes Strings that must all appear in the module's source.
 * @returns The module's exports, or null if no loaded module matches.
 */
export function findModuleBySource(
    sourceIncludes: string[],
): Record<string, unknown> | null {
    const require = getWebpackRequire();

    if (require === null) {
        return null;
    }

    for (const [id, factory] of Object.entries(require.m)) {
        const source = factory.toString();

        if (sourceIncludes.every((s) => source.includes(s))) {
            try {
                return require(id);
            } catch {
                return null;
            }
        }
    }

    return null;
}
