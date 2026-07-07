// --- Vivo X300 Interactive Logic ---

// Configuration
const imageCount = 68;
const images = [];
let loadedCount = 0;
let targetFrame = 0;
let currentFrame = 0;

// Elements
const canvas = document.getElementById('exploded-canvas');
const ctx = canvas.getContext('2d');
const preloader = document.getElementById('preloader');
const loaderFill = document.getElementById('loader-fill');
const loaderText = document.getElementById('loader-text');
const scrollContainer = document.getElementById('scrolly-section');
const navbar = document.getElementById('main-navbar');
const navLinks = document.querySelectorAll('.nav-link');

// Lock scroll during preloading
document.body.style.overflow = 'hidden';

// Build file path using standard ASCII format
function getFramePath(index) {
    const idxStr = String(index).padStart(3, '0');
    return `photos of vivo/frame_${idxStr}.jpg`;
}

// Preload Images
function preloadImages() {
    for (let i = 0; i < imageCount; i++) {
        const img = new Image();
        
        img.onload = () => {
            loadedCount++;
            const percent = Math.round((loadedCount / imageCount) * 100);
            
            // Smoothly display load bar percentage
            loaderFill.style.width = percent + '%';
            loaderText.innerText = percent + '%';
            
            if (loadedCount === imageCount) {
                // Short buffer delay for premium visual fade-out
                setTimeout(() => {
                    preloader.classList.add('fade-out');
                    document.body.style.overflow = '';
                    initCanvas();
                    // Re-evaluate canvas sizing once layout shifts are complete
                    setTimeout(resizeCanvas, 800);
                }, 500);
            }
        };
        
        img.onerror = () => {
            console.error(`Failed to load image frame at index: ${i}`);
            loadedCount++; // Increment anyway to prevent locking user interface
            if (loadedCount === imageCount) {
                setTimeout(() => {
                    preloader.classList.add('fade-out');
                    document.body.style.overflow = '';
                    initCanvas();
                    setTimeout(resizeCanvas, 800);
                }, 500);
            }
        };
        
        // Src set last
        img.src = getFramePath(i);
        images.push(img);
    }
}

// Canvas Initialization
function initCanvas() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Start drawing loop
    requestAnimationFrame(animate);
}

// Responsive Aspect-Ratio Fit Canvas Draw
function drawImage(img) {
    if (!img) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const imgWidth = img.width;
    const imgHeight = img.height;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;
    
    let drawWidth, drawHeight;
    if (imgRatio > canvasRatio) {
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgRatio;
    } else {
        drawHeight = canvasHeight;
        drawWidth = canvasHeight * imgRatio;
    }
    
    const x = (canvasWidth - drawWidth) / 2;
    const y = (canvasHeight - drawHeight) / 2;
    
    ctx.drawImage(img, x, y, drawWidth, drawHeight);
}

// Canvas Resizing with fallback dimensions to handle initial zero layouts
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    
    // Redraw immediately after resize
    const frameIdx = Math.round(currentFrame);
    if (images[frameIdx]) {
        drawImage(images[frameIdx]);
    }
}

// Retrieve scroll progress of sticky section (0 to 1) with division-by-zero protection
function getScrollProgress() {
    const rect = scrollContainer.getBoundingClientRect();
    const scrollHeight = rect.height - window.innerHeight;
    if (scrollHeight <= 0) return 0;
    const progress = -rect.top / scrollHeight;
    return Math.min(Math.max(progress, 0), 1);
}

// Main Draw Loop (Running at up to 120fps using requestAnimationFrame)
function animate() {
    const progress = getScrollProgress();
    targetFrame = progress * (imageCount - 1);
    
    // Linear Interpolation (Lerp) for buttery deceleration scroll
    currentFrame += (targetFrame - currentFrame) * 0.12;
    
    // Render the interpolated frame
    const frameIdx = Math.round(currentFrame);
    if (images[frameIdx]) {
        drawImage(images[frameIdx]);
    }
    
    // Update story copy active layers based on position
    updateStorySteps();
    
    // Update navbar background & highlight active navigation item
    updateNavbarState();
    
    requestAnimationFrame(animate);
}

// Configuration for active text steps
const steps = [
    { id: 'step-intro' },
    { id: 'step-frame' },
    { id: 'step-camera' },
    { id: 'step-performance' },
    { id: 'step-outro' }
];

function updateStorySteps() {
    const viewportHeight = window.innerHeight;
    const middle = viewportHeight / 2;
    
    let activeStepId = null;
    let minDistance = Infinity;
    
    steps.forEach(step => {
        const el = document.getElementById(step.id);
        if (el) {
            const rect = el.getBoundingClientRect();
            const elCenter = rect.top + rect.height / 2;
            const distance = Math.abs(elCenter - middle);
            
            if (distance < minDistance) {
                minDistance = distance;
                activeStepId = step.id;
            }
            el.classList.remove('active');
        }
    });
    
    if (activeStepId) {
        const activeEl = document.getElementById(activeStepId);
        if (activeEl) {
            activeEl.classList.add('active');
        }
    }
}

// Update Navbar styling and active link indicators based on scroll depth
function updateNavbarState() {
    // Background fade transition
    if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    
    const scrollPos = window.scrollY;
    const windowHeight = window.innerHeight;
    const specsSection = document.getElementById('specs-section');
    const specsTop = specsSection.offsetTop;
    
    if (scrollPos >= specsTop - windowHeight / 2) {
        setActiveNavLink('Specs');
    } else {
        const activeStep = document.querySelector('.story-step.active');
        if (activeStep) {
            const id = activeStep.id;
            if (id === 'step-intro') {
                setActiveNavLink('Overview');
            } else if (id === 'step-frame') {
                setActiveNavLink('Design');
            } else if (id === 'step-camera') {
                setActiveNavLink('ZEISS Camera');
            } else if (id === 'step-performance') {
                setActiveNavLink('Performance');
            } else if (id === 'step-outro') {
                setActiveNavLink('Overview');
            }
        }
    }
}

function setActiveNavLink(labelText) {
    navLinks.forEach(link => {
        if (link.textContent.trim() === labelText) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Interactive Hover Lighting for Spec Cards
const cards = document.querySelectorAll('.spec-card');
cards.forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--x', `${x}px`);
        card.style.setProperty('--y', `${y}px`);
    });
});

// Anchor scroll offsets to ensure correct landing position
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
            targetEl.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Trigger image preloading
preloadImages();
