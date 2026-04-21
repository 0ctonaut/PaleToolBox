import { ipcMain } from 'electron';
import { taskQueue } from './taskQueue';
import { PythonSubprocess } from '../native/python';

export function registerIpcHandlers(): void {
    ipcMain.handle('python:fit-polynomial', async (_event, points, degree) => {
        const python = PythonSubprocess.getInstance();
        return python.fitPolynomial(points, degree);
    });

    ipcMain.handle('task:submit', async (_event, name: string, input: unknown) => {
        return taskQueue.submit(name, input);
    });

    ipcMain.handle('task:cancel', async (_event, taskId: string) => {
        taskQueue.cancel(taskId);
    });

    ipcMain.handle('task:getStatus', async (_event, taskId: string) => {
        return taskQueue.getStatus(taskId);
    });
}
