# Оптимизация графики: Canvas vs OffscreenCanvas

Это руководство объясняет, как вынести отрисовку сложной графики (`bad.html`) в фоновый поток с помощью `OffscreenCanvas` (`good.html`).

---

## 🔴 BAD.html — Отрисовка в основном потоке

### Что происходит
Каждый кадр (60 раз в секунду) основной поток должен:
1.  Вычислить положение тысяч частиц.
2.  Стереть старое изображение на Canvas.
3.  Нарисовать каждую частицу заново.

```javascript
// ПЛОХО: Отрисовка в цикле анимации мешает UI
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => p.draw(ctx)); // Тяжелая нагрузка
    requestAnimationFrame(animate);
}
```

### Последствия
-   **Frame Drops**: Если отрисовка занимает > 16мс, FPS падает.
-   **Jank**: Интерфейс (скролл, кнопки) тормозит вместе с анимацией.

---

## 🟢 GOOD.html — OffscreenCanvas + Worker

### Как это работает
`OffscreenCanvas` — это API, которое позволяет передать управление холстом в Web Worker. Весь процесс "вычисление + отрисовка" уходит из основного потока.

#### 1. Передача управления (`main.js`)
```javascript
const canvas = document.getElementById('canvas');
const offscreen = canvas.transferControlToOffscreen();
const worker = new Worker('canvas-worker.js');

// Отправляем холст в воркер
worker.postMessage({ type: 'init', canvas: offscreen }, [offscreen]);
```

#### 2. Отрисовка в воркере (`canvas-worker.js`)
```javascript
self.onmessage = function(e) {
    if (e.data.type === 'init') {
        const ctx = e.data.canvas.getContext('2d');
        startAnimation(ctx); // Рисуем прямо здесь!
    }
};
```

### Преимущества
1.  **60 FPS гарантировано**: Даже если основной поток занят тяжелой обработкой данных, анимация в воркере будет продолжаться плавно.
2.  **Изоляция**: Графический конвейер отделен от логики приложения.

---

## 🔍 Как проверить в DevTools

1.  **Performance Tab**:
    *   В `good.html` вы увидите высокую активность в секции **Worker**, в то время как **Main** поток будет практически свободен (`IDLE`).
2.  **Layers Tab**:
    *   Вы можете увидеть, как `OffscreenCanvas` создает отдельный слой для композиции.

---

## 💡 Важные моменты
-   **Поддержка**: `OffscreenCanvas` поддерживается не всеми браузерами (нужен фолбек для Safari < 16.4).
-   **События**: Воркер не имеет доступа к DOM, поэтому события мыши/клавиатуры нужно пересылать из основного потока (`postMessage`).
