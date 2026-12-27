<script lang="ts">
  import { onMount } from 'svelte';

  const CACHE_KEY = 'vibes_weather';
  const CACHE_TTL = 60 * 60 * 1000;
  const POSITION_TIMEOUT = 5000;

  let weather = null;
  let failed = false;

  onMount(async () => {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY));
    if (cached && Date.now() < cached.expires) {
      weather = cached.weather;
      return;
    }

    try {
      weather = await fetchWeather(await getCoordinates());
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ weather, expires: Date.now() + CACHE_TTL }));
    } catch (error) {
      console.error('[SunshineWidget] Error fetching weather:', error);
      failed = true;
    }
  });

  /** Resolves to null if the visitor declines, or does not answer in time */
  function getCoordinates() {
    return new Promise((resolve) => {
      // The built-in timeout does not include waiting for the visitor's permission
      setTimeout(() => resolve(null), POSITION_TIMEOUT);
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve(coords),
        () => resolve(null)
      );
    });
  }

  async function fetchWeather(coordinates) {
    // Without coordinates, the server uses the IP address instead
    const query = coordinates ? `?lat=${coordinates.latitude}&lon=${coordinates.longitude}` : '';
    const response = await fetch(`/api/weather${query}`);
    if (!response.ok) throw new Error(`Weather API responded with status ${response.status}`);
    return response.json();
  }
</script>

<div class="sunshine-widget">
  {#if weather}
    <div class="weather">
      <div class="icon">{weather.icon}</div>
      <div class="content">
        <h3>{weather.location}</h3>
        <p>{weather.description}</p>
        <p class="temperature">{weather.temperature}°C</p>
      </div>
    </div>
  {:else if failed}
    <p class="error">We couldn't check the weather right now. Please try again!</p>
  {:else}
    <div class="loading">
      <div class="sun">☀️</div>
      <p>Finding sunshine near you...</p>
    </div>
  {/if}
</div>

<style>
  .sunshine-widget {
    border: 3px solid var(--pastel-lavender);
    border-radius: 20px;
    padding: var(--spacing-xl);
    margin: var(--spacing-2xl) 0;
    background: var(--bg-card);
    animation: slideUp 0.8s ease-out;
  }

  .loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-md);
    text-align: center;
  }

  .sun {
    font-size: 48px;
    animation:
      rotate 4s linear infinite,
      pulse 2s ease-in-out infinite;
  }

  @keyframes rotate {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes pulse {
    50% {
      opacity: 0.6;
    }
  }

  .weather {
    display: flex;
    align-items: center;
    gap: var(--spacing-lg);
  }

  .icon {
    font-size: 64px;
    animation: pulse 2s ease-in-out infinite;
  }

  h3 {
    font-size: var(--font-size-xl);
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
  }

  .content p {
    line-height: var(--line-height-normal);
  }

  .content .temperature {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }

  .error {
    color: var(--text-secondary);
    font-style: italic;
    text-align: center;
    padding: var(--spacing-md);
  }

  @media (max-width: 768px) {
    .sunshine-widget {
      padding: var(--spacing-lg);
      margin: var(--spacing-lg) 0;
    }

    .weather {
      flex-direction: column;
      text-align: center;
    }

    .icon {
      font-size: 48px;
    }
  }
</style>
