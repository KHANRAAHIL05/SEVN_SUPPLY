// The rectangles below are percentages of the full original photographs.
// Each lists [category, left, top, width, height]. A box opens a collection.
const sharedRack = [
  ['Jackets',10,27,20,43], ['Tops',30,27,20,43],
  ['Hoodies',50,27,20,46], ['Jeans',70,27,20,59]
];
const filteredRacks = {
  Men: [['Jackets',2,29,15,41], ['Tops',17,29,11,41],
        ['Hoodies',28,29,11,41], ['Jeans',39,29,11,55]],
  Women: [['Jackets',51,29,14,41], ['Tops',65,29,11,41],
          ['Jeans',76,29,10,55], ['Skirts',86,29,13,24]]
};
const accessoryDisplay = [
  ['Caps',1,17,29,23], ['Sunglasses',4,41,24,17], ['Earrings',34,24,10,17],
  ['Necklaces',31,48,27,32], ['Rings',64,41,10,16],
  ['Bracelets',60,74,17,12], ['Bags',76,12,23,55]
];
const shoeDisplay = ['Sneakers','Boots','Loafers','Sneakers','Slides']
  .map((name,index) => [name,index*20,75,20,22]);
const categories = [...new Set(products.map(item => item.category))];
let audience = 'All';

function matchesFilter(item) {
  return audience === 'All' || item.audience === 'Unisex' || item.audience === audience;
}

function thumbnail([category,left,top,width,height]) {
  return `<a class="garment" aria-label="${category}" href="#${category}"
    style="left:${left}%;top:${top}%;width:${width}%;height:${height}%"></a>`;
}

function displaySection(section,title,image,rectangles) {
  const items = products.filter(item => item.collection === section && matchesFilter(item));
  const classes = audience === 'All' ? '' : 'single ' + audience.toLowerCase();
  const hero = section === 'footwear' ? '<a class="heroLink" href="#Sneakers" aria-label="Shop sneakers"></a>' : '';
  return `<section id="${section}" class="${classes}">
    <div class="strip"><b>${title}</b><span>${section==='clothing'?'SELECT A STYLE':items.length+' STYLES · UNISEX'}</span></div>
    <div class="scene"><div>
      <img src="images/showroom/${image}.png" alt="${section}">
      ${hero}${rectangles.map(thumbnail).join('')}
    </div></div>
  </section>`;
}

function categoryPage(name) {
  const collection = products.find(item => item.category === name).collection;
  const items = products.filter(item => item.category === name && matchesFilter(item));
  const cards = items.map(item => `
    <button onclick="openProduct(${item.id})">
      <span class="photo" style="${photoStyle(item)}"></span>
      <small>${item.audience.toUpperCase()}</small><b>${item.name}</b><br>${money(item.price)}
    </button>`).join('');
  return `<div class="catalog">
    <a href="#${collection}">← Back to showroom</a><h1>${name}</h1>
    <div class="grid">${cards}</div>
    ${items.length?'':'<button onclick="render(&quot;All&quot;)">No matches. Show all styles</button>'}
  </div>`;
}

// Hash links keep Back and Forward working when the store runs offline.
function render(filter = audience) {
  audience = filter;
  document.getElementById('skirts').hidden = audience === 'Men';
  const route = location.hash.slice(1);
  const inCategory = categories.includes(route);
  document.getElementById('links').style.display = inCategory ? 'none' : 'flex';
  document.getElementById('filters').innerHTML = ['All','Men','Women'].map(name =>
    `<button aria-pressed="${name===audience}" onclick="render(this.textContent)">${name}</button>`
  ).join('');
  const rack = audience === 'All' ? 'four-piece-rack' : 'filtered-racks';
  document.getElementById('stage').innerHTML = inCategory ? categoryPage(route) :
    mobileLayout.matches ? mobileShowroom() :
    displaySection('clothing','DROP 01',rack,filteredRacks[audience] || sharedRack) +
    displaySection('accessories','Accessories','accessory-gallery',accessoryDisplay) +
    displaySection('footwear','Footwear','footwear-studio',shoeDisplay);
  window.scrollTo(0,0);
  if (['clothing','accessories','footwear'].includes(route)) {
    document.getElementById(route).scrollIntoView();
  }
}

window.addEventListener('hashchange', () => {
  panel.close();
  render();
});
// The wordmark always restores the full rack, even on a scrolled homepage.
document.addEventListener('click', event => {
  if (!event.target.closest('[data-home]') || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  panel.close();
  if (location.hash) history.pushState(null, '', location.href.split('#')[0]);
  render('All');
});

// Keep the original light theme until the shopper chooses a different one.
const themeButton = document.getElementById('theme');
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  themeButton.title = label;
  themeButton.setAttribute('aria-label', label);
  const icon = dark
    ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
    : '<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>';
  themeButton.innerHTML = `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">${icon}</svg>`;
}
let savedTheme;
try { savedTheme = localStorage.getItem('sevn-theme'); } catch { /* Storage is optional. */ }
setTheme(savedTheme === 'dark');
themeButton.onclick = () => {
  setTheme(document.documentElement.dataset.theme !== 'dark');
  try { localStorage.setItem('sevn-theme', document.documentElement.dataset.theme); } catch {}
};

refreshBag();
render();
