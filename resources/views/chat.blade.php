<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>EduHelper - Educational AI Chatbot</title>
    <meta name="description" content="Learn about Solar System, Fractions, and Water Cycle with EduHelper AI">
    
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=inter:400,500,600,700" rel="stylesheet" />
    
    <!-- Styles and Scripts -->
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    
    <style>
        body {
            font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
        }
    </style>
</head>
<body class="antialiased">
    <div id="app"></div>
</body>
</html>
