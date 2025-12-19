import React, { useEffect, useRef, useState } from 'react';
import { Progress } from "@/components/ui/progress";
import { Brain, Focus, Activity, Eye, Zap } from 'lucide-react';
import { FaceMesh } from "@mediapipe/face_mesh";
import { Camera } from "@mediapipe/camera_utils";

const EngagementTracker: React.FC = () => {
    // Metrics
    const [attention, setAttention] = useState(0);
    const [interaction, setInteraction] = useState(0);
    const [progress, setProgress] = useState(0);
    const [aiResponse, setAiResponse] = useState("Initializing AI Witness provided by MediaPipe...");
    const [isModelLoaded, setIsModelLoaded] = useState(false);

    // Refs
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const cameraRef = useRef<Camera | null>(null);

    // Heuristics state
    const attentionScoreRef = useRef(50); // Rolling average

    useEffect(() => {
        const faceMesh = new FaceMesh({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
            }
        });

        faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        faceMesh.onResults(onResults);

        if (videoRef.current) {
            cameraRef.current = new Camera(videoRef.current, {
                onFrame: async () => {
                    if (videoRef.current) {
                        try {
                            await faceMesh.send({ image: videoRef.current });
                        } catch (e) {
                            console.error("MediaPipe Error:", e);
                        }
                    }
                },
                width: 640,
                height: 480
            });
            cameraRef.current.start();
        }

        return () => {
            // Cleanup if needed
        };
    }, []);

    const onResults = (results: any) => {
        setIsModelLoaded(true);
        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            const landmarks = results.multiFaceLandmarks[0];

            // 1. Calculate Attention (Based on Header Pose / Gaze Proxy)
            // Use nose tip (1) relative to ear midpoints (234, 454)
            // Simple approach: Nose X should be close to 0.5 (center)
            const nose = landmarks[1];
            const leftEar = landmarks[234];
            const rightEar = landmarks[454];

            // Calculate simple yaw (turning left/right)
            // Midpoint of ears X
            const earsMidX = (leftEar.x + rightEar.x) / 2;
            const yaw = nose.x - earsMidX; // roughly 0 if looking straight

            // If yaw is big -> Looking away
            const isLookingAtCamera = Math.abs(yaw) < 0.15; // Threshold for "centered"

            // Adjust rolling average
            if (isLookingAtCamera) {
                attentionScoreRef.current = Math.min(100, attentionScoreRef.current + 2);
                setAiResponse("Student is FOCUSED (Eyes on Screen)");
            } else {
                attentionScoreRef.current = Math.max(0, attentionScoreRef.current - 5); // Draw down faster
                setAiResponse("Student Looking Away (Attention Dropping)");
            }

            // 2. Interaction (Fake fluctuation for aliveness + blinking)
            // Blinking via eye landmarks (Left: 33, 133) (Right: 362, 263)
            // Just simulate for now based on attention
            setInteraction(Math.min(100, attentionScoreRef.current * 0.8 + Math.random() * 20));

            setAttention(Math.floor(attentionScoreRef.current));

        } else {
            // No face found
            attentionScoreRef.current = Math.max(0, attentionScoreRef.current - 5);
            setAttention(Math.floor(attentionScoreRef.current));
            setAiResponse("No Face Detected - Are you there?");
        }
    };

    // Progress bar simulation
    useEffect(() => {
        const interval = setInterval(() => {
            if (isModelLoaded) {
                setProgress(prev => (prev >= 100 ? 0 : prev + 1));
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [isModelLoaded]);


    return (
        <div className="h-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col p-4">
            <div className="relative w-40 h-52 mx-auto bg-slate-900 rounded-lg overflow-hidden border-2 border-slate-100 shadow-sm shrink-0">
                <video
                    ref={videoRef}
                    className="absolute inset-0 w-full h-full object-cover"
                    playsInline
                />

                {!isModelLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 z-10">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-4 space-y-4">
                <div className="space-y-3">
                    <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            <span>Attention</span>
                            <span>{attention}%</span>
                        </div>
                        <Progress value={attention} className="h-1.5 bg-slate-100" indicatorClassName={attention > 50 ? "bg-slate-900" : "bg-slate-500"} />
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            <span>Engagement</span>
                            <span>{interaction}%</span>
                        </div>
                        <Progress value={interaction} className="h-1.5 bg-slate-100" indicatorClassName="bg-slate-700" />
                    </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-2 mb-1">
                        <div className={`w-2 h-2 rounded-full ${attention > 50 ? 'bg-slate-900' : 'bg-slate-400'}`}></div>
                        <span className="text-xs font-bold text-slate-700 uppercase">Status</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        {aiResponse}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default EngagementTracker;
