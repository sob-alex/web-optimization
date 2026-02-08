// Web Worker для вычисления простых чисел
// Работает в отдельном потоке, не блокирует Main Thread

self.onmessage = function (e) {
    const start = performance.now();
    const limit = e.data.limit;
    const result = findPrimesWithProgress(limit);
    const duration = ((performance.now() - start) / 1000).toFixed(2);

    self.postMessage({ type: 'result', count: result, duration: duration });
};

function findPrimesWithProgress(limit) {
    const sieve = new Array(limit + 1).fill(true);
    sieve[0] = sieve[1] = false;

    const sqrtLimit = Math.sqrt(limit);
    let lastProgress = 0;

    for (let i = 2; i <= sqrtLimit; i++) {
        if (sieve[i]) {
            for (let j = i * i; j <= limit; j += i) {
                sieve[j] = false;
            }
        }

        // Отправляем прогресс каждые 10%
        const progress = Math.floor((i / sqrtLimit) * 100);
        if (progress >= lastProgress + 10) {
            lastProgress = progress;
            self.postMessage({ type: 'progress', percent: progress });
        }
    }

    // Считаем количество простых
    let count = 0;
    for (let i = 2; i <= limit; i++) {
        if (sieve[i]) count++;
    }

    return count;
}
