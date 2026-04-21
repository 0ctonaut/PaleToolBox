import * as BABYLON from '@babylonjs/core';

export function setupCoordinateSystem(scene: BABYLON.Scene): void {
    const gridSize = 20;
    const gridStep = 2;
    const axisColor = new BABYLON.Color3(0.5, 0.5, 0.5);
    const gridColor = new BABYLON.Color3(0.2, 0.2, 0.3);

    for (let i = -gridSize; i <= gridSize; i += gridStep) {
        if (i === 0) continue;

        const lineX = BABYLON.MeshBuilder.CreateLines(`gridX_${i}`, {
            points: [
                new BABYLON.Vector3(-gridSize, i, 0),
                new BABYLON.Vector3(gridSize, i, 0),
            ],
        }, scene);
        lineX.color = gridColor;

        const lineY = BABYLON.MeshBuilder.CreateLines(`gridY_${i}`, {
            points: [
                new BABYLON.Vector3(i, -gridSize, 0),
                new BABYLON.Vector3(i, gridSize, 0),
            ],
        }, scene);
        lineY.color = gridColor;
    }

    const xAxis = BABYLON.MeshBuilder.CreateLines('x_axis', {
        points: [
            new BABYLON.Vector3(-gridSize, 0, 0),
            new BABYLON.Vector3(gridSize, 0, 0),
        ],
    }, scene);
    xAxis.color = axisColor;

    const yAxis = BABYLON.MeshBuilder.CreateLines('y_axis', {
        points: [
            new BABYLON.Vector3(0, -gridSize, 0),
            new BABYLON.Vector3(0, gridSize, 0),
        ],
    }, scene);
    yAxis.color = axisColor;
}