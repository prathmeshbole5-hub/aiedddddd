import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

const Blackboard = ({
    title = "AI Teacher",
    content = ["Mathematics", "Science", "Languages"],
    position = [0, 1, -3] as [number, number, number],
    size = [6, 4] as [number, number],
    fontUrl
}) => {
    const groupRef = useRef()
    const [width, height] = size

    // Debug logging
    React.useEffect(() => {
        console.log('[Blackboard] Component mounted/updated');
        console.log('[Blackboard] Title:', title);
        console.log('[Blackboard] Content length:', content?.length);
        console.log('[Blackboard] Content:', content);
        console.log('[Blackboard] Font URL:', fontUrl);
    }, [title, content, fontUrl]);

    // Ensure content is an array
    const safeContent = Array.isArray(content) ? content : ["Loading content..."];
    
    console.log('[Blackboard] Safe content to render:', safeContent.length, 'lines');

    // Create subtle texture for blackboard surface
    const boardTexture = React.useMemo(() => {
        const canvas = document.createElement('canvas')
        canvas.width = 512
        canvas.height = 512
        const ctx = canvas.getContext('2d')

        // Dark green/black base
        ctx.fillStyle = '#1a3d1a'
        ctx.fillRect(0, 0, 512, 512)

        // Add subtle noise/grain for texture
        for (let i = 0; i < 2000; i++) {
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.03})`
            ctx.fillRect(Math.random() * 512, Math.random() * 512, 1, 1)
        }

        // Add subtle vignette
        const gradient = ctx.createRadialGradient(256, 256, 100, 256, 256, 356)
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)')
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)')
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, 512, 512)

        const texture = new THREE.CanvasTexture(canvas)
        return texture
    }, [])

    return (
        <group ref={groupRef} position={position}>
            {/* Main Blackboard Surface */}
            <mesh receiveShadow>
                <planeGeometry args={[width, height]} />
                <meshStandardMaterial
                    map={boardTexture}
                    roughness={0.8}
                    metalness={0.1}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Wooden Frame - Top */}
            <mesh position={[0, height / 2 + 0.08, 0.02]} castShadow>
                <boxGeometry args={[width + 0.2, 0.15, 0.1]} />
                <meshStandardMaterial
                    color="#6B4423"
                    roughness={0.7}
                    metalness={0.1}
                />
            </mesh>

            {/* Wooden Frame - Bottom */}
            <mesh position={[0, -height / 2 - 0.08, 0.02]} castShadow>
                <boxGeometry args={[width + 0.2, 0.15, 0.1]} />
                <meshStandardMaterial
                    color="#6B4423"
                    roughness={0.7}
                    metalness={0.1}
                />
            </mesh>

            {/* Wooden Frame - Left */}
            <mesh position={[-width / 2 - 0.08, 0, 0.02]} castShadow>
                <boxGeometry args={[0.15, height + 0.3, 0.1]} />
                <meshStandardMaterial
                    color="#6B4423"
                    roughness={0.7}
                    metalness={0.1}
                />
            </mesh>

            {/* Wooden Frame - Right */}
            <mesh position={[width / 2 + 0.08, 0, 0.02]} castShadow>
                <boxGeometry args={[0.15, height + 0.3, 0.1]} />
                <meshStandardMaterial
                    color="#6B4423"
                    roughness={0.7}
                    metalness={0.1}
                />
            </mesh>

            {/* Chalk Tray at Bottom */}
            <mesh position={[0, -height / 2 - 0.15, 0.08]} castShadow>
                <boxGeometry args={[width, 0.08, 0.12]} />
                <meshStandardMaterial
                    color="#8B6F47"
                    roughness={0.6}
                    metalness={0.1}
                />
            </mesh>

            {/* Title Text - Chalk Style */}
            <Text
                position={[0, height / 2 - 0.35, 0.05]}
                fontSize={0.38}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
                outlineWidth={0.008}
                outlineColor="#f0f0f0"
                maxWidth={5.5}
                textAlign="center"
                overflowWrap="break-word"
                font={fontUrl}
                depthOffset={-1}
            >
                {title}
            </Text>

            {/* Content Lines - Equations/Keywords */}
            {safeContent && safeContent.length > 0 ? safeContent.map((line, index) => {
                // Skip empty lines for rendering but maintain spacing
                if (!line || line.trim() === '') {
                    return (
                        <group key={index} />
                    );
                }
                
                // Dynamic spacing - more adaptive for different content lengths
                const lineSpacing = safeContent.length > 12 ? 0.24 : safeContent.length > 8 ? 0.28 : 0.32;
                const yPos = height / 2 - 0.85 - (index * lineSpacing);
                
                // Check if line would be below the bottom frame (with margin)
                if (yPos < -height / 2 + 0.35) {
                    console.log(`[Blackboard] Line ${index} cut off at yPos ${yPos}`);
                    return null;
                }

                return (
                    <Text
                        key={index}
                        position={[0, yPos, 0.05]}
                        fontSize={0.22}
                        color="#ffffff"
                        anchorX="center"
                        anchorY="middle"
                        outlineWidth={0.006}
                        outlineColor="#f0f0f0"
                        maxWidth={5.8}
                        textAlign="center"
                        overflowWrap="break-word"
                        font={fontUrl}
                        lineHeight={1.2}
                        depthOffset={-1}
                    >
                        {line}
                    </Text>
                );
            }) : (
                <Text
                    position={[0, 0, 0.05]}
                    fontSize={0.25}
                    color="#ffff00"
                    anchorX="center"
                    anchorY="middle"
                    outlineWidth={0.008}
                    outlineColor="#ff0000"
                >
                    No content available
                </Text>
            )}

            {/* Subtle ambient light for blackboard */}
            <pointLight position={[0, 0, 1]} intensity={0.3} color="#ffffff" />
        </group>
    )
}

export default Blackboard
