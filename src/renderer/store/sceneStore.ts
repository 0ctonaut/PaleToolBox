import { create } from 'zustand';

export interface Point {
    x: number;
    y: number;
    z: number;
}

export interface FitResult {
    coefficients: number[];
    r2: number;
}

interface SceneState {
    mode: '2d' | '3d';
    curveFitMode: boolean;
    selectedPoints: Point[];
    fittedCurve: FitResult | null;
    setMode: (mode: '2d' | '3d') => void;
    toggleCurveFit: () => void;
    addPoint: (point: Point) => void;
    removePoint: (index: number) => void;
    clearPoints: () => void;
    setFittedCurve: (result: FitResult | null) => void;
    clearAll: () => void;
}

export const useSceneStore = create<SceneState>((set) => ({
    mode: '2d',
    curveFitMode: false,
    selectedPoints: [],
    fittedCurve: null,

    setMode: (mode) => set({ mode }),

    toggleCurveFit: () => set((state) => ({ curveFitMode: !state.curveFitMode })),

    addPoint: (point) => set((state) => ({
        selectedPoints: [...state.selectedPoints, point],
    })),

    removePoint: (index) => set((state) => ({
        selectedPoints: state.selectedPoints.filter((_, i) => i !== index),
    })),

    clearPoints: () => set({ selectedPoints: [], fittedCurve: null }),

    setFittedCurve: (result) => set({ fittedCurve: result }),

    clearAll: () => set({ selectedPoints: [], fittedCurve: null, curveFitMode: false }),
}));
