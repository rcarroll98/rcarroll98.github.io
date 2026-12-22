const dialog=document.querySelector('dialog');
document.querySelectorAll('a[data-lightbox]').forEach(a=>a.addEventListener('click',e=>{
 if(!dialog||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();dialog.querySelector('img').src=a.href;dialog.querySelector('img').alt=a.querySelector('img').alt;
 dialog.querySelector('p').textContent=a.closest('figure').querySelector('figcaption')?.textContent||'';dialog.showModal();
}));
dialog?.querySelector('button').addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.querySelectorAll('[data-gif]').forEach(button=>{
 button.addEventListener('click',()=>{const playing=button.getAttribute('aria-pressed')==='true';
 const img=button.previousElementSibling;img.src=playing?button.dataset.poster:button.dataset.gif;
 button.setAttribute('aria-pressed',String(!playing));button.textContent=playing?'Play GIF':'Stop GIF';});
});
const chart=document.querySelector('#window-chart');
if(chart){
 fetch('../retrohub/benchmarks/results.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(data=>{
 const draw=metric=>{const time=metric==='median_ns';const max=Math.max(...data.results.map(r=>r[metric]));
 chart.querySelector('.chart-bars').replaceChildren();
 for(const n of [100,1000,10000]){const group=document.createElement('div');group.className='bar-group';
 const label=document.createElement('div');label.className='bar-label';label.textContent=n.toLocaleString()+' catalog entries';group.append(label);
 for(const row of data.results.filter(r=>r.catalog===n)){const div=document.createElement('div');div.className='bar-row';
 const name=document.createElement('span');name.textContent=row.method==='bounded'?'Window':'All indices';
 const track=document.createElement('div');track.className='track';track.setAttribute('aria-hidden','true');
 const fill=document.createElement('div');fill.className='fill'+(row.method==='bounded'?'':' alt');fill.style.width=(row[metric]/max*100)+'%';track.append(fill);
 const value=document.createElement('span');value.textContent=(time?row[metric].toFixed(1):Math.round(row[metric]).toLocaleString())+(time?' ns':' B');div.append(name,track,value);group.append(div)}
 chart.querySelector('.chart-bars').append(group)}
 chart.querySelector('[data-units]').textContent=time?'Median nanoseconds per operation · lower is better':'Managed bytes allocated per operation · lower is better';
 chart.querySelectorAll('[data-metric]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.metric===metric)))};
 chart.querySelectorAll('[data-metric]').forEach(b=>b.addEventListener('click',()=>draw(b.dataset.metric)));draw('allocated_bytes_per_operation');
 }).catch(()=>{chart.querySelector('.chart-bars').textContent='Chart unavailable. All measurements remain in the table below.'});
}
