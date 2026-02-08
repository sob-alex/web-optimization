# Многопоточность в браузере: Main Thread vs Web Workers

В данном руководстве рассматривается разница между выполнением тяжелых задач в основном потоке (`bad.html`) и выносом их в Web Worker (`good.html`).

---

## 🔴 BAD.html — Блокировка основного потока

### Что происходит
Когда тяжелая вычислительная задача (например, поиск простых чисел) запускается в основном потоке (Main Thread), браузер перестает отвечать на действия пользователя.

```javascript
// ПЛОХО: Тяжелые вычисления в основном потоке
function calculateInMainThread() {
    const result = findPrimes(10000000); // Занимает несколько секунд
    displayResult(result);
}
```

### Последствия
1. **Зависание интерфейса**: Кнопки не нажимаются, скролл не работает.
2. **Long Task**: В DevTools это отображается как "Long Task" (задача > 50мс).
3. **Плохой UX**: Пользователь думает, что страница сломалась.

### 🎯 Как увидеть блокировку

#### 1. FPS Counter (Счетчик кадров)
Самый наглядный способ! В правом верхнем углу страницы есть счетчик FPS, который обновляется через `requestAnimationFrame`.

**Когда Main Thread заблокирован:**
- Счетчик **замирает** на одном числе
- `requestAnimationFrame` не вызывается
- Это железобетонное доказательство блокировки

#### 2. Две анимации: GPU vs CPU

**🟢 Зеленый квадрат (GPU-анимация):**
```css
animation: spin 2s linear infinite;
@keyframes spin {
    to { transform: rotate(360deg); }
}
```
- Использует `transform` — работает в **Compositor Thread**
- **НЕ зависает** даже при блокировке Main Thread
- Браузер крутит его силами GPU

**🔴 Красный квадрат (CPU-анимация):**
```css
animation: slide 2s ease-in-out infinite alternate;
@keyframes slide {
    from { margin-left: 0; }
    to { margin-left: 100px; }
}
```
- Использует `margin-left` — требует **Layout** на Main Thread
- **ЗАВИСАЕТ** при блокировке!
- Это и есть настоящая блокировка UI

---

## 🟢 GOOD.html — Использование Web Workers

### Как это работает
Web Workers позволяют запускать JavaScript в фоновом потоке, отдельном от основного потока интерфейса.

#### 1. Создание воркера (`main.js`)
```javascript
// ХОРОШО: Создаем отдельный поток
const worker = new Worker('worker.js');

worker.postMessage({ type: 'calculate', limit: 10000000 });

worker.onmessage = (e) => {
    // Получаем результат без блокировки UI
    displayResult(e.data.count);
};
```

#### 2. Код воркера (`worker.js`)
```javascript
self.onmessage = function(e) {
    const start = performance.now();
    const result = findPrimes(e.data.limit);
    const duration = ((performance.now() - start) / 1000).toFixed(2);
    
    self.postMessage({ 
        type: 'result', 
        count: result,
        duration: duration 
    });
};
```

### Преимущества
1. **Responsive UI**: Основной поток свободен для обработки кликов и отрисовки кадров.
2. **FPS стабилен**: Счетчик продолжает работать — 60 FPS!
3. **Обе анимации работают**: И GPU, и CPU анимации продолжают идти.
4. **Параллелизм**: Вычисления идут на другом ядре процессора.

---

## 🔍 Инструменты анализа в DevTools

### 1. Performance Tab
**В `bad.html`:**
- Один огромный желтый блок `Task` (3-5 секунд)
- Красный треугольник "Long Task" сверху
- FPS падает до 0

**В `good.html`:**
- Main Thread почти пуст
- Работа видна в разделе **Worker**
- FPS стабильно 60

### 2. Performance Monitor
Откройте через `Cmd+Shift+P` → "Show Performance Monitor"

**Смотрите на:**
- **CPU usage**: В `good.html` высокая, но FPS не падает
- **JS heap size**: Память используется в Worker

### 3. Threads Panel
В Performance Tab разверните секцию **Threads**:
- `bad.html`: Только Main Thread
- `good.html`: Main + Worker Thread

---

## 💡 Когда использовать Web Workers?

✅ **Подходит для:**
- Сложные математические расчеты
- Обработка больших массивов данных
- Кодирование/декодирование видео или аудио
- Имитация физики в играх
- Парсинг больших JSON файлов

❌ **НЕ подходит для:**
- Работа с DOM (Worker не имеет доступа к `document`)
- Быстрые операции (< 50мс) — overhead создания Worker не окупится

---

## 🎓 Важное про анимации

### Почему `transform` не зависает?
Современные браузеры выносят `transform` и `opacity` в **Compositor Thread**, который работает независимо от Main Thread. Это оптимизация для плавных анимаций.

### Свойства, блокирующие Main Thread:
- `width`, `height`, `margin`, `padding` → **Layout**
- `color`, `background` → **Paint**
- `top`, `left` (без `position: fixed`) → **Layout**

### Свойства, работающие на GPU:
- `transform` (translate, rotate, scale)
- `opacity`
- `filter` (в некоторых случаях)
