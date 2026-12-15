<?php
declare(strict_types=1);

$premiere = new DateTimeImmutable('2026-12-16 00:00:00', new DateTimeZone('Asia/Manila'));
$premiereIso = $premiere->format(DateTimeInterface::ATOM);
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#030704">
  <meta name="description" content="A Philippine-time countdown to December 16, 2026.">
  <title>Doomsday Is Coming</title>
  <script>
    const isDemoPreview = new URLSearchParams(window.location.search).has('demo');
    if (window.location.hostname === 'doomsdaycounter.github.io' && !isDemoPreview) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function(){dataLayer.push(arguments);};
      window.gtag('js', new Date());

      const gtmScript = document.createElement('script');
      gtmScript.async = true;
      gtmScript.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-5TLJS6GT';
      document.head.appendChild(gtmScript);
    }
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="hero" data-premiere="<?= htmlspecialchars($premiereIso, ENT_QUOTES, 'UTF-8') ?>">
    <div class="hero__image hero__image--a" aria-hidden="true"></div>
    <div class="hero__image hero__image--b" aria-hidden="true"></div>
    <div class="hero__shade" aria-hidden="true"></div>
    <div class="particles" aria-hidden="true"></div>

    <section class="countdown" aria-labelledby="countdown-title">
      <h1 id="countdown-title">Doomsday Is Coming</h1>

      <div class="clock" role="timer" aria-live="off" aria-label="Countdown to December 16, 2026 in Philippine Standard Time">
        <div class="clock__unit">
          <span class="clock__number" id="months">00</span>
          <span class="clock__label">Months</span>
        </div>
        <span class="clock__separator" aria-hidden="true">:</span>
        <div class="clock__unit">
          <span class="clock__number" id="days">00</span>
          <span class="clock__label">Days</span>
        </div>
        <span class="clock__separator" aria-hidden="true">:</span>
        <div class="clock__unit">
          <span class="clock__number" id="hours">00</span>
          <span class="clock__label">Hours</span>
        </div>
        <span class="clock__separator" aria-hidden="true">:</span>
        <div class="clock__unit">
          <span class="clock__number" id="minutes">00</span>
          <span class="clock__label">Minutes</span>
        </div>
        <span class="clock__separator" aria-hidden="true">:</span>
        <div class="clock__unit">
          <span class="clock__number" id="seconds">00</span>
          <span class="clock__label">Seconds</span>
        </div>
      </div>

    </section>

    <div class="audio-controls">
      <button class="sound-toggle" type="button" aria-label="Turn sound off" aria-pressed="true">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path class="sound-toggle__speaker" d="M4 9v6h4l5 4V5L8 9H4Z" />
          <path class="sound-toggle__waves" d="M16 8.2a5 5 0 0 1 0 7.6M18.8 5.5a9 9 0 0 1 0 13" />
          <path class="sound-toggle__mute" d="m16.5 9 5 5m0-5-5 5" />
        </svg>
      </button>
      <input class="volume-control" type="range" min="0" max="100" value="100" step="1" aria-label="Sound volume">
    </div>

    <audio id="clock-tick" src="assets/audio/clock-tick.m4a?v=2" preload="auto"></audio>
    <audio id="doomsday-finale" preload="auto">
      <source src="assets/audio/doomsday-finale.mp4" type="audio/mp4">
    </audio>
  </main>

  <script src="script.js"></script>
</body>
</html>
