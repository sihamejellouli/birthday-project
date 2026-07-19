/* ==========================================
   LUXURY INTERACTIVE BIRTHDAY WEBSITE ENGINE
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --------------------------------------------------
    // 1. STATE VARIABLES & ELEMENTS
    // --------------------------------------------------
    const state = {
        isLoadingComplete: false,
        isExperienceStarted: false,
        isGiftOpened: false,
        isTypingLetter: false,
        typingTimeout: null,
        audioPlaying: false
    };

    // DOM Elements
    const cursor = document.getElementById('custom-cursor');
    const cursorDot = document.getElementById('custom-cursor-dot');
    const preloader = document.getElementById('preloader');
    const progressBar = document.querySelector('.progress-bar');
    const progressText = document.querySelector('.progress-text');
    const startBtn = document.getElementById('start-btn');
    const preloaderContent = document.querySelector('.preloader-content');
    const countdownContainer = document.querySelector('.countdown-container');
    const countdownNumber = document.querySelector('.countdown-number');
    
    const appContainer = document.getElementById('app-container');
    const bgMusic = document.getElementById('bg-music');
    const musicBtn = document.getElementById('music-btn');
    
    const heroSection = document.getElementById('hero');
    const openGiftBtn = document.getElementById('open-gift-btn');
    
    const giftSection = document.getElementById('gift-section');
    const threejsContainer = document.getElementById('threejs-container');
    
    const letterSection = document.getElementById('letter-section');
    const letterCard = document.querySelector('.letter-card');
    const typedLetterContainer = document.getElementById('typed-letter');
    const rawLetterContainer = document.getElementById('raw-letter');
    const signatureText = document.getElementById('signature-text');

    // --------------------------------------------------
    // 2. CUSTOM CURSOR & MAGNETIC EFFECT
    // --------------------------------------------------
    const mouse = { x: 0, y: 0 };
    const cursorCoords = { x: 0, y: 0 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        
        // Immediate dot movement
        cursorDot.style.left = `${mouse.x}px`;
        cursorDot.style.top = `${mouse.y}px`;
    });

    // Smooth cursor outer ring lag with GSAP
    gsap.ticker.add(() => {
        const dt = 1.0 - Math.pow(0.8, gsap.ticker.deltaRatio());
        cursorCoords.x += (mouse.x - cursorCoords.x) * dt * 0.45;
        cursorCoords.y += (mouse.y - cursorCoords.y) * dt * 0.45;
        
        cursor.style.left = `${cursorCoords.x}px`;
        cursor.style.top = `${cursorCoords.y}px`;
    });

    // Hover scales on clickable items
    const setupInteractables = () => {
        const hoverables = document.querySelectorAll('button, a, .magnetic, #threejs-container');
        hoverables.forEach(item => {
            item.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
            item.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
        });
    };
    setupInteractables();

    // Magnetic buttons
    const magneticElements = document.querySelectorAll('.magnetic');
    magneticElements.forEach(elem => {
        elem.addEventListener('mousemove', (e) => {
            const rect = elem.getBoundingClientRect();
            const relX = e.clientX - rect.left - (rect.width / 2);
            const relY = e.clientY - rect.top - (rect.height / 2);
            
            gsap.to(elem, {
                x: relX * 0.35,
                y: relY * 0.35,
                duration: 0.3,
                ease: 'power2.out'
            });
        });
        
        elem.addEventListener('mouseleave', () => {
            gsap.to(elem, {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: 'elastic.out(1, 0.3)'
            });
        });
    });

    // --------------------------------------------------
    // 3. BACKGROUND PARTICLES (tsParticles)
    // --------------------------------------------------
    const initParticles = () => {
        tsParticles.load('particles-js', {
            fpsLimit: 60,
            particles: {
                number: {
                    value: 80,
                    density: {
                        enable: true,
                        area: 800
                    }
                },
                color: {
                    value: ['#dfb76c', '#8a2be2', '#ff1493', '#ffffff']
                },
                shape: {
                    type: 'circle'
                },
                opacity: {
                    value: 0.5,
                    random: true,
                    anim: {
                        enable: true,
                        speed: 0.5,
                        opacity_min: 0.1,
                        sync: false
                    }
                },
                size: {
                    value: { min: 1, max: 4.5 },
                    random: true,
                    anim: {
                        enable: true,
                        speed: 1,
                        size_min: 0.2,
                        sync: false
                    }
                },
                move: {
                    enable: true,
                    speed: 1.2,
                    direction: 'none',
                    random: true,
                    straight: false,
                    outModes: {
                        default: 'out'
                    }
                }
            },
            detectRetina: true
        });
    };

    // --------------------------------------------------
    // 4. MUSIC CONTROLLER (User Interaction Safe)
    // --------------------------------------------------
    const toggleMusic = (forcePlay = null) => {
        const shouldPlay = forcePlay !== null ? forcePlay : bgMusic.paused;
        
        if (shouldPlay) {
            bgMusic.play().then(() => {
                state.audioPlaying = true;
                musicBtn.classList.add('playing');
                musicBtn.querySelector('i').className = 'fas fa-volume-up';
            }).catch(err => {
                console.log("Audio autoplay prevented. Awaiting interaction:", err);
            });
        } else {
            bgMusic.pause();
            state.audioPlaying = false;
            musicBtn.classList.remove('playing');
            musicBtn.querySelector('i').className = 'fas fa-volume-mute';
        }
    };

    musicBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMusic();
    });

    // --------------------------------------------------
    // 5. MOCK PRELOADER PROGRESS
    // --------------------------------------------------
    let loadPercent = 0;
    const loadInterval = setInterval(() => {
        loadPercent += Math.floor(Math.random() * 8) + 2;
        if (loadPercent >= 100) {
            loadPercent = 100;
            clearInterval(loadInterval);
            completePreload();
        }
        progressBar.style.width = `${loadPercent}%`;
        progressText.innerText = `${loadPercent}%`;
    }, 100);

    const completePreload = () => {
        state.isLoadingComplete = true;
        
        // Hide standard loader details and reveal "Begin Experience"
        gsap.to('.progress-bar-container, .progress-text, .loader-sub', {
            opacity: 0,
            duration: 0.5,
            onComplete: () => {
                document.querySelector('.progress-bar-container').classList.add('hidden');
                document.querySelector('.progress-text').classList.add('hidden');
                document.querySelector('.loader-sub').classList.add('hidden');
                
                startBtn.classList.remove('hidden');
                setupInteractables();
                gsap.fromTo(startBtn, 
                    { scale: 0.8, opacity: 0 },
                    { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.7)' }
                );
            }
        });
    };

    // When user launches the experience
    startBtn.addEventListener('click', () => {
        startBtn.classList.add('hidden');
        toggleMusic(true); // Safely play music
        runCinematicCountdown();
    });

    // --------------------------------------------------
    // 6. CINEMATIC COUNTDOWN
    // --------------------------------------------------
    const runCinematicCountdown = () => {
        // Fade out preloader content elements
        gsap.to(preloaderContent, {
            opacity: 0,
            duration: 0.5,
            onComplete: () => {
                preloaderContent.classList.add('hidden');
                countdownContainer.classList.remove('hidden');
                
                // GSAP Timeline for 3 - 2 - 1 countdown
                const countTl = gsap.timeline({
                    onComplete: () => {
                        // Dissolve Preloader Screen
                        gsap.to(preloader, {
                            opacity: 0,
                            scale: 1.1,
                            duration: 0.8,
                            ease: 'power3.inOut',
                            onComplete: () => {
                                preloader.classList.add('hidden');
                                launchHero();
                            }
                        });
                    }
                });

                const numbers = ['3', '2', '1', 'R & S'];
                numbers.forEach((num, index) => {
                    countTl.add(() => {
                        countdownNumber.innerText = num;
                    });
                    countTl.fromTo(countdownNumber,
                        { scale: 0.3, opacity: 0, rotation: -10 },
                        { scale: 1.2, opacity: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)' }
                    );
                    countTl.to(countdownNumber,
                        { scale: 2, opacity: 0, rotation: 10, duration: 0.4, ease: 'power2.in', delay: 0.2 }
                    );
                });
            }
        });
    };

    // --------------------------------------------------
    // 7. HERO SECTION ANIMATION
    // --------------------------------------------------
    const launchHero = () => {
        state.isExperienceStarted = true;
        appContainer.classList.remove('hidden');
        initParticles();
        initLenis();

        // Animate elements inside Hero
        gsap.timeline()
            .to('.hero-crown', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
            .to('.birthday-title', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.5')
            .to('.birthday-name', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
            .to('.hero-subtitle', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
            .to('.btn-wrapper', { opacity: 1, y: 0, duration: 0.8, ease: 'back.out(1.7)' }, '-=0.5')
            .fromTo('.scroll-indicator', { opacity: 0 }, { opacity: 0.6, duration: 1 });
    };

    // Lenis Smooth Scroll Setup
    const initLenis = () => {
        const lenis = new Lenis({
            duration: 1.5,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    };

    // Hero Open Gift Action
    openGiftBtn.addEventListener('click', () => {
        gsap.to(heroSection, {
            opacity: 0,
            y: -50,
            duration: 0.8,
            ease: 'power3.inOut',
            onComplete: () => {
                heroSection.classList.remove('active');
                heroSection.classList.add('hidden');
                
                // Show Gift Section
                giftSection.classList.remove('hidden');
                gsap.fromTo(giftSection,
                    { opacity: 0 },
                    { opacity: 1, duration: 1, onComplete: initThreeJSGift }
                );
            }
        });
    });

    // --------------------------------------------------
    // 8. THREE.JS 3D GIFT BOX
    // --------------------------------------------------
    let scene, camera, renderer, giftGroup, boxLid, boxBase, animationFrameId;
    let isHoveringBox = false;

    const initThreeJSGift = () => {
        const width = threejsContainer.clientWidth;
        const height = threejsContainer.clientHeight;

        // Scene & Renderer
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 2.5, 6.5);
        camera.lookAt(0, 0, 0);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        threejsContainer.appendChild(renderer.domElement);

        // Group wrapper to hold all box assets
        giftGroup = new THREE.Group();
        scene.add(giftGroup);

        // --- Premium Materials ---
        // Royal purple glossy lacquer material
        const boxMaterial = new THREE.MeshPhysicalMaterial({
            color: 0x220b3a,
            roughness: 0.15,
            metalness: 0.75,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            reflectivity: 1.0
        });

        // Mirror polished gold material
        const goldMaterial = new THREE.MeshPhysicalMaterial({
            color: 0xdfb76c,
            roughness: 0.05,
            metalness: 0.95,
            clearcoat: 0.8
        });

        // 1. Box Base Geometry
        const baseGeom = new THREE.BoxGeometry(2, 1.8, 2);
        boxBase = new THREE.Mesh(baseGeom, boxMaterial);
        boxBase.position.y = -0.1;
        boxBase.castShadow = true;
        boxBase.receiveShadow = true;
        giftGroup.add(boxBase);

        // 2. Box Lid Geometry (Grouped so it flies away cleanly)
        const lidGroup = new THREE.Group();
        lidGroup.position.set(0, 0.9, 0); // Pivot point at connection
        
        const lidGeom = new THREE.BoxGeometry(2.1, 0.45, 2.1);
        const lidMesh = new THREE.Mesh(lidGeom, boxMaterial);
        lidMesh.position.y = 0.2; // center offset inside lid group
        lidMesh.castShadow = true;
        lidGroup.add(lidMesh);
        
        // Ribbon Bow on Top of Lid
        const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), goldMaterial);
        bowCenter.position.set(0, 0.4, 0);
        lidGroup.add(bowCenter);

        // Loop ribbons
        const loopGeom = new THREE.TorusGeometry(0.3, 0.07, 16, 100);
        
        const loopLeft = new THREE.Mesh(loopGeom, goldMaterial);
        loopLeft.position.set(-0.25, 0.5, 0);
        loopLeft.rotation.set(0.2, 0.5, -0.6);
        lidGroup.add(loopLeft);

        const loopRight = new THREE.Mesh(loopGeom, goldMaterial);
        loopRight.position.set(0.25, 0.5, 0);
        loopRight.rotation.set(-0.2, -0.5, 0.6);
        lidGroup.add(loopRight);

        // Ribbon straps around lid
        const lidStrap1 = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.47, 0.25), goldMaterial);
        lidStrap1.position.y = 0.2;
        const lidStrap2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.47, 2.15), goldMaterial);
        lidStrap2.position.y = 0.2;
        lidGroup.add(lidStrap1, lidStrap2);

        boxLid = lidGroup;
        giftGroup.add(boxLid);

        // 3. Ribbon straps around base
        const baseStrap1 = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.82, 0.22), goldMaterial);
        baseStrap1.position.y = 0;
        const baseStrap2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.82, 2.05), goldMaterial);
        baseStrap2.position.y = 0;
        boxBase.add(baseStrap1, baseStrap2);

        // 4. Custom Wax Seal / Golden Plaque on the front face of the box
        const plaqueCanvas = document.createElement('canvas');
        plaqueCanvas.width = 256;
        plaqueCanvas.height = 256;
        const ctx = plaqueCanvas.getContext('2d');
        
        // Deep purple circle backing matching the box lacquered body
        ctx.fillStyle = '#220b3a';
        ctx.beginPath();
        ctx.arc(128, 128, 120, 0, Math.PI * 2);
        ctx.fill();
        
        // Double gold borders
        ctx.strokeStyle = '#dfb76c';
        ctx.lineWidth = 6;
        ctx.stroke();
        
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(128, 128, 110, 0, Math.PI * 2);
        ctx.stroke();

        // Monogram Text R & S
        ctx.fillStyle = '#dfb76c';
        ctx.font = 'bold 55px "Cinzel", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 8;
        ctx.fillText('R & S', 128, 128);
        
        const plaqueTexture = new THREE.CanvasTexture(plaqueCanvas);
        const plaqueGeom = new THREE.CylinderGeometry(0.45, 0.45, 0.05, 32);
        const plaqueMat = new THREE.MeshPhysicalMaterial({
            map: plaqueTexture,
            roughness: 0.15,
            metalness: 0.8,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05
        });
        
        const plaqueMesh = new THREE.Mesh(plaqueGeom, plaqueMat);
        plaqueMesh.position.set(0, 0, 1.02);
        plaqueMesh.rotation.x = Math.PI / 2;
        boxBase.add(plaqueMesh);

        // Initial setup for the group
        giftGroup.rotation.set(0.25, -Math.PI / 4, 0);

        // --- Lights ---
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
        scene.add(ambientLight);

        // Warm gold light
        const dirLight = new THREE.DirectionalLight(0xfff5dd, 1.2);
        dirLight.position.set(5, 8, 5);
        scene.add(dirLight);

        // Pink glow behind the box
        const glowLight = new THREE.PointLight(0xff1493, 2.5, 8);
        glowLight.position.set(0, -0.5, -1);
        scene.add(glowLight);

        // Purple spot light highlighting details
        const spotLight = new THREE.SpotLight(0x8a2be2, 3, 10, Math.PI / 6, 0.5, 1);
        spotLight.position.set(-2, 4, 3);
        scene.add(spotLight);

        // --- Animation Loop ---
        const tick = () => {
            // Idle gentle rotation
            if (!state.isGiftOpened) {
                if (isHoveringBox) {
                    giftGroup.rotation.y += 0.025;
                } else {
                    giftGroup.rotation.y += 0.007;
                }
            }
            renderer.render(scene, camera);
            animationFrameId = requestAnimationFrame(tick);
        };
        tick();

        // Setup Hover and Click Raycasting
        const raycaster = new THREE.Raycaster();
        const ndcMouse = new THREE.Vector2();

        const handleInteraction = (clientX, clientY, isClick) => {
            const rect = renderer.domElement.getBoundingClientRect();
            ndcMouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
            ndcMouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(ndcMouse, camera);
            // Intersect base box or lid
            const intersects = raycaster.intersectObjects([boxBase, boxLid], true);

            if (intersects.length > 0) {
                if (isClick) {
                    if (!state.isGiftOpened) openGiftCinematic();
                } else {
                    // Hover behavior
                    if (!isHoveringBox) {
                        isHoveringBox = true;
                        gsap.to(giftGroup.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 0.4, ease: 'power2.out' });
                    }
                }
            } else {
                if (!isClick && isHoveringBox) {
                    isHoveringBox = false;
                    gsap.to(giftGroup.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'power2.out' });
                }
            }
        };

        window.addEventListener('mousemove', (e) => handleInteraction(e.clientX, e.clientY, false));
        window.addEventListener('click', (e) => handleInteraction(e.clientX, e.clientY, true));
        
        // Touch supports
        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                handleInteraction(e.touches[0].clientX, e.touches[0].clientY, false);
            }
        });
        window.addEventListener('touchend', (e) => {
            if (e.changedTouches.length > 0) {
                handleInteraction(e.changedTouches[0].clientX, e.changedTouches[0].clientY, true);
            }
        });

        setupInteractables();
    };

    // --------------------------------------------------
    // 9. GIFT OPENING CINEMATIC
    // --------------------------------------------------
    const openGiftCinematic = () => {
        state.isGiftOpened = true;

        // Sound trigger check (Ensure playing)
        toggleMusic(true);

        // 1. Lid flies up and spins away
        gsap.to(boxLid.position, {
            y: 7,
            x: 2,
            duration: 1.5,
            ease: 'power3.out'
        });
        gsap.to(boxLid.rotation, {
            x: Math.PI * 1.5,
            y: Math.PI * 0.8,
            z: Math.PI,
            duration: 1.5,
            ease: 'power3.out'
        });

        // 2. Base shrinks slightly and drops down
        gsap.to(boxBase.scale, {
            x: 0,
            y: 0,
            z: 0,
            duration: 1,
            ease: 'power2.in',
            delay: 0.3
        });

        // 3. Trigger premium confetti blasts
        triggerConfettiCascade();

        // 4. Fade transition to scrollable letter
        gsap.delayedCall(1.2, () => {
            gsap.to(giftSection, {
                opacity: 0,
                duration: 1,
                onComplete: () => {
                    giftSection.classList.add('hidden');
                    // Stop webgl loop to preserve GPU resources
                    cancelAnimationFrame(animationFrameId);
                    renderer.dispose();
                    
                    // Reveal Love Letter Section
                    letterSection.classList.remove('hidden');
                    gsap.fromTo(letterCard,
                        { transform: 'translateY(80px) rotateX(10deg)', opacity: 0 },
                        { 
                            transform: 'translateY(0) rotateX(0deg)', 
                            opacity: 1, 
                            duration: 1.5, 
                            ease: 'power3.out',
                            onComplete: startLetterTyping
                        }
                    );
                }
            });
        });
    };

    // Continuous Canvas-Confetti explosions
    const triggerConfettiCascade = () => {
        const duration = 4.5 * 1000;
        const end = Date.now() + duration;

        const frame = () => {
            // Gold, pink, purple, and white colors
            const colors = ['#dfb76c', '#ffd700', '#8a2be2', '#ff1493', '#ffffff'];

            confetti({
                particleCount: 4,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: colors
            });
            confetti({
                particleCount: 4,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: colors
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        };
        frame();

        // Burst center hearts confetti
        const heartDefaults = { spread: 360, ticks: 100, gravity: 0.6, decay: 0.94, startVelocity: 30, colors: ['#ff1493', '#dfb76c', '#ffffff'] };
        confetti({ ...heartDefaults, particleCount: 50, scalar: 2 });
        confetti({ ...heartDefaults, particleCount: 30, scalar: 1.2, flat: true });
    };

    // --------------------------------------------------
    // 10. TYPING ANIMATION ENGINE (Markdown & HTML aware)
    // --------------------------------------------------
    const startLetterTyping = () => {
        if (state.isTypingLetter) return;
        state.isTypingLetter = true;

        const rawText = rawLetterContainer.innerHTML.trim();
        
        // Convert Markdown style bolding (**text**) into HTML strong tags
        let parsedText = rawText.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        
        // Wrap paragraphs divided by double line breaks
        const paragraphs = parsedText.split(/\n\s*\n/).map(pText => {
            return pText.trim().replace(/\n/g, '<br>');
        });
        
        // Re-construct the formatted HTML blocks to type out
        const finalHTML = paragraphs.map(p => `<p>${p}</p>`).join('');

        const letterBodyContainer = document.querySelector('.letter-body-container');
        
        let charIndex = 0;
        let currentTypedHTML = "";

        const typeChar = () => {
            if (charIndex < finalHTML.length) {
                // If it is an HTML tag, write it fully at once to avoid broken HTML structures during typing
                if (finalHTML[charIndex] === '<') {
                    const tagCloseIndex = finalHTML.indexOf('>', charIndex);
                    if (tagCloseIndex !== -1) {
                        currentTypedHTML += finalHTML.substring(charIndex, tagCloseIndex + 1);
                        charIndex = tagCloseIndex + 1;
                    }
                } else {
                    currentTypedHTML += finalHTML[charIndex];
                    charIndex++;
                }

                typedLetterContainer.innerHTML = currentTypedHTML;

                // Auto-scroll inside the letter card so user follows character creation
                letterBodyContainer.scrollTop = letterBodyContainer.scrollHeight;

                // Slightly faster speed for longer Moroccan letter readability (12ms)
                state.typingTimeout = setTimeout(typeChar, 12);
            } else {
                completeTypingSequence();
            }
        };

        // Click to skip typing animation mechanism
        const handleSkip = () => {
            clearTimeout(state.typingTimeout);
            typedLetterContainer.innerHTML = finalHTML;
            letterBodyContainer.scrollTop = 0; // Scroll back up to let them read from start
            completeTypingSequence();
            letterCard.removeEventListener('click', handleSkip);
            letterCard.removeEventListener('touchend', handleSkip);
        };

        letterCard.addEventListener('click', handleSkip);
        letterCard.addEventListener('touchend', handleSkip);

        // Start typing
        typeChar();
    };

    const completeTypingSequence = () => {
        state.isTypingLetter = false;
        
        // Show Signature "Forever Starts With You ❤️"
        signatureText.classList.remove('hidden');
        gsap.fromTo(signatureText,
            { opacity: 0, scale: 0.8 },
            { opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(2)' }
        );
        
        // Trigger sweet small confetti explosion
        confetti({
            particleCount: 40,
            angle: 90,
            spread: 60,
            origin: { y: 0.8 },
            colors: ['#dfb76c', '#ff1493', '#ffffff']
        });
    };

    // Handle Window Resizing for Three.js
    window.addEventListener('resize', () => {
        if (renderer && camera) {
            const w = threejsContainer.clientWidth;
            const h = threejsContainer.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        }
    });

});
