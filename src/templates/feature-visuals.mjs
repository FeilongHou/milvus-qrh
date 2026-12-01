export const visualExamples = {
  timestamptz: 'Timestamp example',
  'entity-ttl': 'Expiry path',
};

function clock(hours, label, time, value) {
  return `<li class="clock-input">
    <span class="clock-face" style="--hours: ${hours}" aria-hidden="true"><i></i></span>
    <span class="diagram-label">${label}</span>
    <time class="clock-time" datetime="${value}">${time}</time>
  </li>`;
}

function timestampDiagram(transcript) {
  return `<section id="timestamp-example" class="feature-visual timestamp-visual" data-visual="timestamp" aria-labelledby="timestamp-diagram">
    <header class="diagram-heading">
      <h2 id="timestamp-diagram">One instant, two offsets</h2>
      <span class="diagram-label">1 May 2025</span>
    </header>
    <ol class="clock-inputs" role="list" aria-label="Timestamp inputs">
      ${clock(4, 'UTC · +00:00', '04:00', '2025-05-01T04:00:00Z')}
      ${clock(12, 'Shanghai · +08:00', '12:00', '2025-05-01T12:00:00+08:00')}
    </ol>
    <div class="clock-path" aria-hidden="true"><i></i><i></i><span></span></div>
    <div class="stored-instant">
      <span class="diagram-label">Stored instant</span>
      <time datetime="2025-05-01T04:00:00Z" data-stored>04:00 UTC</time>
    </div>
    <div class="zone-readout">
      <div class="zone-controls" data-visual-controls hidden>
        <span class="diagram-label" id="read-zone-label">Read time zone</span>
        <div class="diagram-options" role="group" aria-labelledby="read-zone-label">
          <button type="button" data-zone="UTC" aria-pressed="true">UTC</button>
          <button type="button" data-zone="Asia/Shanghai" aria-pressed="false">Shanghai</button>
          <button type="button" data-zone="America/New_York" aria-pressed="false">New York</button>
        </div>
      </div>
      <div class="zone-value">
        <span class="diagram-label">Returned value</span>
        <output aria-live="polite" aria-atomic="true"><time datetime="2025-05-01T04:00:00Z">04:00</time> <span>UTC+00:00</span></output>
      </div>
    </div>
    <div class="diagram-transcript">${transcript}</div>
  </section>`;
}

function row(name, deadline, readState, segmentState, traced = false) {
  return `<tr${traced ? ' data-traced-row' : ''}>
    <th scope="row">${name}<span class="diagram-label">${deadline}</span></th>
    <td><span class="row-state" data-lane="reads" data-state="${readState}">${readState}</span></td>
    <td><span class="row-state" data-lane="segment" data-state="${segmentState}">${segmentState}</span></td>
  </tr>`;
}

function ttlDiagram(transcript) {
  return `<section class="feature-visual ttl-visual" data-visual="expiry" aria-labelledby="expiry-path">
    <header class="diagram-heading">
      <h2 id="expiry-path">Expiry path</h2>
      <span class="diagram-label">Sessions collection</span>
    </header>
    <div class="diagram-options expiry-options" role="group" aria-label="Expiry stage" data-visual-controls hidden>
      <button type="button" data-phase="before" aria-pressed="false" aria-controls="expiry-rows">Before expiry</button>
      <button type="button" data-phase="filtering" aria-pressed="true" aria-controls="expiry-rows">Read filtering</button>
      <button type="button" data-phase="compaction" aria-pressed="false" aria-controls="expiry-rows">After compaction</button>
    </div>
    <table class="expiry-rows" id="expiry-rows" aria-label="Session deadlines, read visibility and segment state">
      <thead><tr><th scope="col">Row / deadline</th><th scope="col">Search &amp; Query</th><th scope="col">Segment</th></tr></thead>
      <tbody>
        ${row('Session A', '12:00 UTC', 'Filtered', 'Present', true)}
        ${row('Session B', '23:00 UTC', 'Visible', 'Present')}
        ${row('Session C', 'Null deadline', 'Visible', 'Present')}
      </tbody>
    </table>
    <p class="diagram-state" role="status">Reads skip Session A. Its data is still in the segment.</p>
    <div class="diagram-transcript">${transcript}</div>
  </section>`;
}

export function featureVisual(id, transcript) {
  return id === 'timestamptz' ? timestampDiagram(transcript) : ttlDiagram(transcript);
}

export function scenarioVisual(content) {
  return `<section class="feature-visual scenario-visual" aria-labelledby="example">
    <header class="diagram-heading"><h2 id="example">Example</h2></header>
    ${content}
  </section>`;
}
