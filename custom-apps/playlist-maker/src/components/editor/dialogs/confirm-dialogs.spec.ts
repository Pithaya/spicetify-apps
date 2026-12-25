import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog';
import { ConfirmLoadDialog } from './ConfirmLoadDialog';
import { ConfirmNewDialog } from './ConfirmNewDialog';

const state = vi.hoisted(() => ({
    showConfirmDeleteModal: false,
    showConfirmLoadModal: false,
    showConfirmNewModal: false,
    selectedWorkflow: null,
    setShowConfirmDeleteModal: vi.fn(),
    setShowConfirmLoadModal: vi.fn(),
    setShowConfirmNewModal: vi.fn(),
    loadWorkflow: vi.fn(),
    resetState: vi.fn(),
    confirmDialog: vi.fn((props: { isOpen: boolean; titleText: string }) => {
        void props;
        return null;
    }),
}));

vi.mock('custom-apps/playlist-maker/src/stores/dialog-store', () => ({
    default: (selector: (value: typeof state) => unknown) => selector(state),
}));
vi.mock('custom-apps/playlist-maker/src/stores/store', () => ({
    default: (selector: (value: typeof state) => unknown) => selector(state),
}));
vi.mock('custom-apps/playlist-maker/src/db/workflows/workflow-db', () => ({
    deleteWorkflow: vi.fn(),
    getWorkflow: vi.fn(),
}));

describe('workflow confirmation dialogs', () => {
    beforeEach(() => {
        state.showConfirmDeleteModal = false;
        state.showConfirmLoadModal = false;
        state.showConfirmNewModal = false;
        state.confirmDialog.mockClear();
        vi.stubGlobal('Spicetify', {
            ReactComponent: { ConfirmDialog: state.confirmDialog },
        });
    });

    it.each([
        [ConfirmDeleteDialog, 'showConfirmDeleteModal', 'Delete workflow'],
        [ConfirmLoadDialog, 'showConfirmLoadModal', 'Load workflow'],
        [ConfirmNewDialog, 'showConfirmNewModal', 'Create new workflow'],
    ] as const)('only mounts %s when open', (Dialog, flag, title) => {
        renderToStaticMarkup(createElement(Dialog));
        expect(state.confirmDialog).not.toHaveBeenCalled();

        state[flag] = true;
        renderToStaticMarkup(createElement(Dialog));
        expect(state.confirmDialog).toHaveBeenCalledOnce();
        expect(state.confirmDialog.mock.calls[0]?.[0]).toMatchObject({
            isOpen: true,
            titleText: title,
        });
    });
});
