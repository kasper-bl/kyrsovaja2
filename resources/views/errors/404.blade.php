<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('css/fonts.css') }}">
    <link rel="stylesheet" href="{{ asset('css/error.css') }}">
    
    <title>Ошибка 404</title>
</head>
<body>
    <header class="header wrapper">
        <a class="button" href="{{ url('/') }}">Вернуться на главную</a>
    </header>
    <main>
        <section class="main-content wrapper">
            <h2>404</h2>
            <h3>К сожалению, страница не доступна</h3>
            <p>Возможно, она удалена или перенесена.</p>
        </section>
    </main>
</body>
</html>