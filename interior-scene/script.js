        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x222222);

        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMap.enabled = true;
        document.body.appendChild(renderer.domElement);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(5, 10, 5);
        dirLight.castShadow = true;
        scene.add(dirLight);

        // WASDQE movement
        const keys = {};
        document.addEventListener('keydown', e => keys[e.code] = true);
        document.addEventListener('keyup', e => keys[e.code] = false);

        let moveSpeed = 0.1;
        const moveDir = new THREE.Vector3();
        const rightDir = new THREE.Vector3();
        const delta = new THREE.Vector3();

        function handleMovement() {
            camera.getWorldDirection(moveDir);
            moveDir.y = 0;
            moveDir.normalize();
            rightDir.crossVectors(moveDir, camera.up).normalize();

            delta.set(0, 0, 0);
            if (keys['KeyW']) delta.addScaledVector(moveDir, moveSpeed);
            if (keys['KeyS']) delta.addScaledVector(moveDir, -moveSpeed);
            if (keys['KeyA']) delta.addScaledVector(rightDir, -moveSpeed);
            if (keys['KeyD']) delta.addScaledVector(rightDir, moveSpeed);
            if (keys['KeyQ']) delta.y += moveSpeed;
            if (keys['KeyE']) delta.y -= moveSpeed;

            camera.position.add(delta);
            controls.target.add(delta);
        }

        const loader = new THREE.GLTFLoader();
        loader.load('model/interior.glb', function (gltf) {
            scene.add(gltf.scene);

            const box = new THREE.Box3().setFromObject(gltf.scene);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());

            // Scale move speed to the scene size
            moveSpeed = size.length() * 0.0002;

            const eyeLevel = box.min.y + size.y * 0.5;
            camera.position.set(center.x, eyeLevel, center.z);
            camera.near = 0.01;
            camera.far = size.length() * 10;
            camera.updateProjectionMatrix();

            controls.target.set(center.x, eyeLevel, center.z - 1);
            controls.update();

        }, undefined, function (error) {
            console.error('Error loading model:', error);
        });

        function animate() {
            requestAnimationFrame(animate);
            handleMovement();
            controls.update();
            renderer.render(scene, camera);
        }
        animate();

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
