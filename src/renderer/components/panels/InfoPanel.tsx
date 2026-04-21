import React from 'react';
import { useSceneStore } from '../../store/sceneStore';

export const InfoPanel: React.FC = () => {
    const { selectedPoints, fittedCurve } = useSceneStore();

    if (selectedPoints.length === 0) {
        return null;
    }

    const degree = fittedCurve ? fittedCurve.coefficients.length - 1 : 0;

    return (
        <div style={styles.panel}>
            <h3 style={styles.title}>Curve Fitting Results</h3>

            <div style={styles.section}>
                <div style={styles.row}>
                    <span style={styles.label}>Points:</span>
                    <span style={styles.value}>{selectedPoints.length}</span>
                </div>
            </div>

            <div style={styles.section}>
                <div style={styles.sectionTitle}>Coordinates:</div>
                {selectedPoints.map((point, index) => (
                    <div key={index} style={styles.coordRow}>
                        P{index + 1}: ({point.x.toFixed(2)}, {point.y.toFixed(2)})
                    </div>
                ))}
            </div>

            {fittedCurve && (
                <>
                    <div style={styles.section}>
                        <div style={styles.sectionTitle}>Polynomial Degree:</div>
                        <div style={styles.row}>
                            <span style={styles.value}>{degree}</span>
                        </div>
                    </div>

                    <div style={styles.section}>
                        <div style={styles.sectionTitle}>Coefficients:</div>
                        {fittedCurve.coefficients.map((c, i) => (
                            <div key={i} style={styles.coeffRow}>
                                a{degree - i}: {c.toFixed(6)}
                            </div>
                        ))}
                    </div>

                    <div style={styles.section}>
                        <div style={styles.row}>
                            <span style={styles.label}>R² Score:</span>
                            <span style={styles.value}>{fittedCurve.r2.toFixed(6)}</span>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    panel: {
        position: 'absolute',
        top: '10px',
        right: '10px',
        background: 'rgba(22, 33, 62, 0.95)',
        padding: '16px',
        borderRadius: '8px',
        border: '1px solid #0f3460',
        minWidth: '250px',
        maxHeight: '80%',
        overflowY: 'auto',
    },
    title: {
        marginBottom: '12px',
        color: '#e94560',
        fontSize: '14px',
    },
    section: {
        marginBottom: '12px',
    },
    sectionTitle: {
        color: '#888',
        fontSize: '12px',
        marginBottom: '8px',
    },
    row: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '8px',
        fontSize: '13px',
    },
    label: {
        color: '#888',
    },
    value: {
        color: '#fff',
        fontFamily: 'monospace',
    },
    coordRow: {
        fontSize: '12px',
        color: '#fff',
        fontFamily: 'monospace',
        marginBottom: '4px',
    },
    coeffRow: {
        fontSize: '12px',
        color: '#fff',
        fontFamily: 'monospace',
        paddingLeft: '10px',
        marginBottom: '4px',
    },
};
