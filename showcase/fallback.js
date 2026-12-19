// Aggregate data only. Filters and browser navigation do not change the fit.
(async () => {
  const el = id => document.getElementById('fb-' + id);
  const keys = ['prefix','age','device'];
  const format = value => value.toLocaleString('en-US');
  const metric = score => !score ? ['0','—','—'] : [format(score.issued),
    (100*score.covered/score.issued).toFixed(1)+'%', score.lossMs.toFixed(2)];
  function row(label,score) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = label;
    tr.append(th);
    metric(score).forEach((value,i) => {
      const td = document.createElement('td');
      td.dataset.name = ['Issued','Covered','Loss (ms)'][i];
      td.textContent = value;
      tr.append(td);
    });
    return tr;
  }
  const data = await fetch('fallback.json').then(r => {
    if (!r.ok) throw Error('No aggregate data');
    return r.json();
  });
  function render() {
    const url = new URL(location.href);
    for (const key of keys) {
      const field = el(key);
      field.value = url.searchParams.get(key);
      if (field.selectedIndex < 0) field.value = field.dataset.default;
    }
    const result = data.results.find(r => r.prefix === +el('prefix').value && r.age === +el('age').value);
    const {active,local,rescued,full,fallbackOnly} = result[el('device').value];
    const issued = active - rescued;
    el('counts').textContent = format(issued)+' of '+format(active)+' active movements had a local forecast. '+
      (rescued ? 'Fallback supplied the other '+format(rescued)+'.' : 'Neither fallback was needed.');
    el('track').style.width = 100*issued/active+'%';
    el('rows').replaceChildren(row('Local only',local),row('Local + reference',full.reference),
      row('Local + pace adjustment',full.adjusted));
    const delta = fallbackOnly.contrast;
    el('more').hidden = !delta;
    if(delta) {
      const [lo,hi] = delta.intervalMs;
      el('details').textContent = 'Among the '+format(rescued)+' added estimates ('+delta.people+' people), '+
        'reference loss was '+fallbackOnly.reference.lossMs.toFixed(2)+' ms and pace-adjusted loss was '+
        fallbackOnly.adjusted.lossMs.toFixed(2)+' ms. Reference minus adjusted: '+delta.gainMs.toFixed(2)+
        ' ms. '+(delta.people < 10 ? 'Fewer than ten people contributed. Treat this small group descriptively. ' :
        '95% participant interval '+lo.toFixed(2)+' to '+hi.toFixed(2)+'. ')+
        (delta.gainMs === 0 && lo === hi ? 'Both rules agree here.' : 'Positive differences favor adjustment.');
    }
  }
  for (const key of keys) el(key).addEventListener('change',() => {
    const url = new URL(location.href);
    for (const name of keys) url.searchParams.set(name,el(name).value);
    url.hash = 'fallback';
    history.pushState(null,'',url);
    render();
  });
  window.addEventListener('popstate',render);
  render();
  el('interactive').hidden = false;
  el('static').hidden = true;
})().catch(() => {
  document.getElementById('fb-static').hidden = false;
});
