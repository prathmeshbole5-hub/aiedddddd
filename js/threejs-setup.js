// Three.js Setup for 3D Avatar and Classroom Scenes

class EnthusiasticThreeJSManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;

        this.avatar = null;
        this.avatarMouth = null;       // mouth mesh for lip-sync

        this.previewScene = null;
        this.previewCamera = null;
        this.previewRenderer = null;
        this.previewAvatar = null;
        this.previewAvatarMouth = null;

        this.classroomStudents = [];
        this.animationId = null;

        this.config = {
            avatarContainer: "avatar-container",
            classroomContainer: "classroom-container",
            previewContainer: "avatar-preview-container",
            enableShadows: true,
            enableLighting: true,
            animationSpeed: 1.0,
            culturalElements: {
                colors: ["#FF6B6B", "#4ECDC4", "#FFD93D", "#6C5CE7"],
                patterns: ["traditional", "modern", "playful"],
                accessories: ["bindi", "glasses", "scarf"]
            }
        };

        this.initMainScene();
        this.initPreviewScene();

        window.addEventListener("resize", () => this.handleResize());
    }

    /**
     * Initialize the main 3D scene with avatar and classroom
     */
    initMainScene() {
        console.log("Initializing main 3D scene");

        const container = document.getElementById(this.config.avatarContainer);
        if (!container) {
            console.error("Avatar container element not found:", this.config.avatarContainer);
            return;
        }

        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xf0f4f8);

        // Camera
        const aspect = container.clientWidth / container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);
        this.camera.position.set(0, 1.6, 3);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            canvas: document.getElementById("avatar-canvas")
        });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.shadowMap.enabled = this.config.enableShadows;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        if (this.config.enableLighting) {
            this.setupLighting();
        }

        this.createAvatar();
        this.createClassroomEnvironment();

        this.animate();
    }

    /**
     * Initialize the preview scene for avatar customization
     */
    initPreviewScene() {
        console.log("Initializing avatar preview scene");

        const container = document.getElementById(this.config.previewContainer);
        if (!container) {
            console.warn("Preview container element not found:", this.config.previewContainer);
            return;
        }

        this.previewScene = new THREE.Scene();
        this.previewScene.background = new THREE.Color(0xffffff);

        const aspect = container.clientWidth / container.clientHeight;
        this.previewCamera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
        this.previewCamera.position.set(0, 1.5, 3);

        this.previewRenderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            canvas: document.getElementById("avatar-preview-canvas")
        });
        this.previewRenderer.setSize(container.clientWidth, container.clientHeight);

        const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
        this.previewScene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
        directionalLight.position.set(5, 10, 7.5);
        this.previewScene.add(directionalLight);

        // Initial preview avatar if builder exists
        if (window.ParametricAvatarBuilder && typeof window.ParametricAvatarBuilder.buildComplete === "function") {
            this.previewAvatar = window.ParametricAvatarBuilder.buildComplete(
                "female",
                "middle",
                "saree",
                "medium"
            );
            if (this.previewAvatar) {
                this.previewScene.add(this.previewAvatar);

                this.previewAvatarMouth =
                    this.previewAvatar.getObjectByName("avatarMouth") ||
                    (this.previewAvatar.userData && this.previewAvatar.userData.mouth) ||
                    null;
            }
        }

        this.animatePreview();
    }

    /**
     * Lighting for the main scene
     */
    setupLighting() {
        console.log("Setting up lighting");

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(ambientLight);

        const mainLight = new THREE.DirectionalLight(0xffffff, 0.9);
        mainLight.position.set(5, 10, 7.5);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 1024;
        mainLight.shadow.mapSize.height = 1024;
        mainLight.shadow.camera.near = 0.5;
        mainLight.shadow.camera.far = 500;
        this.scene.add(mainLight);

        const backLight = new THREE.DirectionalLight(0xffffff, 0.4);
        backLight.position.set(-5, 5, -7.5);
        this.scene.add(backLight);

        const spotlight = new THREE.SpotLight(0xffffff, 1.2, 0, Math.PI / 6, 0.3, 2);
        spotlight.position.set(0, 5, 5);
        spotlight.target.position.set(0, 1.6, 0);
        spotlight.castShadow = true;
        this.scene.add(spotlight);
        this.scene.add(spotlight.target);
    }

    /**
     * Create the teacher avatar
     */
    createAvatar() {
        console.log("Creating teacher avatar");

        if (window.ParametricAvatarBuilder && typeof window.ParametricAvatarBuilder.buildComplete === "function") {
            try {
                this.avatar = window.ParametricAvatarBuilder.buildComplete(
                    "female",
                    "middle",
                    "saree",
                    "medium"
                );

                if (this.avatar) {
                    this.scene.add(this.avatar);

                    // Cache mouth for lip-sync
                    this.avatarMouth =
                        this.avatar.getObjectByName("avatarMouth") ||
                        (this.avatar.userData && this.avatar.userData.mouth) ||
                        null;

                    if (!this.avatarMouth) {
                        console.warn("Avatar mouth mesh not found for lip-sync");
                    }

                    console.log("Parametric avatar created successfully");
                    return;
                }
            } catch (err) {
                console.error("Error creating parametric avatar:", err);
            }
        }

        // Fallback simple avatar
        console.warn("Using fallback avatar (ParametricAvatarBuilder not available)");

        const avatarGroup = new THREE.Group();

        const headGeometry = new THREE.SphereGeometry(0.4, 32, 32);
        const skinMaterials = [0xffd1a4, 0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
        const skinColor = skinMaterials[2];
        const headMaterial = new THREE.MeshStandardMaterial({ color: skinColor });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.set(0, 1.6, 0);
        avatarGroup.add(head);

        const hairGeometry = new THREE.SphereGeometry(0.42, 32, 32, 0, Math.PI * 2, 0, Math.PI / 1.8);
        const hairMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
        const hair = new THREE.Mesh(hairGeometry, hairMaterial);
        hair.position.set(0, 1.7, -0.02);
        avatarGroup.add(hair);

        const eyeGeometry = new THREE.SphereGeometry(0.05, 16, 16);
        const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });

        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.15, 1.65, 0.3);
        avatarGroup.add(leftEye);

        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.15, 1.65, 0.3);
        avatarGroup.add(rightEye);

        const glassesMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            metalness: 0.6,
            roughness: 0.3
        });
        const glassFrameGeometry = new THREE.TorusGeometry(0.14, 0.015, 8, 16);

        const leftGlass = new THREE.Mesh(glassFrameGeometry, glassesMaterial);
        leftGlass.position.set(-0.15, 1.65, 0.32);
        avatarGroup.add(leftGlass);

        const rightGlass = new THREE.Mesh(glassFrameGeometry, glassesMaterial);
        rightGlass.position.set(0.15, 1.65, 0.32);
        avatarGroup.add(rightGlass);

        const bridgeGeometry = new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8);
        const bridge = new THREE.Mesh(bridgeGeometry, glassesMaterial);
        bridge.position.set(0, 1.65, 0.32);
        bridge.rotation.z = Math.PI / 2;
        avatarGroup.add(bridge);

        const mouthGeometry = new THREE.BoxGeometry(0.2, 0.05, 0.02);
        const mouthMaterial = new THREE.MeshStandardMaterial({ color: 0xff6b6b });
        const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
        mouth.position.set(0, 1.52, 0.34);
        avatarGroup.add(mouth);

        // In fallback, also expose mouth for lip-sync
        mouth.name = "avatarMouth";
        avatarGroup.userData.mouth = mouth;
        this.avatarMouth = mouth;

        const bodyGeometry = new THREE.CylinderGeometry(0.35, 0.45, 1, 32);
        const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x4ecdc4 });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.set(0, 0.8, 0);
        avatarGroup.add(body);

        const dupattaGeometry = new THREE.PlaneGeometry(0.8, 1.2);
        const dupattaMaterial = new THREE.MeshStandardMaterial({
            color: 0xff6b6b,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9
        });
        const dupatta = new THREE.Mesh(dupattaGeometry, dupattaMaterial);
        dupatta.position.set(0, 1.1, -0.1);
        dupatta.rotation.x = Math.PI / 2.5;
        avatarGroup.add(dupatta);

        avatarGroup.position.set(0, 0, 0);

        this.avatar = avatarGroup;
        this.scene.add(avatarGroup);

        console.log("Fallback avatar created");
    }

    /**
     * Classroom environment
     */
    createClassroomEnvironment() {
        console.log("Creating classroom environment");

        const floorGeometry = new THREE.PlaneGeometry(10, 10);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0xf5f5f5,
            roughness: 0.8
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0;
        floor.receiveShadow = true;
        this.scene.add(floor);

        const rows = 3;
        const cols = 4;
        const deskWidth = 0.8;
        const deskDepth = 0.5;
        const spacingX = 1.2;
        const spacingZ = 1.0;

        const startX = -((cols - 1) * spacingX) / 2;
        const startZ = -((rows - 1) * spacingZ);

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const x = startX + col * spacingX;
                const z = startZ + row * spacingZ;

                const deskGeometry = new THREE.BoxGeometry(deskWidth, 0.1, deskDepth);
                const deskMaterial = new THREE.MeshStandardMaterial({ color: 0xe0e0e0 });
                const desk = new THREE.Mesh(deskGeometry, deskMaterial);
                desk.position.set(x, 0.55, z);
                desk.castShadow = true;
                desk.receiveShadow = true;
                this.scene.add(desk);

                const studentGroup = new THREE.Group();

                const bodyGeometry = new THREE.CapsuleGeometry(0.15, 0.4, 8, 16);
                const shirtColors = [0x6c5ce7, 0x00b894, 0xfd79a8, 0x0984e3, 0xe17055];
                const shirtColor = shirtColors[(row * cols + col) % shirtColors.length];
                const bodyMaterial = new THREE.MeshStandardMaterial({ color: shirtColor });
                const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
                body.position.set(0, 0.5, 0);
                studentGroup.add(body);

                const headGeometry = new THREE.SphereGeometry(0.18, 16, 16);
                const skinTones = [0xffd1a4, 0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
                const skinTone = skinTones[(row * cols + col) % skinTones.length];
                const headMaterial = new THREE.MeshStandardMaterial({ color: skinTone });
                const head = new THREE.Mesh(headGeometry, headMaterial);
                head.position.set(0, 0.9, 0);
                studentGroup.add(head);

                const eyeGeometry = new THREE.SphereGeometry(0.03, 8, 8);
                const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });

                const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
                leftEye.position.set(-0.06, 0.93, 0.16);
                studentGroup.add(leftEye);

                const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
                rightEye.position.set(0.06, 0.93, 0.16);
                studentGroup.add(rightEye);

                studentGroup.position.set(x, 0.1, z);

                this.scene.add(studentGroup);
                this.classroomStudents.push(studentGroup);
            }
        }

        console.log("Students created:", this.classroomStudents.length);
    }

    /**
     * Main animation loop
     */
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        const time = performance.now() * 0.001 * this.config.animationSpeed;

        if (this.avatar) {
            this.avatar.position.y = 0.05 * Math.sin(time) + 0.05;
            this.avatar.rotation.y = Math.sin(time * 0.25) * 0.1;
        }

        this.classroomStudents.forEach((student, index) => {
            const offset = index * 0.2;
            const head = student.children.find(
                (child) => child.geometry && child.geometry.type === "SphereGeometry"
            );
            if (head) {
                head.rotation.y = Math.sin(time * 0.5 + offset) * 0.2;
                head.rotation.x = Math.cos(time * 0.3 + offset) * 0.1;
            }
        });

        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    /**
     * Preview animation loop
     */
    animatePreview() {
        requestAnimationFrame(() => this.animatePreview());

        if (this.previewAvatar) {
            this.previewAvatar.rotation.y += 0.01 * this.config.animationSpeed;
        }

        if (this.previewRenderer && this.previewScene && this.previewCamera) {
            this.previewRenderer.render(this.previewScene, this.previewCamera);
        }
    }

    /**
     * Update avatar with new parametric options
     */
    updateAvatar(params) {
        console.log("Updating avatar with params:", params);

        try {
            if (!params || typeof params !== "object") {
                console.error("Invalid avatar parameters:", params);
                return;
            }

            if (!window.ParametricAvatarBuilder) {
                console.error("ParametricAvatarBuilder not available");
                return;
            }

            // Main scene avatar
            if (this.scene) {
                if (this.avatar) {
                    this.scene.remove(this.avatar);
                    this.avatar = null;
                    this.avatarMouth = null;
                }

                this.avatar = window.ParametricAvatarBuilder.buildComplete(
                    params.gender || "female",
                    params.ageGroup || "middle",
                    params.attire || "saree",
                    params.skinTone || "medium"
                );

                if (this.avatar) {
                    this.scene.add(this.avatar);

                    this.avatarMouth =
                        this.avatar.getObjectByName("avatarMouth") ||
                        (this.avatar.userData && this.avatar.userData.mouth) ||
                        null;

                    if (!this.avatarMouth) {
                        console.warn("Avatar mouth mesh not found for lip-sync");
                    }

                    console.log("Main avatar updated successfully");
                } else {
                    console.error("Failed to create main avatar");
                }
            }

            // Preview avatar
            if (this.previewScene) {
                if (this.previewAvatar) {
                    this.previewScene.remove(this.previewAvatar);
                    this.previewAvatar = null;
                    this.previewAvatarMouth = null;
                }

                this.previewAvatar = window.ParametricAvatarBuilder.buildComplete(
                    params.gender || "female",
                    params.ageGroup || "middle",
                    params.attire || "saree",
                    params.skinTone || "medium"
                );

                if (this.previewAvatar) {
                    this.previewScene.add(this.previewAvatar);

                    this.previewAvatarMouth =
                        this.previewAvatar.getObjectByName("avatarMouth") ||
                        (this.previewAvatar.userData && this.previewAvatar.userData.mouth) ||
                        null;

                    console.log("Preview avatar updated successfully");
                } else {
                    console.error("Failed to create preview avatar");
                }
            }
        } catch (error) {
            console.error("Error updating avatar:", error);
        }
    }

    /**
     * Lip-sync: drive mouth from text
     */
    updateMouthFromText(text, language = "en-US", durationMs = 3000) {
        if (!window.lipSyncSystem) {
            console.warn("LipSyncSystem not available");
            return;
        }
        if (!this.avatarMouth) {
            console.warn("Avatar mouth not set for lip-sync");
            return;
        }
        if (!text || typeof text !== "string") {
            console.warn("No text provided for lip-sync");
            return;
        }

        try {
            const keyframes = window.lipSyncSystem.generateAnimationKeyframes(
                text,
                language,
                durationMs
            );

            window.lipSyncSystem.animateMouth(this.avatarMouth, keyframes);
        } catch (error) {
            console.error("Error updating mouth from text:", error);
        }
    }

    /**
     * Handle window resize
     */
    handleResize() {
        if (this.camera && this.renderer) {
            const container = document.getElementById(this.config.avatarContainer);
            if (container && container.clientWidth > 0 && container.clientHeight > 0) {
                this.camera.aspect = container.clientWidth / container.clientHeight;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(container.clientWidth, container.clientHeight);
            }
        }

        if (this.previewCamera && this.previewRenderer) {
            const container = document.getElementById(this.config.previewContainer);
            if (container && container.clientWidth > 0 && container.clientHeight > 0) {
                this.previewCamera.aspect = container.clientWidth / container.clientHeight;
                this.previewCamera.updateProjectionMatrix();
                this.previewRenderer.setSize(container.clientWidth, container.clientHeight);
            }
        }
    }

    focusOnTeacher() {
        if (!this.avatar || !this.camera) return;

        const targetPosition = new THREE.Vector3(0, 1.6, 0);
        this.camera.position.set(0, 1.6, 3);
        this.camera.lookAt(targetPosition);
    }

    focusOnClassroom() {
        if (!this.camera) return;

        this.camera.position.set(0, 3, 7);
        this.camera.lookAt(new THREE.Vector3(0, 1.5, -2));
    }

    getEngagementLevel() {
        if (!this.classroomStudents || this.classroomStudents.length === 0) {
            return 0.5;
        }

        const time = performance.now() * 0.001;
        let totalAttention = 0;

        this.classroomStudents.forEach((student, index) => {
            const attention = 0.7 + 0.3 * Math.sin(time * 0.5 + index * 0.2);
            totalAttention += attention;
        });

        return totalAttention / this.classroomStudents.length;
    }
}

// Initialize manager on DOM ready
document.addEventListener("DOMContentLoaded", () => {
    window.threeJSManager = new EnthusiasticThreeJSManager();
    console.log("Three.js educational platform initialized");
});