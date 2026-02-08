// OffscreenCanvas Worker для рендеринга частиц
// Работает полностью в отдельном потоке

let canvas = null;
let ctx = null;
let width = 0;
let height = 0;
let particles = [];
const PARTICLE_COUNT = 5000;

// FPS Counter
let frameCount = 0;
let lastTime = performance.now();

self.onmessage = function (e) {
    if (e.data.type === 'init') {
        canvas = e.data.canvas;
        ctx = canvas.getContext('2d');
        width = e.data.width;
        height = e.data.height;
        canvas.width = width;
        canvas.height = height;

        initParticles();
        render();
    } else if (e.data.type === 'resize') {
        width = e.data.width;
        height = e.data.height;
        canvas.width = width;
        canvas.height = height;
    }
};

function initParticles() {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            radius: Math.random() * 3 + 1,
            hue: Math.random() * 360
        });
    }
}

function render() {
    // Очищаем с затуханием для эффекта хвостов
    ctx.fillStyle = 'rgba(10, 10, 15, 0.1)';
    ctx.fillRect(0, 0, width, height);

    // Обновляем и рисуем частицы
    for (const p of particles) {
        // Физика
        p.x += p.vx;
        p.y += p.vy;

        // Отскок от стен
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Рисуем частицу
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 70%, 60%, 0.8)`;
        ctx.fill();
    }

    // FPS Counter
    frameCount++;
    const now = performance.now();
    if (now - lastTime >= 1000) {
        self.postMessage({ type: 'fps', value: frameCount });
        frameCount = 0;
        lastTime = now;
    }

    // Продолжаем анимацию
    requestAnimationFrame(render);
}
