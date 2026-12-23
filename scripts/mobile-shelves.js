// Each panel of the approved artwork has a live header above it.
// The image is positioned by CSS so its original static header is never visible.
const mobileLayout = window.matchMedia('(max-width: 760px)');
const shelfGroups = [
  ['clothing', 17, [
    ['Tops',0,0,50,49], ['Jackets',50,0,50,49],
    ['Hoodies',0,49,50,51], ['Jeans',50,49,50,51]
  ]],
  ['accessories', 523, [
    ['Caps',0,0,50,23], ['Sunglasses',0,23,50,26],
    ['Earrings',50,0,50,31], ['Necklaces',50,31,50,18],
    ['Rings',0,49,50,29], ['Bracelets',0,78,50,22], ['Bags',50,49,50,51]
  ]],
  ['footwear', 1030, [
    ['Sneakers',0,0,50,49], ['Boots',50,0,50,49],
    ['Loafers',0,49,50,51], ['Slides',50,49,50,51]
  ]]
];

function mobileShowroom() {
  return shelfGroups.map(([section, left, areas]) => `
    <section id="${section}" class="shelf" aria-label="${section}"
      style="--offset:${-left/490*100}%">
      ${areas.map(thumbnail).join('')}
    </section>`).join('');
}

// Keep every category accessible, including skirts outside the four display bays.
function openMobileMenu() {
  const links = shelfGroups.map(([section]) => {
    const names = categories.filter(name => products.some(item =>
      item.collection === section && item.category === name && matchesFilter(item)));
    return `<section><h3><a href="#${section}">${section}</a></h3>
      ${names.map(name => `<a href="#${name}">${name}</a>`).join('')}</section>`;
  }).join('');
  const theme = document.getElementById('theme');
  openPanel('SEVN SUPPLY', `<div class="mobileMenu">${links}
    <button id="menuTheme">${theme.title}</button></div>`);
  document.getElementById('menuTheme').onclick = event => {
    theme.click();
    event.currentTarget.textContent = theme.title;
  };
  panel.querySelectorAll('.mobileMenu a').forEach(link => {
    link.onclick = () => {
      panel.close();
      if (location.hash === link.hash) render();
    };
  });
}

// Rebuild only on a breakpoint change, never when a phone's address bar hides.
mobileLayout.addEventListener('change', () => {
  if (panel.querySelector('.mobileMenu')) panel.close();
  if (!categories.includes(location.hash.slice(1))) render();
});
