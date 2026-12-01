import { loadCatalog } from './utils.js';

// ----- Пагинация -----
function initPagination() {
    document.addEventListener('click', function (e) {
        const link = e.target.closest('.catalog__pagination a');
        if (!link) return;
        e.preventDefault();
        loadCatalog(link.getAttribute('href'), window.scrollY);
    });
}

// ----- Поиск -----
function initSearchForm() {
    const searchForm = document.getElementById('search-form');
    if (!searchForm) return;

    searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const params = new URLSearchParams(new FormData(searchForm)).toString();
        loadCatalog(searchForm.action + '?' + params, window.scrollY);
    });
}

// ----- Сортировка -----
function initSort() {
    document.addEventListener('click', function (e) {
        const sortOption = e.target.closest('.sort__options p');
        if (!sortOption) return;

        const sort = sortOption.getAttribute('data-sort');
        if (!sort) return;

        const url = new URL(window.location.href);
        url.searchParams.set('sort', sort);
        url.searchParams.delete('page');

        loadCatalog(url.toString(), window.scrollY, function (doc) {
            const newTitle = doc.querySelector('.sort__title p');
            const oldTitle = document.querySelector('.sort__title p');
            if (newTitle && oldTitle) oldTitle.textContent = newTitle.textContent;
        });
    });
}

// ----- Двойной слайдер игроков -----
function initPlayersSlider() {
    const sliderContainer = document.querySelector('.slider__container');
    if (!sliderContainer) return;

    const track       = document.getElementById('slider-track');
    const leftHandle  = document.getElementById('slider-left');
    const rightHandle = document.getElementById('slider-right');
    const label       = document.getElementById('slider-label');
    const inputMin    = document.getElementById('players-min');
    const inputMax    = document.getElementById('players-max');

    const MIN = 1, MAX = 18;
    const DEFAULT_MIN = 2, DEFAULT_MAX = 6;

    let currentMin = parseInt(inputMin.value, 10) || DEFAULT_MIN;
    let currentMax = parseInt(inputMax.value, 10) || DEFAULT_MAX;

    function updateSlider() {
        const leftPos  = ((currentMin - MIN) / (MAX - MIN)) * 100;
        const rightPos = ((currentMax - MIN) / (MAX - MIN)) * 100;

        leftHandle.style.left  = leftPos + '%';
        rightHandle.style.left = rightPos + '%';
        track.style.left  = leftPos + '%';
        track.style.right = (100 - rightPos) + '%';

        label.textContent = currentMin + '-' + currentMax;
        inputMin.value = currentMin;
        inputMax.value = currentMax;
    }

    function syncSliderWithUrl() {
        const params = new URLSearchParams(window.location.search);
        const urlMin = parseInt(params.get('players_min'), 10);
        const urlMax = parseInt(params.get('players_max'), 10);

        if (!isNaN(urlMin) && urlMin >= MIN && urlMin <= MAX) currentMin = urlMin;
        if (!isNaN(urlMax) && urlMax >= MIN && urlMax <= MAX) currentMax = urlMax;
        if (currentMin >= currentMax) currentMax = currentMin + 1;

        updateSlider();
    }

    function dragHandle(handle, isLeft) {
        function getX(e) {
            return e.touches ? e.touches[0].clientX : e.clientX;
        }

        function onMove(e) {
            const rect = sliderContainer.getBoundingClientRect();
            let percent = (getX(e) - rect.left) / rect.width;
            percent = Math.max(0, Math.min(1, percent));
            let value = Math.round(MIN + percent * (MAX - MIN));

            if (isLeft) {
                if (value >= currentMax) value = currentMax - 1;
                currentMin = value;
            } else {
                if (value <= currentMin) value = currentMin + 1;
                currentMax = value;
            }
            updateSlider();
        }

        function onEnd() {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onEnd);
            document.removeEventListener('touchmove', onMove);
            document.removeEventListener('touchend', onEnd);
        }

        function onStart(e) {
            e.preventDefault();
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onEnd);
            document.addEventListener('touchmove', onMove, { passive: false });
            document.addEventListener('touchend', onEnd);
        }

        handle.addEventListener('mousedown', onStart);
        handle.addEventListener('touchstart', onStart, { passive: false });
    }

    dragHandle(leftHandle, true);
    dragHandle(rightHandle, false);
    updateSlider();
    syncSliderWithUrl();

    document.addEventListener('catalog:updated', syncSliderWithUrl);
}

function initFilters() {
    const applyButton = document.getElementById('apply-filters');
    const filterForm  = document.getElementById('filter-form');

    if (applyButton && filterForm) {
        applyButton.addEventListener('click', function (e) {
            e.preventDefault();

            const params = new URLSearchParams();
            for (const [key, value] of new FormData(filterForm).entries()) {
                if (value !== '') params.append(key, value);
            }

            loadCatalog(window.location.pathname + '?' + params.toString(), window.scrollY);
        });
    }

    const resetButton = document.getElementById('reset-filters');
    if (resetButton) {
        resetButton.addEventListener('click', function (e) {
            e.preventDefault();

            if (filterForm) {
                filterForm.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(function (input) {
                    input.checked = false;
                });
            }

            history.pushState({}, '', window.location.pathname);
            document.dispatchEvent(new CustomEvent('catalog:updated'));

            const searchInput = document.querySelector('#search-form input[name="search"]');
            if (searchInput) searchInput.value = '';

            loadCatalog(window.location.pathname, window.scrollY);
        });
    }
}


export function initCatalog() {
    initPagination();
    initSearchForm();
    initSort();
    initPlayersSlider();
    initFilters();
}