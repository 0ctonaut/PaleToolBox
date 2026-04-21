import React from 'react';
import { useUIStore } from '../../store/uiStore';

export const Instructions: React.FC = () => {
    const { showInstructions, instructions } = useUIStore();

    if (!showInstructions) {
        return null;
    }

    return (
        <div style={styles.container}>
            {instructions}
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    container: {
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(22, 33, 62, 0.9)',
        padding: '10px 20px',
        borderRadius: '20px',
        fontSize: '13px',
        color: '#aaa',
        border: '1px solid #0f3460',
    },
};
