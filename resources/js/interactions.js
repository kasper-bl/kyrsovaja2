import { getCsrfToken } from './utils.js';

// ----- Бургер-меню -----
function initBurgerMenu() {
    const burgerMenu  = document.getElementById('burger-menu');
    const mobileMenu  = document.getElementById('mobile-menu');
    const menuOverlay = document.getElementById('menu-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-menu-link');

    if (!burgerMenu || !mobileMenu || !menuOverlay) return;

    function toggleMenu() {
        burgerMenu.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        menuOverlay.classList.toggle('active');
        document.body.classList.toggle('no-scroll');
    }

    burgerMenu.addEventListener('click', toggleMenu);
    menuOverlay.addEventListener('click', toggleMenu);
    mobileLinks.forEach(link => link.addEventListener('click', toggleMenu));
}

// ----- Избранное -----
function initFavorites() {
    document.addEventListener('click', function (e) {
        const icon       = e.target.closest('.favorite-icon');
        const removeIcon = e.target.closest('.remove-favorite');
        const target     = icon || removeIcon;
        if (!target) return;
        e.preventDefault();

        const gameId = target.getAttribute('data-game-id');
        const card   = removeIcon ? removeIcon.closest('.catalog__cart') : null;

        fetch('/favorite/toggle/' + gameId, {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': getCsrfToken(),
                'Content-Type': 'application/json'
            }
        })
            .then(function (response) {
                if (!response.ok) throw new Error('HTTP-ошибка: ' + response.status);
                return response.json();
            })
            .then(function (data) {
                if (data.status === 'added' && icon) {
                    icon.classList.add('favorite-icon--active');
                    icon.setAttribute('title', 'Убрать из избранного');
                }

                if (data.status === 'removed') {
                    if (icon) {
                        icon.classList.remove('favorite-icon--active');
                        icon.setAttribute('title', 'Добавить в избранное');
                    }
                    if (card) {
                        card.style.transition = 'opacity 0.3s, transform 0.3s';
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.9)';
                        setTimeout(function () { card.remove(); }, 300);
                    }
                }
            })
            .catch(function (error) {
                console.error('Ошибка избранного:', error);
            });
    });
}

// ----- Случайная игра -----
function initRandomGame() {
    const randomBtn = document.getElementById('random-game-btn');
    if (!randomBtn) return;

    randomBtn.addEventListener('click', function (e) {
        e.preventDefault();

        fetch('/game/random')
            .then(function (response) {
                if (!response.ok) throw new Error('HTTP-ошибка: ' + response.status);
                return response.json();
            })
            .then(function (data) {
                if (data.id) {
                    window.location.href = '/game/' + data.id;
                } else {
                    alert('Игр пока нет в базе');
                }
            })
            .catch(function (error) {
                console.error('Ошибка случайной игры:', error);
                alert('Не удалось загрузить случайную игру');
            });
    });
}

export function initInteractions() {
    initBurgerMenu();
    initFavorites();
    initRandomGame();
}