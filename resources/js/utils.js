export function getCsrfToken() {
    const meta = document.querySelector('meta[name="csrf-token"]');
    if (!meta) throw new Error('CSRF-токен не найден в <meta name="csrf-token">');
    return meta.getAttribute('content');
}

/**
 * Единая AJAX-загрузка каталога.
 * @param {string} url
 * @param {number} scrollPosition
 * @param {Function} [onAfterUpdate]
 */
export function loadCatalog(url, scrollPosition = 0, onAfterUpdate = null) {
    return fetch(url)
        .then(function (response) {
            if (!response.ok) throw new Error('HTTP-ошибка: ' + response.status);
            return response.text();
        })
        .then(function (html) {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const newContainer = doc.querySelector('#catalog-results');
            const oldContainer = document.querySelector('#catalog-results');

            if (!newContainer || !oldContainer) {
                throw new Error('Контейнер #catalog-results не найден в ответе');
            }

            oldContainer.innerHTML = newContainer.innerHTML;

            if (typeof onAfterUpdate === 'function') onAfterUpdate(doc);

            window.scrollTo(0, scrollPosition);
            history.pushState({}, '', url);

            document.dispatchEvent(new CustomEvent('catalog:updated'));
        })
        .catch(function (error) {
            console.error('Ошибка загрузки каталога:', error);
            window.location.href = url;
        });
}