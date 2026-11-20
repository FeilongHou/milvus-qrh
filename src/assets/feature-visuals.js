(() => {
  const visual = document.querySelector('.feature-visual');
  const controls = visual.querySelector('[data-visual-controls]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function reveal(element) {
    if (reducedMotion.matches) return;
    element.getAnimations().forEach(animation => animation.cancel());
    element.animate([
      { opacity: 0.56, transform: 'translateY(4px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 260, easing: 'ease-out' });
  }

  function switchOn(button, apply) {
    if (button.getAttribute('aria-pressed') === 'true') return;
    controls.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    apply(button);
  }

  if (visual.dataset.visual === 'timestamp') {
    const instant = new Date(visual.querySelector('[data-stored]').dateTime);
    const returned = visual.querySelector('output');
    const displayTime = returned.querySelector('time');
    const displayOffset = returned.querySelector('span');
    for (const button of controls.querySelectorAll('[data-zone]')) {
      button.addEventListener('click', () => switchOn(button, selected => {
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: selected.dataset.zone,
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
          timeZoneName: 'longOffset',
        }).formatToParts(instant);
        const part = type => parts.find(item => item.type === type).value;
        const offset = part('timeZoneName');
        displayTime.textContent = part('hour') + ':' + part('minute');
        displayOffset.textContent = offset === 'GMT' ? 'UTC+00:00' : offset.replace('GMT', 'UTC').replace('-', '−');
        reveal(returned);
      }));
    }
  } else {
    const stages = {
      before: ['Visible', 'Present', 'Session A is eligible for reads and still in the segment.'],
      filtering: ['Filtered', 'Present', 'Reads skip Session A. Its data is still in the segment.'],
      compaction: ['Filtered', 'Omitted', 'The rewritten segment omits Session A. Session B’s deadline is still ahead.'],
    };
    const reads = visual.querySelector('[data-traced-row] [data-lane="reads"]');
    const segment = visual.querySelector('[data-traced-row] [data-lane="segment"]');
    const detail = visual.querySelector('.diagram-state');

    function update(cell, state) {
      if (cell.dataset.state === state) return;
      cell.dataset.state = state;
      cell.textContent = state;
      reveal(cell);
    }

    for (const button of controls.querySelectorAll('[data-phase]')) {
      button.addEventListener('click', () => switchOn(button, selected => {
        const [readState, segmentState, explanation] = stages[selected.dataset.phase];
        update(reads, readState);
        update(segment, segmentState);
        detail.textContent = explanation;
      }));
    }
  }

  visual.dataset.interactive = '';
  controls.hidden = false;
})();
