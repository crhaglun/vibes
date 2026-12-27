<script lang="ts">
  import BineroTile from './BineroTile.svelte';
</script>

<section>
  <h2>Today's puzzle</h2>
  <a href="/games/binero">
    <span class="tiles" aria-hidden="true">
      <BineroTile value={0} given />
      <BineroTile value={1} />
      <BineroTile value={1} given />
      <BineroTile value={0} />
    </span>
    <span class="name">Binero</span>
  </a>
</section>

<style>
  section {
    border: 3px solid var(--pastel-mint);
    border-radius: 20px;
    padding: var(--spacing-xl);
    margin: var(--spacing-2xl) 0;
    background: var(--bg-card);
    animation: slideUp 0.8s ease-out;
  }

  h2 {
    font-size: var(--font-size-xl);
    margin-bottom: var(--spacing-md);
  }

  a {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-sm);
    text-decoration: none;
  }

  .name {
    font-weight: 600;
    text-decoration: underline;
  }

  .tiles {
    display: grid;
    grid-template-columns: repeat(2, 2rem);
    gap: 4px;
  }

  @media (max-width: 768px) {
    section {
      padding: var(--spacing-lg);
      margin: var(--spacing-lg) 0;
    }
  }
</style>
