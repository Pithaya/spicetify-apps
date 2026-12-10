import { SpotifyIcon } from '@shared/components/ui/SpotifyIcon/SpotifyIcon';
import { getTranslation } from '@shared/utils/translations.utils';
import { findModuleBySource } from '@shared/utils/webpack-utils';
import React from 'react';
import { PlaylistSelectionMenu } from './PlaylistSelectionMenu';
import { SubmenuItem } from './SubmenuItem';

export type Props = {
    tracksUri: string[];
};

type NativeAddToPlaylistMenuItemType = (props: {
    uris: string[];
}) => JSX.Element | null;

let nativeAddToPlaylistMenuItem:
    | NativeAddToPlaylistMenuItemType
    | null
    | undefined;

/**
 * Find the "Add to playlist" menu item Spotify uses in its own track menus.
 * It brings the "Find a playlist" filter, the "New playlist" entry, playlist folders,
 * and a submenu that is positioned to stay on screen.
 */
function getNativeAddToPlaylistMenuItem(): NativeAddToPlaylistMenuItemType | null {
    if (nativeAddToPlaylistMenuItem !== undefined) {
        return nativeAddToPlaylistMenuItem;
    }

    const module = findModuleBySource([
        'contextmenu.find-playlist',
        'isSmartRecommendation',
    ]);
    const exports = module === null ? [] : Object.values(module);

    nativeAddToPlaylistMenuItem =
        exports.length === 1 && typeof exports[0] === 'function'
            ? (exports[0] as NativeAddToPlaylistMenuItemType)
            : null;

    return nativeAddToPlaylistMenuItem;
}

/**
 * "Add to playlist" menu item. Uses Spotify's own item when it can be found,
 * and falls back to a basic list of the user's playlists otherwise.
 */
export function AddToPlaylistMenuItem(props: Readonly<Props>): JSX.Element {
    const NativeAddToPlaylistMenuItem = getNativeAddToPlaylistMenuItem();

    if (NativeAddToPlaylistMenuItem !== null) {
        return <NativeAddToPlaylistMenuItem uris={props.tracksUri} />;
    }

    return (
        <SubmenuItem
            label={getTranslation(['contextmenu.add-to-playlist'])}
            submenu={<PlaylistSelectionMenu tracksUri={props.tracksUri} />}
            leadingIcon={<SpotifyIcon icon="plus2px" iconSize={16} />}
        />
    );
}
