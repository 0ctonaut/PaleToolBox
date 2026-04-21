import { PythonSubprocess } from '../native/python';

export interface Task {
    id: string;
    name: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    progress: number;
    result?: {
        success: boolean;
        data?: unknown;
        error?: string;
    };
    cancelToken?: AbortController;
}

class TaskQueue {
    private tasks: Map<string, Task> = new Map();
    private python = PythonSubprocess.getInstance();

    async submit(name: string, input: unknown): Promise<string> {
        const taskId = `task_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        const task: Task = {
            id: taskId,
            name,
            status: 'pending',
            progress: 0,
        };
        this.tasks.set(taskId, task);

        this.executeTask(task, input);

        return taskId;
    }

    private async executeTask(task: Task, input: unknown): Promise<void> {
        task.status = 'running';
        task.progress = 0;

        const cancelToken = new AbortController();
        task.cancelToken = cancelToken;

        try {
            if (task.name === 'python:fit-polynomial') {
                const { points, degree } = input as { points: { x: number; y: number }[]; degree: number };
                task.progress = 50;

                const result = await this.python.fitPolynomial(points, degree);

                task.progress = 100;
                task.status = 'completed';
                task.result = { success: true, data: result };
            } else {
                throw new Error(`Unknown task: ${task.name}`);
            }
        } catch (error) {
            task.status = 'failed';
            task.result = {
                success: false,
                error: error instanceof Error ? error.message : String(error),
            };
        }
    }

    cancel(taskId: string): void {
        const task = this.tasks.get(taskId);
        if (task && task.cancelToken) {
            task.cancelToken.abort();
        }
    }

    getStatus(taskId: string): Task | undefined {
        return this.tasks.get(taskId);
    }

    listTasks(): Task[] {
        return Array.from(this.tasks.values());
    }
}

export const taskQueue = new TaskQueue();
