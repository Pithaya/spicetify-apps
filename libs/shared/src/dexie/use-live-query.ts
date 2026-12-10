import React from 'react';
import { liveQuery } from './dexie';

type Monitor<T> = {
    hasResult: boolean;
    result: T;
    error: Error | null;
};

/**
 * Observe a Dexie query and re-render when its result changes.
 *
 * A port of `useLiveQuery` from `dexie-react-hooks`, which cannot be used here: it
 * imports `'dexie'`, loading the version-checking import wrapper this repository avoids
 * (see `@shared/dexie/dexie`). The query must run on the same Dexie copy that observes
 * it, so this one uses the private copy.
 * @param querier Function that queries the database.
 * @param deps Values that, when changed, re-run the query.
 * @param defaultResult Value returned until the query first resolves.
 * @returns The latest query result, or the default result before the first one.
 */
export function useLiveQuery<T>(
    querier: () => Promise<T> | T,
    deps?: unknown[],
): T | undefined;
export function useLiveQuery<T, TDefault>(
    querier: () => Promise<T> | T,
    deps: unknown[],
    defaultResult: TDefault,
): T | TDefault;
export function useLiveQuery<T, TDefault>(
    querier: () => Promise<T> | T,
    deps: unknown[] = [],
    defaultResult?: TDefault,
): T | TDefault | undefined {
    const monitor = React.useRef<Monitor<T | TDefault | undefined>>({
        hasResult: false,
        result: defaultResult,
        error: null,
    });
    const [, triggerUpdate] = React.useReducer((x: number) => x + 1, 0);

    const observable = React.useMemo(() => {
        const observable = liveQuery(querier);

        // Start from a value the observable already holds, so the first render shows it
        // instead of the default.
        if (
            !monitor.current.hasResult &&
            observable.hasValue?.() === true &&
            observable.getValue !== undefined
        ) {
            monitor.current.result = observable.getValue();
            monitor.current.hasResult = true;
        }

        return observable;
        // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run only when the caller's deps change, as dexie-react-hooks does
    }, deps);

    React.useDebugValue(monitor.current.result);

    React.useEffect(() => {
        const subscription = observable.subscribe(
            (value) => {
                const current = monitor.current;

                if (current.error !== null || current.result !== value) {
                    current.error = null;
                    current.result = value;
                    current.hasResult = true;
                    triggerUpdate();
                }
            },
            (error: unknown) => {
                const current = monitor.current;

                if (current.error !== error) {
                    current.error =
                        error instanceof Error
                            ? error
                            : new Error('Live query failed', { cause: error });
                    triggerUpdate();
                }
            },
        );

        return () => {
            subscription.unsubscribe();
        };
    }, [observable]);

    // Throw an error the query emitted, so an error boundary can catch it.
    if (monitor.current.error !== null) {
        throw monitor.current.error;
    }

    return monitor.current.result;
}
