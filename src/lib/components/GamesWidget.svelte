<script lang="ts">
  import BineroTile from './games/BineroTile.svelte';
  import SumdokuCell from './games/SumdokuCell.svelte';
</script>

<section>
  <h2>Today's puzzles</h2>
  <div class="games">
    <a href="/games/binero">
      <span class="icon tiles" aria-hidden="true">
        <BineroTile value={0} given />
        <BineroTile value={1} />
        <BineroTile value={1} given />
        <BineroTile value={0} />
      </span>
      <span class="name">Binero</span>
    </a>
    <a href="/games/sumdoku">
      <span class="icon cells" aria-hidden="true">
        <SumdokuCell value={2} sum={3} edges={[true, true, false, true]} />
        <SumdokuCell value={6} sum={14} edges={[true, true, false, true]} />
        <SumdokuCell value={1} edges={[false, true, true, true]} />
        <SumdokuCell value={8} edges={[false, true, true, true]} selected />
      </span>
      <span class="name">Sumdoku</span>
    </a>
  </div>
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

  .games {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-xl);
  }

  a {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-sm);
    text-decoration: none;
  }

  .name {
    font-weight: 600;
    text-decoration: underline;
  }

  .icon {
    display: grid;
    grid-template-columns: 1fr 1fr;
    width: 68px;
  }

  .tiles {
    gap: 4px;
  }

  .cells {
    border: 2px solid var(--text-secondary);
    border-radius: 8px;
    overflow: hidden;
  }

  @media (max-width: 768px) {
    section {
      padding: var(--spacing-lg);
      margin: var(--spacing-lg) 0;
    }
  }
</style>
