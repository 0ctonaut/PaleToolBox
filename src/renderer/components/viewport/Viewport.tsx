import React, { useEffect, useRef } from 'react';
import * as BABYLON from '@babylonjs/core';
import { useSceneStore } from '../../store/sceneStore';
import { setupCoordinateSystem } from './setupCoordinateSystem';

export const Viewport: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<BABYLON.Engine | null>(null);
    const sceneRef = useRef<BABYLON.Scene | null>(null);
    const cameraRef = useRef<BABYLON.FreeCamera | null>(null);
    const pointSpheresRef = useRef<BABYLON.Mesh[]>([]);

    const { mode, curveFitMode, selectedPoints, fittedCurve, addPoint } = useSceneStore();

    useEffect(() => {
        if (!canvasRef.current) return;

        const engine = new BABYLON.Engine(canvasRef.current, true, {
            preserveDrawingBuffer: true,
            stencil: true,
        });
        engineRef.current = engine;

        const scene = new BABYLON.Scene(engine);
        scene.clearColor = new BABYLON.Color4(0.05, 0.05, 0.1, 1);
        scene.useRightHandedSystem = true;
        sceneRef.current = scene;

        const camera = new BABYLON.FreeCamera(
            'camera',
            new BABYLON.Vector3(0, 0, 20),
            scene
        );
        camera.setTarget(BABYLON.Vector3.Zero());
        cameraRef.current = camera;

        let rightMouseDown = false;
        const keys: Set<string> = new Set();
        const moveSpeed = 0.15;
        const rotateSpeed = 0.005;

        const onKeyDown = (e: KeyboardEvent) => {
            keys.add(e.key.toLowerCase());
        };

        const onKeyUp = (e: KeyboardEvent) => {
            keys.delete(e.key.toLowerCase());
        };

        const onPointerDown = (e: PointerEvent) => {
            if (e.button === 2) {
                rightMouseDown = true;
                canvasRef.current?.requestPointerLock();
            }
        };

        const onPointerUp = (e: PointerEvent) => {
            if (e.button === 2) {
                rightMouseDown = false;
                document.exitPointerLock();
            }
        };

        const onMouseMove = (e: PointerEvent) => {
            if (!rightMouseDown || !cameraRef.current || !sceneRef.current) return;

            const currentMode = useSceneStore.getState().mode;

            if (currentMode === '2d') {
                cameraRef.current.position.x -= e.movementX * 0.02;
                cameraRef.current.position.y += e.movementY * 0.02;
            } else {
                cameraRef.current.rotation.y -= e.movementX * rotateSpeed;
                cameraRef.current.rotation.x -= e.movementY * rotateSpeed;
            }
        };

        const updateMovement = () => {
            if (!cameraRef.current) return;

            const currentMode = useSceneStore.getState().mode;
            if (currentMode !== '3d') return;

            const ry = cameraRef.current.rotation.y;
            const rx = cameraRef.current.rotation.x;

            const forward = new BABYLON.Vector3(0, 0, -1);
            const right = new BABYLON.Vector3(1, 0, 0);

            const rotationMatrix = BABYLON.Matrix.RotationYawPitchRoll(ry, rx, 0);
            const transformedForward = BABYLON.Vector3.TransformNormal(forward, rotationMatrix);
            const transformedRight = BABYLON.Vector3.TransformNormal(right, rotationMatrix);

            if (keys.has('w')) {
                cameraRef.current.position.addInPlace(transformedForward.scale(moveSpeed));
            }
            if (keys.has('s')) {
                cameraRef.current.position.addInPlace(transformedForward.scale(-moveSpeed));
            }
            if (keys.has('a')) {
                cameraRef.current.position.addInPlace(transformedRight.scale(-moveSpeed));
            }
            if (keys.has('d')) {
                cameraRef.current.position.addInPlace(transformedRight.scale(moveSpeed));
            }
            if (keys.has('q')) {
                cameraRef.current.position.y -= moveSpeed;
            }
            if (keys.has('e')) {
                cameraRef.current.position.y += moveSpeed;
            }
        };

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        canvasRef.current?.addEventListener('pointerdown', onPointerDown);
        canvasRef.current?.addEventListener('pointerup', onPointerUp);
        canvasRef.current?.addEventListener('pointermove', onMouseMove);

        engine.runRenderLoop(() => {
            updateMovement();
            scene.render();
        });

        const ambientLight = new BABYLON.HemisphericLight('ambient', new BABYLON.Vector3(0, 1, 0), scene);
        ambientLight.intensity = 0.8;

        const directionalLight = new BABYLON.DirectionalLight('directional', new BABYLON.Vector3(-1, -2, -1), scene);
        directionalLight.intensity = 0.6;

        setupCoordinateSystem(scene);

        const pickPlane = BABYLON.MeshBuilder.CreateGround('pickPlane', { width: 100, height: 100 }, scene);
        pickPlane.visibility = 0;
        pickPlane.isPickable = true;

        const whiteSphere = BABYLON.MeshBuilder.CreateSphere('whiteSphere', { diameter: 0.5 }, scene);
        whiteSphere.position = new BABYLON.Vector3(0, 0, 0);
        const whiteMat = new BABYLON.StandardMaterial('whiteMat', scene);
        whiteMat.diffuseColor = new BABYLON.Color3(1, 1, 1);
        whiteSphere.material = whiteMat;

        const redSphere = BABYLON.MeshBuilder.CreateSphere('redSphere', { diameter: 0.5 }, scene);
        redSphere.position = new BABYLON.Vector3(1, 0, 0);
        const redMat = new BABYLON.StandardMaterial('redMat', scene);
        redMat.diffuseColor = new BABYLON.Color3(1, 0, 0);
        redSphere.material = redMat;

        const greenSphere = BABYLON.MeshBuilder.CreateSphere('greenSphere', { diameter: 0.5 }, scene);
        greenSphere.position = new BABYLON.Vector3(0, 1, 0);
        const greenMat = new BABYLON.StandardMaterial('greenMat', scene);
        greenMat.diffuseColor = new BABYLON.Color3(0, 1, 0);
        greenSphere.material = greenMat;

        const blueSphere = BABYLON.MeshBuilder.CreateSphere('blueSphere', { diameter: 0.5 }, scene);
        blueSphere.position = new BABYLON.Vector3(0, 0, 1);
        const blueMat = new BABYLON.StandardMaterial('blueMat', scene);
        blueMat.diffuseColor = new BABYLON.Color3(0, 0, 1);
        blueSphere.material = blueMat;

        const handleResize = () => {
            engine.resize();
        };
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            canvasRef.current?.removeEventListener('pointerdown', onPointerDown);
            canvasRef.current?.removeEventListener('pointerup', onPointerUp);
            canvasRef.current?.removeEventListener('pointermove', onMouseMove);
            engine.dispose();
        };
    }, []);

    useEffect(() => {
        if (!cameraRef.current) return;

        cameraRef.current.position = new BABYLON.Vector3(0, 0, 20);
        cameraRef.current.rotation = BABYLON.Vector3.Zero();
        cameraRef.current.setTarget(BABYLON.Vector3.Zero());
    }, [mode]);

    useEffect(() => {
        if (!canvasRef.current || !sceneRef.current || !curveFitMode) return;

        const handleClick = (e: PointerEvent) => {
            if (!curveFitMode) return;

            const rect = canvasRef.current!.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const pickResult = sceneRef.current!.pick(x, y);
            if (pickResult?.hit && pickResult.pickedPoint) {
                addPoint({
                    x: pickResult.pickedPoint.x,
                    y: pickResult.pickedPoint.y,
                    z: pickResult.pickedPoint.z,
                });
            }
        };

        canvasRef.current.addEventListener('pointerdown', handleClick);

        return () => {
            canvasRef.current?.removeEventListener('pointerdown', handleClick);
        };
    }, [curveFitMode, addPoint]);

    useEffect(() => {
        if (!sceneRef.current) return;

        pointSpheresRef.current.forEach(sphere => sphere.dispose());
        pointSpheresRef.current = [];

        selectedPoints.forEach((point, index) => {
            const sphere = BABYLON.MeshBuilder.CreateSphere(`selectedPoint_${index}`, { diameter: 0.3 }, sceneRef.current!);
            sphere.position = new BABYLON.Vector3(point.x, point.y, point.z);
            const mat = new BABYLON.StandardMaterial(`pointMat_${index}`, sceneRef.current!);
            mat.diffuseColor = new BABYLON.Color3(1, 1, 0);
            mat.emissiveColor = new BABYLON.Color3(0.3, 0.3, 0);
            sphere.material = mat;
            pointSpheresRef.current.push(sphere);
        });
    }, [selectedPoints]);

    useEffect(() => {
        if (!sceneRef.current) return;

        const existingCurve = sceneRef.current.getMeshByName('fittedCurve');
        if (existingCurve) existingCurve.dispose();

        if (!fittedCurve || !fittedCurve.coefficients || fittedCurve.coefficients.length === 0) return;

        const coeffs = fittedCurve.coefficients;
        const points: BABYLON.Vector3[] = [];
        const xMin = Math.min(...selectedPoints.map(p => p.x));
        const xMax = Math.max(...selectedPoints.map(p => p.x));
        const step = (xMax - xMin) / 100 || 0.1;

        for (let x = xMin - 1; x <= xMax + 1; x += step) {
            let y = 0;
            for (let i = 0; i < coeffs.length; i++) {
                y += coeffs[i] * Math.pow(x, coeffs.length - 1 - i);
            }
            points.push(new BABYLON.Vector3(x, y, 0));
        }

        const curve = BABYLON.MeshBuilder.CreateLines('fittedCurve', { points }, sceneRef.current);
        curve.color = new BABYLON.Color3(0, 1, 1);
    }, [fittedCurve, selectedPoints]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                width: '100%',
                height: '100%',
                display: 'block',
                touchAction: 'none',
            }}
            tabIndex={0}
        />
    );
};
