# 🚀 Browser-Perf-Sandbox

Практический репозиторий для изучения производительности браузера. Каждый модуль содержит пару `bad.html` / `good.html` — наглядная демонстрация разницы между плохим и хорошим подходом.

## 📋 Модули

| # | Модуль | Тема | Что изучаем |
|---|--------|------|-------------|
| 01 | [css-rendering](./01-css-rendering/) | Layout vs Composite | `transform` vs `top/left`, GPU-слои |
| 02 | [js-execution](./02-js-execution/) | Layout Thrashing | Пакетная работа с DOM, `requestAnimationFrame` |
| 03 | [modern-rendering](./03-modern-rendering/) | CSS Containment | `content-visibility`, `contain` |
| 04 | [multi-threading](./04-multi-threading/) | Web Workers | Вынос вычислений в отдельный поток |
| 05 | [advanced-graphics](./05-advanced-graphics/) | OffscreenCanvas | Рендеринг canvas в Worker |
| 06 | [ux-stability](./06-ux-stability/) | CLS & Virtualization | Виртуальный скролл, `aspect-ratio` |
| 07 | [network-and-loading](./07-network-and-loading/) | Resource Hints | `preconnect`, `loading="lazy"` |
| 08 | [scheduling](./08-scheduling/) | Main Thread Yielding | `requestIdleCallback` |
| 09 | [memory-leaks](./09-memory-leaks/) | Memory Management | Event listeners, WeakMap, cleanup patterns |

---

## 🛠 Как использовать

### 1. Откройте файлы в браузере
```bash
# Из корня репозитория
# Запустите любой локальный сервер
# Откройте http://localhost:8080
```

### 2. Откройте DevTools (F12)

### 3. Сравните bad.html и good.html

Каждый файл содержит комментарии с инструкциями, что именно смотреть в DevTools.

---

## 🔍 Что смотреть в Chrome DevTools

### Performance Tab
- **Layout (фиолетовый)** — пересчёт позиций элементов
- **Paint (зелёный)** — отрисовка пикселей
- **Composite (зелёный)** — GPU-композитинг
- **Long Task** — задачи >50ms блокирующие UI

### Rendering Tab
- **Paint flashing** — подсветка перерисовываемых областей
- **Layer borders** — границы GPU-слоёв
- **FPS meter** — счётчик кадров в секунду

### Layers Tab
- Визуализация GPU-слоёв
- Причины создания слоёв

### Network Tab
- Время DNS/TCP/TLS соединения
- Порядок загрузки ресурсов

---

## 📝 Краткое описание модулей

### 01. CSS Rendering (Layout vs Composite)
| Bad | Good |
|-----|------|
| Анимация через `top`/`left` | Анимация через `transform` |
| Каждый кадр → Layout | Только Composite (GPU) |

### 02. JS Execution (Layout Thrashing)
| Bad | Good |
|-----|------|
| Чтение/запись DOM вперемешку | Сначала все чтения, потом записи |
| 100 Layout за кадр | 1 Layout за кадр |

### 03. Modern Rendering (Containment)
| Bad | Good |
|-----|------|
| Все блоки рендерятся сразу | `content-visibility: auto` |
| Долгий First Paint | Блоки рендерятся при скролле |

### 04. Multi-threading (Workers)
| Bad | Good |
|-----|------|
| Вычисления в Main Thread | Web Worker |
| UI зависает | UI отзывчив |

### 05. Advanced Graphics (OffscreenCanvas)
| Bad | Good |
|-----|------|
| Canvas в Main Thread | OffscreenCanvas в Worker |
| ~30 FPS | ~60 FPS |

### 06. UX Stability (CLS & Virtualization)
| Bad | Good |
|-----|------|
| 10,000 DOM элементов | Виртуальный скролл (~20 элементов) |
| Картинки без размеров | `aspect-ratio` |

### 07. Network & Loading (Resource Hints)
| Bad | Good |
|-----|------|
| Нет подсказок браузеру | `<link rel="preconnect">` |
| Все картинки сразу | `loading="lazy"` |

### 08. Scheduling (Main Thread Yielding)
| Bad | Good |
|-----|------|
| Тяжёлый скрипт сразу | `requestIdleCallback` |
| Блокирует взаимодействие | UI отзывчив |

### 09. Memory Leaks (Memory Management)
| Bad | Good |
|-----|------|
| Event listeners не удаляются | `removeEventListener` + cleanup |
| Detached DOM в памяти | `WeakMap` для ссылок |
| Таймеры не очищаются | `clearInterval` |
| Замыкания держат объекты | Паттерн `dispose()` |

---

## 🎓 Дополнительные ресурсы

- [web.dev/performance](https://web.dev/performance/)
- [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance/)
- [Rendering Performance](https://web.dev/rendering-performance/)
- [CSS Containment](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment)

---

## 📄 Лицензия

MIT — используйте для обучения!
