/* Token Radar dashboard: renders window.RADAR (written by main.ts from board.json).
   No network: every row, filter and detail view runs from the sealed snapshot data. */
(function () {
  'use strict';
  var R = window.RADAR;
  if (!R) { document.getElementById('rows').innerHTML = '<tr><td colspan="8">No data loaded.</td></tr>'; return; }

  var $ = function (id) { return document.getElementById(id); };
  var rowsEl = $('rows'), detailEl = $('detail'), countEl = $('count');
  var qEl = $('q'), catEl = $('cat'), chainEl = $('chain'), scopeEl = $('scope'), sortEl = $('sort');
  var selected = null;

  function money(n) {
    if (n === null || n === undefined) return '—';
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
    return '$' + n;
  }
  function pct(v) {
    if (v === null || v === undefined) return '—';
    var s = (v > 0 ? '+' : '') + v.toFixed(1) + '%';
    return '<span class="' + (v > 0 ? 'up' : v < 0 ? 'down' : '') + '">' + s + '</span>';
  }
  function age(v) { return v === null || v === undefined ? '—' : v >= 365 ? (v / 365).toFixed(1) + 'y' : v + 'd'; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---- header stats ---- */
  var top = R.rows[0];
  $('stats').innerHTML =
    '<dt>Snapshot</dt><dd>' + esc(R.as_of) + '</dd>' +
    '<dt>Protocols scanned</dt><dd>758</dd>' +
    '<dt>Watchlist</dt><dd>' + R.watchlist_size + '</dd>' +
    '<dt>Board rows</dt><dd>' + R.board_size + '</dd>' +
    '<dt>Top implied value</dt><dd>' + money(top ? top.implied_value_usd : 0) + '</dd>' +
    '<dt>Live tokens set aside</dt><dd>' + R.live_size + '</dd>';
  $('asof').textContent = R.as_of;
  $('board-note').textContent = 'Ranked by implied value. Watchlist rows carry a WATCHLIST tag; ' +
    'early rows are pre-token protocols below the $50M floor the radar found on its own. ' +
    'Implied value is this entry\u2019s own claim, not a prediction.';

  /* ---- filter options ---- */
  var cats = {}, chains = {};
  R.rows.forEach(function (r) {
    if (r.category) cats[r.category] = 1;
    r.chains.forEach(function (c) { chains[c] = 1; });
  });
  Object.keys(cats).sort().forEach(function (c) {
    catEl.add(new Option(c, c));
  });
  Object.keys(chains).sort().forEach(function (c) {
    chainEl.add(new Option(c, c));
  });

  function filtered() {
    var q = qEl.value.trim().toLowerCase();
    var cat = catEl.value, chain = chainEl.value, scope = scopeEl.value;
    var list = R.rows.filter(function (r) {
      if (q && r.name.toLowerCase().indexOf(q) < 0 && r.slug.toLowerCase().indexOf(q) < 0) return false;
      if (cat && r.category !== cat) return false;
      if (chain && r.chains.indexOf(chain) < 0) return false;
      if (scope === 'watchlist' && !r.watchlist) return false;
      if (scope === 'early' && r.watchlist) return false;
      return true;
    });
    var sort = sortEl.value;
    list.sort(function (a, b) {
      if (sort === 'tvl') return b.tvl_usd - a.tvl_usd;
      if (sort === 'growth') return (b.change_7d || 0) - (a.change_7d || 0);
      if (sort === 'age') return (b.age_days || 0) - (a.age_days || 0);
      if (sort === 'name') return a.name < b.name ? -1 : 1;
      return a.rank - b.rank;
    });
    return list;
  }

  function renderBoard() {
    var list = filtered();
    countEl.textContent = list.length + ' of ' + R.rows.length + ' rows';
    rowsEl.innerHTML = list.map(function (r) {
      return '<tr data-slug="' + esc(r.slug) + '"' + (selected === r.slug ? ' class="selected"' : '') + '>' +
        '<td class="num rank">' + r.rank + '</td>' +
        '<td><span class="pname">' + esc(r.name) + '</span>' +
        (r.watchlist ? '<span class="tag">WATCHLIST</span>' : '') +
        '<small>' + esc(r.slug) + '</small></td>' +
        '<td>' + esc(r.category || '—') + '</td>' +
        '<td>' + esc(r.chains.slice(0, 2).join(', ') || '—') + '</td>' +
        '<td class="num">' + money(r.tvl_usd) + '</td>' +
        '<td class="num">' + pct(r.change_7d) + '</td>' +
        '<td class="num">' + age(r.age_days) + '</td>' +
        '<td class="num val">' + money(r.implied_value_usd) + '</td></tr>';
    }).join('') || '<tr><td colspan="8">No rows match these filters.</td></tr>';
  }

  function renderDetail() {
    var r = null;
    for (var i = 0; i < R.rows.length; i++) if (R.rows[i].slug === selected) { r = R.rows[i]; break; }
    if (!r) {
      detailEl.innerHTML = '<h2>Protocol detail</h2><p class="empty">Select a row in the board ' +
        'to see its model breakdown and its farm plan.</p>' +
        '<p class="formula">implied = TVL &times; 0.30 &times; growth &times; maturity &times; breadth</p>';
      return;
    }
    var steps = r.farm_steps.map(function (s, i) {
      return '<li><strong>Step ' + (i + 1) + '.</strong> ' + esc(s) + '</li>';
    }).join('');
    detailEl.innerHTML =
      '<h2>' + esc(r.name) + '</h2>' +
      '<p class="sub">Rank #' + r.rank + ' &middot; ' + esc(r.slug) +
      (r.watchlist ? ' &middot; watchlist' : ' &middot; early find') + '</p>' +
      '<dl class="kv">' +
      '<dt>Implied value</dt><dd class="big">' + money(r.implied_value_usd) + '</dd>' +
      '<dt>TVL</dt><dd>' + money(r.tvl_usd) + '</dd>' +
      '<dt>7-day change</dt><dd>' + (r.change_7d === null ? '—' : (r.change_7d > 0 ? '+' : '') + r.change_7d.toFixed(1) + '%') + '</dd>' +
      '<dt>Category</dt><dd>' + esc(r.category || '—') + '</dd>' +
      '<dt>Chains</dt><dd>' + esc(r.chains.join(', ') || '—') + '</dd>' +
      '<dt>First listed</dt><dd>' + esc(r.listed_at || 'unknown') + ' (' + age(r.age_days) + ')</dd>' +
      '<dt>Growth &times;</dt><dd>' + r.growth_multiplier.toFixed(2) + '</dd>' +
      '<dt>Maturity &times;</dt><dd>' + r.maturity_multiplier.toFixed(2) + '</dd>' +
      '<dt>Breadth &times;</dt><dd>' + r.breadth_multiplier.toFixed(2) + '</dd>' +
      '</dl>' +
      '<h3>How to farm it</h3><ol>' + steps + '</ol>' +
      '<p class="formula">Records no token in the snapshot &mdash; not proof it has none. ' +
      'Never pay to claim an airdrop.</p>';
  }

  function renderLive() {
    $('live-rows').innerHTML = R.live.map(function (p) {
      return '<tr><td><span class="pname">' + esc(p.name) + '</span><small>' + esc(p.slug) + '</small></td>' +
        '<td>' + esc(p.category || '—') + '</td>' +
        '<td class="num">' + money(p.tvl_usd) + '</td>' +
        '<td class="num val">' + money(p.mcap_usd) + '</td>' +
        '<td class="num">' + pct(p.change_7d) + '</td></tr>';
    }).join('');
  }

  function syncHash() {
    var h = location.hash || '';
    var m = h.match(/^#\/detail\/([A-Za-z0-9._-]+)/);
    if (m) { selected = m[1]; renderBoard(); renderDetail(); return; }
    var f = h.match(/^#\/filter\?(.*)/);
    if (f) {
      var params = new URLSearchParams(f[1]);
      if (params.get('cat')) catEl.value = params.get('cat');
      if (params.get('chain')) chainEl.value = params.get('chain');
      if (params.get('scope')) scopeEl.value = params.get('scope');
      if (params.get('q')) qEl.value = params.get('q');
      if (params.get('sort')) sortEl.value = params.get('sort');
      var first = filtered()[0];
      if (first) selected = first.slug;
    }
    renderBoard(); renderDetail();
  }

  rowsEl.addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-slug]');
    if (!tr) return;
    selected = tr.getAttribute('data-slug');
    renderBoard(); renderDetail();
    history.replaceState(null, '', '#/detail/' + selected);
  });
  [qEl, catEl, chainEl, scopeEl, sortEl].forEach(function (el) {
    el.addEventListener('input', function () { renderBoard(); });
    el.addEventListener('change', function () { renderBoard(); });
  });
  window.addEventListener('hashchange', syncHash);

  renderLive();
  syncHash();
  if (!selected) { selected = R.rows[0] ? R.rows[0].slug : null; renderBoard(); renderDetail(); }
})();
