import { useEffect, useState } from 'react';
import { ITEMS } from '../game/inventory/items';
import { loadGame, saveGame } from '../game/save/session';
import { currentLine } from '../game/npcs/dialogue';
import { periodLabel } from '../game/simulation/clock';
import { useCoveStore } from '../game/state/useCoveStore';

export function Hud({ startupMessage = '' }: { startupMessage?: string }) {
  const focus = useCoveStore((state) => state.focus);
  const inventory = useCoveStore((state) => state.inventory);
  const inventoryOpen = useCoveStore((state) => state.inventoryOpen);
  const notice = useCoveStore((state) => state.notice);
  const clearNotice = useCoveStore((state) => state.clearNotice);
  const dayPeriod = useCoveStore((state) => state.dayPeriod);
  const clockPaused = useCoveStore((state) => state.clockPaused);
  const conversation = useCoveStore((state) => state.conversation);
  const advanceDialogue = useCoveStore((state) => state.advanceDialogue);
  const closeDialogue = useCoveStore((state) => state.closeDialogue);
  const [saveStatus, setSaveStatus] = useState(startupMessage);
  const [confirmLoad, setConfirmLoad] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const handle = window.setTimeout(() => clearNotice(notice.id), 2400);
    return () => window.clearTimeout(handle);
  }, [notice, clearNotice]);

  useEffect(() => {
    if (!saveStatus || confirmLoad) return;
    const handle = window.setTimeout(() => setSaveStatus(''), 2800);
    return () => window.clearTimeout(handle);
  }, [saveStatus, confirmLoad]);

  const onSave = () => {
    setConfirmLoad(false);
    setSaveStatus(saveGame().message);
  };

  const onLoad = () => {
    setConfirmLoad(true);
    setSaveStatus('Load the saved island? Current progress will be replaced.');
  };

  const onConfirmLoad = () => {
    setConfirmLoad(false);
    setSaveStatus(loadGame().message);
  };

  useEffect(() => {
    if (!conversation) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Escape') closeDialogue();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [conversation, closeDialogue]);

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

      <div className="save-panel">
        <button type="button" onClick={onSave}>
          Save
        </button>
        <button type="button" onClick={onLoad}>
          Load
        </button>
        {confirmLoad ? (
          <div className="save-confirm">
            <button type="button" onClick={onConfirmLoad}>
              Confirm load
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmLoad(false);
                setSaveStatus('Load cancelled.');
              }}
            >
              Cancel
            </button>
          </div>
        ) : null}
        {saveStatus ? <p className="save-status">{saveStatus}</p> : null}
      </div>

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

      {conversation ? (
        <section className="dialogue" aria-label="Conversation">
          <p className="eyebrow">{conversation.name}</p>
          <p className="dialogue-line">{currentLine(conversation)}</p>
          <div className="dialogue-actions">
            <button type="button" onClick={advanceDialogue}>
              {conversation.index + 1 >= conversation.lines.length ? 'Finish' : 'Continue'}
            </button>
            <button type="button" onClick={closeDialogue}>
              Close
            </button>
          </div>
        </section>
      ) : null}

      <p className="hint">
        WASD to walk · Space to jump · E to use · I for pockets · P to pause time · Save keeps this island · Drag to look · Scroll to zoom · O for orbit view
      </p>
    </div>
  );
}
