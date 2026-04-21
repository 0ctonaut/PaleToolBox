import { spawn, ChildProcess } from 'child_process';

export interface Point {
    x: number;
    y: number;
}

export interface FitResult {
    coefficients: number[];
    r2: number;
}

const PYTHON_SCRIPT = `
import json
import sys
import numpy as np

data = json.loads(sys.stdin.read())
points = data['points']
degree = data['degree']

x = np.array([p['x'] for p in points])
y = np.array([p['y'] for p in points])
n = len(x)

if n < degree + 1:
    print(json.dumps({'error': 'Not enough points'}))
    sys.exit(1)

if n == degree + 1:
    coeffs = np.polyfit(x, y, degree)
    r2 = 1.0
else:
    coeffs = np.polyfit(x, y, degree)
    y_pred = np.polyval(coeffs, x)
    ss_res = np.sum((y - y_pred) ** 2)
    ss_tot = np.sum((y - np.mean(y)) ** 2)
    r2 = 1 - (ss_res / ss_tot) if ss_tot != 0 else 0

print(json.dumps({
    'coefficients': coeffs.tolist(),
    'r2': float(r2)
}))
`;

export class PythonSubprocess {
    private static instance: PythonSubprocess | null = null;
    private process: ChildProcess | null = null;

    static getInstance(): PythonSubprocess {
        if (!PythonSubprocess.instance) {
            PythonSubprocess.instance = new PythonSubprocess();
        }
        return PythonSubprocess.instance;
    }

    async fitPolynomial(points: Point[], degree: number): Promise<FitResult> {
        return new Promise((resolve, reject) => {
            const py = spawn('python', ['-c', PYTHON_SCRIPT]);

            let result = '';
            let error = '';

            py.stdout.on('data', (data: Buffer) => {
                result += data.toString();
            });

            py.stderr.on('data', (data: Buffer) => {
                error += data.toString();
            });

            py.on('close', (code: number) => {
                if (code === 0) {
                    try {
                        resolve(JSON.parse(result));
                    } catch {
                        reject(new Error(`Failed to parse result: ${result}`));
                    }
                } else {
                    reject(new Error(error || `Python process exited with code ${code}`));
                }
            });

            py.stdin.write(JSON.stringify({ points, degree }));
            py.stdin.end();
        });
    }

    terminate(): void {
        if (this.process) {
            this.process.kill();
            this.process = null;
        }
    }
}
