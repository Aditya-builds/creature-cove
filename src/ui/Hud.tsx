import { useEffect } from 'react';
import { ITEMS } from '../game/inventory/items';
import { periodLabel } from '../game/simulation/clock';
import { useCoveStore } from '../game/state/useCoveStore';

export function Hud() {
  const focus = useCoveStore((state) => state.focus);
  const inventory = useCoveStore((state) => state.inventory);
  const inventoryOpen = useCoveStore((state) => state.inventoryOpen);
  const notice = useCoveStore((state) => state.notice);
  const clearNotice = useCoveStore((state) => state.clearNotice);
  const dayPeriod = useCoveStore((state) => state.dayPeriod);
  const clockPaused = useCoveStore((state) => state.clockPaused);

  useEffect(() => {
    if (!notice) return;
    const handle = window.setTimeout(() => clearNotice(notice.id), 2400);
    return () => window.clearTimeout(handle);
  }, [notice, clearNotice]);

  return (
    <div className="hud">
      <header className="title-card">
        <p className="eyebrow">a quiet island</p>
        <h1>Creature Cove</h1>
      </header>

      <p className="clock">
        {periodLabel(dayPeriod)}
        {clockPaused ? ' · paused' : ''}
      </p>

      {inventoryOpen ? (
        <section className="pocket" aria-label="Inventory">
          <p className="eyebrow">pockets</p>
          <h2>Carried things</h2>
          {inventory.length === 0 ? (
            <p className="pocket-empty">Nothing collected yet.</p>
          ) : (
            <ul>
              {inventory.map((stack) => (
                <li key={stack.id}>
                  <span>{ITEMS[stack.id].name}</span>
                  <strong>{stack.quantity}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {focus ? (
        <div className="prompt">
          <p className="prompt-action">
            <kbd>E</kbd> {focus.action}
          </p>
          <p className="prompt-detail">{focus.label}</p>
        </div>
      ) : null}

      {notice ? <p className="notice">{notice.text}</p> : null}

      <p className="hint">
        WASD to walk · Space to jump · E to use · I for pockets · P to pause time · Drag to look · Scroll to zoom · O for orbit view
      </p>
    </div>
  );
}
