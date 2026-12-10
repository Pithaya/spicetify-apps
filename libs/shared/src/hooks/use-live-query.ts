import { liveQuery } from '@shared/db/dexie';
import { type DependencyList, useEffect, useState } from 'react';

/**
 * Run a Dexie query and re-render whenever its result changes.
 *
 * Use this rather than `useLiveQuery` from `dexie-react-hooks`, which imports the `'dexie'`
 * entry point (see `@shared/db/dexie`). The query has to run on the Dexie copy that observes it.
 * @param querier Function that queries the database.
 * @param deps Values that re-run the query when they change.
 * @param defaultResult Value returned until the query first resolves.
 * @returns The latest result, or the default result before the first one.
 */
export function useLiveQuery<T>(
    querier: () => Promise<T> | T,
    deps: DependencyList,
): T | undefined;
export function useLiveQuery<T, TDefault>(
    querier: () => Promise<T> | T,
    deps: DependencyList,
    defaultResult: TDefault,
): T | TDefault;
export function useLiveQuery<T, TDefault>(
    querier: () => Promise<T> | T,
    deps: DependencyList,
    defaultResult?: TDefault,
): T | TDefault | undefined {
    const [result, setResult] = useState<T | TDefault | undefined>(
        defaultResult,
    );
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        const subscription = liveQuery(querier).subscribe(
            (value) => {
                // Wrapped, so a function result isn't taken as a state updater.
                setResult(() => value);
                setError(null);
            },
            (error: unknown) => {
                setError(
                    error instanceof Error
                        ? error
                        : new Error('Live query failed', { cause: error }),
                );
            },
        );

        return () => {
            subscription.unsubscribe();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller's deps decide when the query re-runs
    }, deps);

    // Throw in render, so an error boundary can catch it.
    if (error !== null) {
        throw error;
    }

    return result;
}
