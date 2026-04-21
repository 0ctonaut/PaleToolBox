import { contextBridge, ipcRenderer } from 'electron';

export interface Point {
    x: number;
    y: number;
}

export interface FitResult {
    coefficients: number[];
    r2: number;
}

export interface TaskResult {
    success: boolean;
    data?: unknown;
    error?: string;
}

export interface Task {
    id: string;
    name: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    progress: number;
    result?: TaskResult;
}

export interface ElectronAPI {
    python: {
        fitPolynomial: (points: Point[], degree: number) => Promise<FitResult>;
    };
    task: {
        submit: (name: string, input: unknown) => Promise<string>;
        cancel: (taskId: string) => Promise<void>;
        getStatus: (taskId: string) => Promise<Task>;
    };
}

contextBridge.exposeInMainWorld('electronAPI', {
    python: {
        fitPolynomial: (points: Point[], degree: number) =>
            ipcRenderer.invoke('python:fit-polynomial', points, degree),
    },
    task: {
        submit: (name: string, input: unknown) =>
            ipcRenderer.invoke('task:submit', name, input),
        cancel: (taskId: string) =>
            ipcRenderer.invoke('task:cancel', taskId),
        getStatus: (taskId: string) =>
            ipcRenderer.invoke('task:getStatus', taskId),
    },
});