import React, { useRef, useState, useEffect } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

const RealisticAvatar = ({ isSpeaking, gender, mood, position = [3.0, 0, 0], rotation = [0, 0, 0], modelScale = 2.2 }) => {
    const breathingRef = useRef()
    const headRef = useRef()
    const [model, setModel] = useState(null)
    const [morphTargets, setMorphTargets] = useState(null)
    const [isHovered, setIsHovered] = useState(false)
    const [blinkState, setBlinkState] = useState(1)

    // Ready Player Me avatar URLs
    const avatarUrls = {
        female: 'https://models.readyplayer.me/64bfa15f0e72c63d7c3934a6.glb',
        male: 'https://models.readyplayer.me/64bfa15f0e72c63d7c3934a7.glb'
    }

    // Load Ready Player Me avatar
    useEffect(() => {
        const loader = new GLTFLoader()
        const url = avatarUrls[gender] || avatarUrls.female

        loader.load(
            url,
            (gltf) => {
                setModel(gltf.scene)

                // Find morph targets for facial animation
                gltf.scene.traverse((child) => {
                    if (child.isMesh && child.morphTargetDictionary) {
                        setMorphTargets(child)
                    }
                })
            },
            undefined,
            (error) => {
                console.error('Error loading avatar:', error)
            }
        )
    }, [gender])

    // Smooth spring animation for hover
    const { scale } = useSpring({
        scale: isHovered ? 1.05 : 1,
        config: { tension: 300, friction: 10 }
    })

    // Animation loop
    useFrame((state) => {
        const time = state.clock.elapsedTime

        if (breathingRef.current) {
            // Gentle breathing and idle motion (applied to inner group)
            breathingRef.current.position.y = Math.sin(time * 1.5) * 0.03
            breathingRef.current.rotation.y = Math.sin(time * 0.3) * 0.05
        }

        if (headRef.current) {
            // Head movement when not speaking
            if (!isSpeaking) {
                headRef.current.rotation.y = Math.sin(time * 0.5) * 0.15
                headRef.current.rotation.x = Math.sin(time * 0.7) * 0.08
            } else {
                // Subtle nod when speaking
                headRef.current.rotation.x = Math.sin(time * 8) * 0.04
                headRef.current.rotation.y = Math.sin(time * 4) * 0.02
            }
        }

        // Realistic blinking
        if (Math.random() < 0.01) {
            setBlinkState(0.1)
            setTimeout(() => setBlinkState(1), 150)
        }

        // Lip sync animation with morph targets
        if (morphTargets && isSpeaking) {
            const mouthOpen = Math.abs(Math.sin(time * 15)) * 0.8
            const jawOpen = Math.abs(Math.sin(time * 15)) * 0.6

            // Animate morph targets for speech
            if (morphTargets.morphTargetInfluences) {
                morphTargets.morphTargetInfluences[0] = mouthOpen
                morphTargets.morphTargetInfluences[1] = jawOpen
                morphTargets.morphTargetInfluences[2] = Math.sin(time * 12) * 0.3
            }
        } else if (morphTargets && morphTargets.morphTargetInfluences) {
            // Reset morph targets when not speaking
            morphTargets.morphTargetInfluences[0] = 0
            morphTargets.morphTargetInfluences[1] = 0
            morphTargets.morphTargetInfluences[2] = mood === 'happy' ? 0.3 : 0
        }

        // Eye blinking
        if (morphTargets && morphTargets.morphTargetInfluences && morphTargets.morphTargetInfluences.length > 3) {
            morphTargets.morphTargetInfluences[3] = 1 - blinkState
        }
    })

    const AnimatedGroup = animated.group

    return (
        <group position={position} rotation={rotation}>
            <AnimatedGroup
                scale={scale}
                onPointerOver={() => setIsHovered(true)}
                onPointerOut={() => setIsHovered(false)}
            >
                <group ref={breathingRef}>
                    {model ? (
                        <primitive
                            ref={headRef}
                            object={model}
                            scale={modelScale}
                            position={[0, 0, 0]}
                            castShadow
                            receiveShadow
                        />
                    ) : (
                        // Fallback loading indicator
                        <group>
                            <mesh position={[0, 0.5, 0]}>
                                <sphereGeometry args={[0.5, 32, 32]} />
                                <meshStandardMaterial color="#FFD4A3" />
                            </mesh>
                            <mesh position={[0, -0.3, 0]}>
                                <cylinderGeometry args={[0.4, 0.5, 1, 32]} />
                                <meshStandardMaterial color="#2196F3" />
                            </mesh>
                        </group>
                    )}

                    {/* Additional lighting for the avatar */}
                    <pointLight position={[0, 1, 2]} intensity={0.5} color="#ffffff" />
                    <pointLight position={[-1, 0.5, 0]} intensity={0.3} color="#b8a9ff" />
                </group>
            </AnimatedGroup>
        </group>
    )
}

export default RealisticAvatar
