// Components the Spicetify wrapper exposes at runtime that `spicetify.d.ts`
// (spicetify-cli's globals.d.ts, refreshed by `npm run update-types`) does not declare yet.
declare namespace Spicetify.ReactComponent {
    /**
     * Spotify's own submenu item, which Spicetify's `ContextMenu.SubMenu` renders.
     * Its children are rendered in a submenu that is positioned to stay on screen.
     *
     * Props: `displayText`, `leadingIcon`, `divider`, `depth`, `placement`.
     */
    const MenuSubMenuItem: any;
}
