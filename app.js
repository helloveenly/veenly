/* ==========================================================================
   VEENLY PORTFOLIO INTERACTIVE APPLICATION ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initParticleBackground();
    initCustomCursor();
    initSoundEngine();
    initNavigation();
    initCustomOrderConfigurator();
    initProjectFiltersAndModals();
    initPlayground();
    initProcessTimeline();
    init3DTiltEffect();
    initScrollObserver();
    initContactForm();
});

/* --------------------------------------------------------------------------
   1. PRELOADER ENGINE
   -------------------------------------------------------------------------- */
function initPreloader() {
    const preloader = document.getElementById('preloader');
    const progressBar = document.getElementById('progressBar');
    if (!preloader || !progressBar) return;

    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 15) + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => {
                preloader.style.opacity = '0';
                preloader.style.visibility = 'hidden';
                document.body.classList.add('loaded');
            }, 400);
        }
        progressBar.style.width = `${progress}%`;
    }, 60);
}

/* --------------------------------------------------------------------------
   2. HERO BACKGROUND PARTICLE CANVAS ENGINE
   -------------------------------------------------------------------------- */
function initParticleBackground() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    const particleCount = 65;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;
            this.radius = Math.random() * 2 + 1;
            this.alpha = Math.random() * 0.6 + 0.2;
            this.color = Math.random() > 0.5 ? '#A855F7' : '#6C2BFF';
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 130) {
                    ctx.save();
                    ctx.globalAlpha = (1 - dist / 130) * 0.25;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = '#A855F7';
                    ctx.stroke();
                    ctx.restore();
                }
            }
        }

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        requestAnimationFrame(animate);
    }

    animate();
}

/* --------------------------------------------------------------------------
   3. CUSTOM CURSOR (DESKTOP)
   -------------------------------------------------------------------------- */
function initCustomCursor() {
    const cursor = document.getElementById('customCursor');
    const follower = document.getElementById('cursorFollower');
    if (!cursor || !follower) return;

    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = `${mouseX}px`;
        cursor.style.top = `${mouseY}px`;
    });

    function render() {
        followerX += (mouseX - followerX) * 0.15;
        followerY += (mouseY - followerY) * 0.15;
        follower.style.left = `${followerX}px`;
        follower.style.top = `${followerY}px`;
        requestAnimationFrame(render);
    }

    render();

    // Hover effects on interactive elements
    const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, .glass-card, .category-pill');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-active'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
    });
}

/* --------------------------------------------------------------------------
   4. WEB AUDIO API UI SOUND ENGINE
   -------------------------------------------------------------------------- */
let soundEnabled = true;
let audioCtx = null;

function initSoundEngine() {
    const soundToggle = document.getElementById('soundToggle');
    if (!soundToggle) return;

    soundToggle.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        soundToggle.classList.toggle('active', soundEnabled);
        const icon = soundToggle.querySelector('.sound-icon');
        if (icon) {
            icon.className = soundEnabled ? 'fa-solid fa-volume-high sound-icon' : 'fa-solid fa-volume-xmark sound-icon';
        }
        if (soundEnabled) playSynthSound(520, 0.08, 'sine');
    });

    document.querySelectorAll('.btn, .category-pill, .filter-btn, .nav-link').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if (soundEnabled) playSynthSound(350, 0.03, 'sine');
        });
        el.addEventListener('click', () => {
            if (soundEnabled) playSynthSound(680, 0.06, 'triangle');
        });
    });
}

function playSynthSound(freq, duration, type = 'sine') {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
        // Audio fallback ignore
    }
}

/* --------------------------------------------------------------------------
   5. NAVIGATION & MOBILE DRAWER
   -------------------------------------------------------------------------- */
function initNavigation() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileDrawerClose = document.getElementById('mobileDrawerClose');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link, .mobile-drawer-cta');

    if (mobileMenuToggle && mobileDrawer) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileDrawer.classList.add('open');
        });
    }

    if (mobileDrawerClose && mobileDrawer) {
        mobileDrawerClose.addEventListener('click', () => {
            mobileDrawer.classList.remove('open');
        });
    }

    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileDrawer) mobileDrawer.classList.remove('open');
        });
    });
}

/* --------------------------------------------------------------------------
   6. CUSTOM WEBSITE ORDER CONFIGURATOR
   -------------------------------------------------------------------------- */
const categoryData = {
    'Business Website': {
        timeline: '3 - 5 Days Delivery',
        features: [
            'Mobile-first responsive layout',
            'Service showcase & lead booking',
            'Google Maps & contact integrations',
            'SEO optimization & lightning fast speed'
        ]
    },
    'Portfolio Website': {
        timeline: '2 - 4 Days Delivery',
        features: [
            'Interactive project showcase & lightbox',
            'Custom resume/CV & skills matrix',
            'Social media & contact integration',
            'Smooth Framer-style micro-animations'
        ]
    },
    'Birthday Surprise Website': {
        timeline: '1 - 2 Days Delivery',
        features: [
            'Interactive memory gallery & video embeds',
            'Countdown timer & secret unlock message',
            'Surprise gift reveal audio & confetti burst',
            'Personalized theme & background music'
        ]
    },
    'Date Ask-Out Website': {
        timeline: '1 - 2 Days Delivery',
        features: [
            'Playful "Yes / No" interactive buttons (No button runs away!)',
            'Romantic photo timeline & custom love note',
            'Date itinerary selection & RSVP response handler',
            'Celebratory music & heart particle effects'
        ]
    },
    'Wedding Invitation Website': {
        timeline: '3 - 5 Days Delivery',
        features: [
            'Digital RSVP form with guest counter',
            'Event venue location map & schedule timeline',
            'Our Story photo gallery & dress code guide',
            'Mobile-friendly instant WhatsApp sharing'
        ]
    },
    'Event Website': {
        timeline: '3 - 5 Days Delivery',
        features: [
            'Speaker bios & schedule agenda grid',
            'Ticket booking / registration portal',
            'Countdown timer & venue directions',
            'Live social media feed integration'
        ]
    },
    'Cafe / Restaurant Website': {
        timeline: '3 - 4 Days Delivery',
        features: [
            'Interactive visual food & drink menu',
            'Table reservation booking form',
            'Customer reviews & Google Maps location',
            'Mobile-optimized one-tap calling'
        ]
    },
    'Clinic / Healthcare Website': {
        timeline: '4 - 6 Days Delivery',
        features: [
            'Patient appointment booking system',
            'Doctor profile & specialty highlights',
            'Patient testimonials & FAQ accordion',
            'HIPAA/GDPR compliant privacy & trust design'
        ]
    },
    'Startup Landing Page': {
        timeline: '4 - 7 Days Delivery',
        features: [
            'High-converting product waitlist / lead capture',
            'Interactive feature preview & pricing matrix',
            'Analytics integration (Google / PostHog)',
            'Stripe / Razorpay payment gateway integration ready'
        ]
    },
    'Personal Brand Website': {
        timeline: '3 - 5 Days Delivery',
        features: [
            'Authority-building bio & press highlights',
            'Newsletter subscription integration',
            'Book a consultation calendar booking',
            'Blog / Insights publication section'
        ]
    },
    'Custom Creative Idea': {
        timeline: 'Custom Timeline',
        features: [
            'Custom UI/UX & bespoke code architecture',
            'Specialized 3D / canvas animations',
            'API integrations & custom backend',
            '1-on-1 strategy session with Veenly engineers'
        ]
    }
};

function initCustomOrderConfigurator() {
    const categoryPills = document.querySelectorAll('.category-pill');
    const selectedCatTitle = document.getElementById('selectedCatTitle');
    const estTimeline = document.getElementById('estTimeline');
    const estFeatures = document.getElementById('estFeatures');

    categoryPills.forEach(pill => {
        pill.addEventListener('click', () => {
            categoryPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            const category = pill.getAttribute('data-category');
            if (categoryData[category]) {
                if (selectedCatTitle) selectedCatTitle.textContent = category;
                if (estTimeline) estTimeline.innerHTML = `<i class="fa-solid fa-clock"></i> ${categoryData[category].timeline}`;
                if (estFeatures) {
                    estFeatures.innerHTML = categoryData[category].features
                        .map(feat => `<li><i class="fa-solid fa-check-circle"></i> ${feat}</li>`)
                        .join('');
                }
            }
        });
    });
}

function selectOrderCategory(categoryName) {
    const pills = document.querySelectorAll('.category-pill');
    pills.forEach(p => {
        if (p.getAttribute('data-category') === categoryName) {
            p.click();
        }
    });
    applySelectedCategoryToForm(categoryName);
}

function applySelectedCategoryToForm(catName) {
    const formSelect = document.getElementById('formProjectType');
    const activePill = document.querySelector('.category-pill.active');
    const chosenCat = catName || (activePill ? activePill.getAttribute('data-category') : '');

    if (formSelect && chosenCat) {
        formSelect.value = chosenCat;
    }
}

/* --------------------------------------------------------------------------
   7. PROJECT FILTERS & LIVE PREVIEW MODALS
   -------------------------------------------------------------------------- */
function initProjectFiltersAndModals() {
    // Project Category Filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // Live Preview Modal
    const modal = document.getElementById('livePreviewModal');
    const modalTitle = document.getElementById('modalProjectTitle');
    const modalIframe = document.getElementById('modalIframe');
    const modalExternalLink = document.getElementById('modalExternalLink');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const deviceBtns = document.querySelectorAll('.device-btn');
    const modalViewport = document.getElementById('modalViewport');

    const previewBtns = document.querySelectorAll('.live-preview-modal-btn');
    previewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const url = btn.getAttribute('data-url');
            const title = btn.getAttribute('data-title');

            if (modalTitle) modalTitle.textContent = title;
            if (modalIframe) modalIframe.src = url;
            if (modalExternalLink) modalExternalLink.href = url;
            if (modal) modal.classList.add('open');
        });
    });

    if (modalCloseBtn && modal) {
        modalCloseBtn.addEventListener('click', () => {
            modal.classList.remove('open');
            if (modalIframe) modalIframe.src = 'about:blank';
        });
    }

    // Modal device switcher (Desktop vs Mobile Frame)
    deviceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            deviceBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const device = btn.getAttribute('data-device');
            if (modalViewport) {
                modalViewport.className = `modal-body device-viewport ${device}`;
            }
        });
    });
}

/* --------------------------------------------------------------------------
   8. VEENLY PLAYGROUND WIDGETS
   -------------------------------------------------------------------------- */
function initPlayground() {
    // Canvas Experiment in Playground
    const pgCanvas = document.getElementById('pgParticleCanvas');
    if (pgCanvas) {
        const ctx = pgCanvas.getContext('2d');
        let width = pgCanvas.width = pgCanvas.parentElement.clientWidth;
        let height = pgCanvas.height = pgCanvas.parentElement.clientHeight;
        let pDots = [];

        for (let i = 0; i < 30; i++) {
            pDots.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 4 + 2,
                dx: (Math.random() - 0.5) * 2,
                dy: (Math.random() - 0.5) * 2,
                color: Math.random() > 0.5 ? '#A855F7' : '#6C2BFF'
            });
        }

        function drawPg() {
            ctx.clearRect(0, 0, width, height);
            pDots.forEach(d => {
                d.x += d.dx;
                d.y += d.dy;
                if (d.x < 0 || d.x > width) d.dx *= -1;
                if (d.y < 0 || d.y > height) d.dy *= -1;

                ctx.beginPath();
                ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
                ctx.fillStyle = d.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = d.color;
                ctx.fill();
            });
            requestAnimationFrame(drawPg);
        }
        drawPg();
    }

    // Glass Customizer Live Sliders
    const colorPicker = document.getElementById('pgColorPicker');
    const blurRange = document.getElementById('pgBlurRange');
    const glowRange = document.getElementById('pgGlowRange');
    const glassPreview = document.getElementById('pgGlassPreview');
    const blurVal = document.getElementById('blurVal');
    const glowVal = document.getElementById('glowVal');

    if (colorPicker && blurRange && glowRange && glassPreview) {
        function updateGlassStyle() {
            const color = colorPicker.value;
            const blur = blurRange.value;
            const glow = glowRange.value;

            if (blurVal) blurVal.textContent = `${blur}px`;
            if (glowVal) glowVal.textContent = `${glow}px`;

            glassPreview.style.backdropFilter = `blur(${blur}px)`;
            glassPreview.style.webkitBackdropFilter = `blur(${blur}px)`;
            glassPreview.style.borderColor = color;
            glassPreview.style.boxShadow = `0 0 ${glow}px ${color}`;
        }

        colorPicker.addEventListener('input', updateGlassStyle);
        blurRange.addEventListener('input', updateGlassStyle);
        glowRange.addEventListener('input', updateGlassStyle);
    }
}

// Code Sandbox Snippets
const snippets = {
    glow: `/* Veenly Neon Glow Engine */\n.glowing-element {\n  background: #0A0A10;\n  border: 1px solid #A855F7;\n  box-shadow: 0 0 25px rgba(168, 85, 247, 0.5);\n  transition: all 0.4s ease;\n}`,
    tilt: `// Veenly 3D Gyro Tilt Handler\nfunction apply3DTilt(element, mouseX, mouseY) {\n  const rotateX = (mouseY / 20) * -1;\n  const rotateY = mouseX / 20;\n  element.style.transform = \`perspective(1000px) rotateX(\${rotateX}deg) rotateY(\${rotateY}deg)\`;\n}`,
    audio: `// Web Audio API Synth Trigger\nconst audioCtx = new AudioContext();\nconst osc = audioCtx.createOscillator();\nosc.frequency.value = 680;\nosc.start();`
};

function triggerSnippet(key) {
    const codeDisplay = document.getElementById('codeSnippetDisplay');
    if (!codeDisplay || !snippets[key]) return;

    let text = snippets[key];
    codeDisplay.textContent = '';
    let index = 0;

    const timer = setInterval(() => {
        codeDisplay.textContent += text[index];
        index++;
        if (index >= text.length) clearInterval(timer);
    }, 15);
}

/* --------------------------------------------------------------------------
   9. PROCESS TIMELINE ANIMATION
   -------------------------------------------------------------------------- */
function initProcessTimeline() {
    const timelineProgress = document.getElementById('timelineProgress');
    const timelineSection = document.getElementById('process');

    if (!timelineProgress || !timelineSection) return;

    window.addEventListener('scroll', () => {
        const rect = timelineSection.getBoundingClientRect();
        const winHeight = window.innerHeight;

        if (rect.top < winHeight && rect.bottom > 0) {
            const totalHeight = rect.height;
            const visible = winHeight - rect.top;
            let percent = (visible / totalHeight) * 100;
            percent = Math.max(0, Math.min(100, percent));
            timelineProgress.style.height = `${percent}%`;
        }
    });
}

/* --------------------------------------------------------------------------
   10. 3D TILT EFFECT FOR CARDS
   -------------------------------------------------------------------------- */
function init3DTiltEffect() {
    const tiltElements = document.querySelectorAll('.tilt-element');

    tiltElements.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            const rotateX = (y / rect.height) * -12;
            const rotateY = (x / rect.width) * 12;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    });
}

/* --------------------------------------------------------------------------
   11. SCROLL REVEAL OBSERVER & STAT COUNTERS
   -------------------------------------------------------------------------- */
function initScrollObserver() {
    const fadeElements = document.querySelectorAll('.fade-in-up');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');

                // Check for counter animations inside
                const counters = entry.target.querySelectorAll('[data-count]');
                counters.forEach(counter => {
                    const target = parseFloat(counter.getAttribute('data-count'));
                    let current = 0;
                    const step = target / 40;
                    const timer = setInterval(() => {
                        current += step;
                        if (current >= target) {
                            current = target;
                            clearInterval(timer);
                        }
                        counter.textContent = target % 1 === 0 ? `${Math.floor(current)}+` : `${current.toFixed(1)}%`;
                    }, 30);
                });
            }
        });
    }, { threshold: 0.1 });

    fadeElements.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   12. CONTACT FORM & CELEBRATION MODAL
   -------------------------------------------------------------------------- */
function initContactForm() {
    const form = document.getElementById('veenlyContactForm');
    const successModal = document.getElementById('successModal');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Trigger celebration sound
            if (soundEnabled) playSynthSound(880, 0.3, 'triangle');

            if (successModal) {
                successModal.classList.add('open');
            }

            form.reset();
        });
    }
}

function closeSuccessModal() {
    const successModal = document.getElementById('successModal');
    if (successModal) successModal.classList.remove('open');
}
