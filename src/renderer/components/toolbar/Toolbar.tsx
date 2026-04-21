import React, { useState } from 'react';
import { useSceneStore } from '../../store/sceneStore';
import { useUIStore } from '../../store/uiStore';
import { useTaskStore } from '../../store/taskStore';

export const Toolbar: React.FC = () => {
    const { mode, setMode, curveFitMode, toggleCurveFit, selectedPoints, clearPoints, setFittedCurve } = useSceneStore();
    const { setShowInstructions } = useUIStore();
    const { addTask } = useTaskStore();
    const [degree, setDegree] = useState(2);
    const [isFitting, setIsFitting] = useState(false);

    const handleFit = async () => {
        if (selectedPoints.length < 2) {
            alert('Please add at least 2 points');
            return;
        }

        if (selectedPoints.length < degree + 1) {
            alert(`Need at least ${degree + 1} points for degree ${degree} polynomial`);
            return;
        }

        setIsFitting(true);

        try {
            const points = selectedPoints.map((p) => ({ x: p.x, y: p.y }));
            const result = await window.electronAPI.python.fitPolynomial(points, degree);

            const task: Parameters<typeof addTask>[0] = {
                id: `task_${Date.now()}`,
                name: 'python:fit-polynomial',
                status: 'completed',
                progress: 100,
                result: { success: true, data: result },
            };
            addTask(task);

            setFittedCurve(result);
        } catch (error) {
            console.error('Curve fitting error:', error);
            alert(`Curve fitting failed: ${error}`);
        } finally {
            setIsFitting(false);
        }
    };

    const handleCurveFitToggle = () => {
        toggleCurveFit();
        setShowInstructions(!curveFitMode, !curveFitMode ? 'Click on the workspace to add points' : '');
    };

    return (
        <div style={styles.toolbar}>
            <div style={styles.group}>
                <div style={styles.modeToggle}>
                    <button
                        style={{ ...styles.modeButton, ...(mode === '2d' ? styles.active : {}) }}
                        onClick={() => setMode('2d')}
                    >
                        2D
                    </button>
                    <button
                        style={{ ...styles.modeButton, ...(mode === '3d' ? styles.active : {}) }}
                        onClick={() => setMode('3d')}
                    >
                        3D
                    </button>
                </div>
            </div>

            <div style={styles.divider} />

            <div style={styles.group}>
                <button
                    style={{ ...styles.button, ...styles.secondary, ...(curveFitMode ? styles.active : {}) }}
                    onClick={handleCurveFitToggle}
                >
                    Curve Fitting
                </button>
            </div>

            <div style={styles.divider} />

            <div style={{ ...styles.group, display: curveFitMode ? 'flex' : 'none' }}>
                <div style={styles.degreeControl}>
                    <label>Degree:</label>
                    <input
                        type="number"
                        min="1"
                        max="10"
                        value={degree}
                        onChange={(e) => setDegree(parseInt(e.target.value) || 2)}
                        style={styles.input}
                    />
                </div>
                <button
                    style={{ ...styles.button, ...styles.primary }}
                    onClick={handleFit}
                    disabled={isFitting}
                >
                    {isFitting ? 'Fitting...' : 'Fit'}
                </button>
                <button
                    style={{ ...styles.button, ...styles.secondary }}
                    onClick={() => {
                        clearPoints();
                        setFittedCurve(null);
                    }}
                >
                    Clear Points
                </button>
            </div>

            <div style={{ ...styles.group, marginLeft: 'auto' }}>
                <button
                    style={{ ...styles.button, ...styles.secondary }}
                    onClick={() => {
                        clearPoints();
                        setFittedCurve(null);
                        useSceneStore.getState().clearAll();
                    }}
                >
                    Clear All
                </button>
            </div>
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    toolbar: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 20px',
        background: '#16213e',
        borderBottom: '1px solid #0f3460',
    },
    group: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    divider: {
        width: '1px',
        height: '24px',
        background: '#0f3460',
        margin: '0 8px',
    },
    modeToggle: {
        display: 'flex',
        background: '#0f3460',
        borderRadius: '6px',
        overflow: 'hidden',
    },
    modeButton: {
        padding: '8px 16px',
        border: 'none',
        borderRadius: '0',
        background: 'transparent',
        color: '#eee',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: 500,
    },
    button: {
        padding: '8px 16px',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: 500,
        transition: 'all 0.2s',
    },
    primary: {
        background: '#e94560',
        color: 'white',
    },
    secondary: {
        background: '#0f3460',
        color: '#eee',
    },
    active: {
        background: '#e94560',
        color: 'white',
    },
    degreeControl: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    input: {
        width: '60px',
        padding: '6px 8px',
        border: '1px solid #0f3460',
        borderRadius: '4px',
        background: '#0f3460',
        color: '#fff',
        textAlign: 'center',
    },
};
