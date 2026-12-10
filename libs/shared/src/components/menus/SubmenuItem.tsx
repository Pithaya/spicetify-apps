import React, { type PropsWithChildren } from 'react';

export type Props = PropsWithChildren<{
    label: string;
    leadingIcon?: JSX.Element;
}>;

/**
 * Menu item that opens its children in a submenu, using Spotify's own submenu item.
 */
export function SubmenuItem(props: Readonly<Props>): JSX.Element {
    return (
        <Spicetify.ReactComponent.MenuSubMenuItem
            displayText={props.label}
            leadingIcon={props.leadingIcon}
        >
            {props.children}
        </Spicetify.ReactComponent.MenuSubMenuItem>
    );
}
