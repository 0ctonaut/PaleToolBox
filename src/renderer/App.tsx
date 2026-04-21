import React from 'react';
import { Toolbar } from './components/toolbar/Toolbar';
import { Viewport } from './components/viewport/Viewport';
import { InfoPanel } from './components/panels/InfoPanel';
import { Instructions } from './components/panels/Instructions';

export const App: React.FC = () => {
    return (
        <div style={styles.app}>
            <Toolbar />
            <div style={styles.workspace}>
                <div style={styles.viewportContainer}>
                    <Viewport />
                    <InfoPanel />
                    <Instructions />
                </div>
            </div>
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    app: {
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: '#1a1a2e',
        color: '#eee',
    },
    workspace: {
        flex: 1,
        position: 'relative',
    },
    viewportContainer: {
        width: '100%',
        height: '100%',
        position: 'relative',
    },
};
