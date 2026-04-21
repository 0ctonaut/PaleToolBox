import { create } from 'zustand';

interface UIState {
    showInfoPanel: boolean;
    showInstructions: boolean;
    instructions: string;
    activePanel: string | null;
    setShowInfoPanel: (show: boolean) => void;
    setShowInstructions: (show: boolean, text?: string) => void;
    setActivePanel: (panel: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
    showInfoPanel: false,
    showInstructions: false,
    instructions: '',
    activePanel: null,

    setShowInfoPanel: (show) => set({ showInfoPanel: show }),

    setShowInstructions: (show, text = '') => set({
        showInstructions: show,
        instructions: text,
    }),

    setActivePanel: (panel) => set({ activePanel: panel }),
}));
