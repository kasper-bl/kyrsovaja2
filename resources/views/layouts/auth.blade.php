<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    @vite(['resources/css/auth.css', 'resources/js/app.js'])
    <title>@yield('title', 'GameGrad')</title>
</head>
<body>
    <header class="header wrapper">
        <a href="{{ url('/') }}" class="button">Выход</a>
    </header>

    <main>
        @yield('content')
    </main>
</body>
</html>