// Fetch data and render charts
let charts = {};
async function fetchData(){
  const res = await fetch('/api/data');
  return res.json();
}

function formatTS(ts){
  const d = new Date(ts);
  return d.getHours()+':00';
}

async function init(){
  const data = await fetchData();
  document.getElementById('total').innerText = data.total_attacks;

  // Top honeypots bar
  const topLabels = data.top_honeypots.map(x=>x.name);
  const topValues = data.top_honeypots.map(x=>x.count);
  const ctxBar = document.getElementById('barTop').getContext('2d');
  charts.barTop = new Chart(ctxBar, {
    type:'bar',
    data:{ labels: topLabels, datasets:[{ label:'Attacks', data: topValues, borderWidth:0 }]},
    options:{ responsive:true, plugins:{ legend:{ display:false } } }
  });

  // Timeseries line
  const times = data.timeseries.map(p=>formatTS(p.t));
  const attacks = data.timeseries.map(p=>p.attacks);
  const srcs = data.timeseries.map(p=>p.unique_src);
  const ctxLine = document.getElementById('lineTime').getContext('2d');
  charts.lineTime = new Chart(ctxLine, {
    type:'line',
    data:{
      labels: times,
      datasets:[
        { label:'Attacks', data: attacks, fill:false, tension:0.2 },
        { label:'Unique Source IPs', data: srcs, fill:false, tension:0.2 }
      ]
    },
    options:{ responsive:true }
  });

  // Map
  const map = L.map('map', { scrollWheelZoom:false }).setView([20,0], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'' }).addTo(map);
  data.map.forEach(pt=>{
    const r = Math.max(4, Math.sqrt(pt.count));
    const c = L.circle([pt.lat, pt.lon], { radius: r*10000, color:'rgba(255,80,80,0.7)', fill:true, fillOpacity:0.4 });
    c.addTo(map).bindPopup(`count: ${pt.count}`);
  });

  // Countries pie
  const countryLabels = data.countries.map(c=>c.country);
  const countryValues = data.countries.map(c=>c.count);
  const ctxPie = document.getElementById('pieCountry').getContext('2d');
  charts.pieCountry = new Chart(ctxPie, {
    type:'doughnut',
    data:{ labels: countryLabels, datasets:[{ data:countryValues }]},
    options:{ responsive:true }
  });

  // Ports bar
  const portLabels = data.ports.map(p=>String(p.port));
  const portValues = data.ports.map(p=>p.count);
  const ctxPorts = document.getElementById('barPorts').getContext('2d');
  charts.barPorts = new Chart(ctxPorts, {
    type:'bar',
    data:{ labels:portLabels, datasets:[{ label:'Connections', data:portValues }]},
    options:{ responsive:true, plugins:{ legend:{ display:false } } }
  });

  // Wordcloud (simple)
  const wc = document.getElementById('wordcloud');
  wc.innerHTML = '';
  data.password_wordcloud.forEach(w=>{
    const el = document.createElement('span');
    el.innerText = w.text;
    el.style.fontSize = Math.max(10, Math.min(48, Math.round(w.size/3))) + 'px';
    wc.appendChild(el);
  });

  // auto refresh every 60s
  setTimeout(refresh, 60000);
}

async function refresh(){
  const data = await fetchData();
  document.getElementById('total').innerText = data.total_attacks;

  charts.barTop.data.labels = data.top_honeypots.map(x=>x.name);
  charts.barTop.data.datasets[0].data = data.top_honeypots.map(x=>x.count);
  charts.barTop.update();

  charts.lineTime.data.labels = data.timeseries.map(p=>formatTS(p.t));
  charts.lineTime.data.datasets[0].data = data.timeseries.map(p=>p.attacks);
  charts.lineTime.data.datasets[1].data = data.timeseries.map(p=>p.unique_src);
  charts.lineTime.update();

  charts.pieCountry.data.labels = data.countries.map(c=>c.country);
  charts.pieCountry.data.datasets[0].data = data.countries.map(c=>c.count);
  charts.pieCountry.update();

  charts.barPorts.data.labels = data.ports.map(p=>String(p.port));
  charts.barPorts.data.datasets[0].data = data.ports.map(p=>p.count);
  charts.barPorts.update();

  // refresh wordcloud
  const wc = document.getElementById('wordcloud');
  wc.innerHTML = '';
  data.password_wordcloud.forEach(w=>{
    const el = document.createElement('span');
    el.innerText = w.text;
    el.style.fontSize = Math.max(10, Math.min(48, Math.round(w.size/3))) + 'px';
    wc.appendChild(el);
  });

  // schedule next
  setTimeout(refresh, 60000);
}

window.onload = init;
