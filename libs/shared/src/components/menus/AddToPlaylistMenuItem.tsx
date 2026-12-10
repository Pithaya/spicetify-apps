import { SpotifyIcon } from '@shared/components/ui/SpotifyIcon/SpotifyIcon';
import { getTranslation } from '@shared/utils/translations.utils';
import { findModuleBySource } from '@shared/utils/webpack-utils';
import React from 'react';
import { PlaylistSelectionMenu } from './PlaylistSelectionMenu';
import { SubmenuItem } from './SubmenuItem';

export type Props = {
    tracksUri: string[];
};

type NativeAddToPlaylistMenuItem = (props: { uris: string[] }) => JSX.Element;

let nativeMenuItem: NativeAddToPlaylistMenuItem | null | undefined;

/**
 * Find the "Add to playlist" item Spotify uses in its own track menus, once.
 * @returns The component, or null if this Spotify release doesn't have it where expected.
 */
function getNativeMenuItem(): NativeAddToPlaylistMenuItem | null {
    if (nativeMenuItem === undefined) {
        const exports = Object.values(
            findModuleBySource([
                'contextmenu.find-playlist',
                'isSmartRecommendation',
            ]) ?? {},
        );

        nativeMenuItem =
            exports.length === 1 && typeof exports[0] === 'function'
                ? (exports[0] as NativeAddToPlaylistMenuItem)
                : null;
    }

    return nativeMenuItem;
}

/**
 * "Add to playlist" menu item. Uses Spotify's own item, with its "Find a playlist" filter,
 * "New playlist" entry and playlist folders, and falls back to a list of the user's playlists.
 */
export function AddToPlaylistMenuItem(props: Readonly<Props>): JSX.Element {
    const NativeMenuItem = getNativeMenuItem();

    if (NativeMenuItem !== null) {
        return <NativeMenuItem uris={props.tracksUri} />;
    }

    return (
        <SubmenuItem
            label={getTranslation(['contextmenu.add-to-playlist'])}
            leadingIcon={<SpotifyIcon icon="plus2px" iconSize={16} />}
        >
            <PlaylistSelectionMenu tracksUri={props.tracksUri} />
        </SubmenuItem>
    );
}
