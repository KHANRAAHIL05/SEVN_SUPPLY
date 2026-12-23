// Shared dialog. Product pages use the full window. The bag uses a smaller drawer.
const panel = document.getElementById('panel');
const money = amount => 'CA$' + amount;
const storageKey = 'sevn-supply-bag-v1';

function openPanel(title, body, fullScreen = false) {
  const homeLink = '<a href="./" data-home aria-label="SEVN SUPPLY home">SEVN SUPPLY</a>';
  title = title.replace('SEVN SUPPLY', homeLink);
  panel.className = fullScreen ? 'full' : '';
  panel.onkeydown = null;
  panel.innerHTML = `<div class="row">
    <b>${title}</b><button class="round" aria-label="Close" onclick="panel.close()">×</button>
  </div>${body}`;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}

// Store IDs and sizes only. Prices always come from products.js.
let bag = [];
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  bag = saved.filter(line => products.some(item => item.id === line.id)
    && /^(XS|S|M|L|XL|One size|[0-9]{1,2})$/.test(line.size));
} catch {
  // Private browsing may disable storage. The bag still works in this tab.
}

function refreshBag() {
  const cart = document.getElementById("cart");
  if (bag.length) cart.dataset.items = bag.length;
  else delete cart.dataset.items;
  document.getElementById('cart').textContent = 'BAG (' + bag.length + ')';
  try {
    localStorage.setItem(storageKey, JSON.stringify(bag));
  } catch { /* Keep the in-memory bag when saving is unavailable. */ }
}

function removeItem(index) {
  bag.splice(index, 1);
  showBag();
}

function showBag(review = false) {
  refreshBag();
  if (!bag.length) {
    openPanel('Shopping bag','<h2>Your bag is empty</h2><button class="buy" onclick="panel.close()">Explore the collection</button>');
    return;
  }
  let subtotal = 0;
  const lines = bag.map((line,index) => {
    const item = products.find(product => product.id === line.id);
    subtotal += item.price;
    return `<div class="row item">
      <div><b>${item.name}</b><p>${line.size} · ${money(item.price)}</p></div>
      ${review ? '' : '<button onclick="removeItem('+index+')">Remove</button>'}
    </div>`;
  }).join('');
  const actions = review
    ? '<button class="buy" onclick="finishDemo()">Confirm demo order</button><button onclick="showBag()">Back to bag</button>'
    : '<button class="buy" onclick="showBag(true)">Demo checkout</button><button onclick="panel.close()">Continue exploring</button>';
  openPanel(review ? 'Order summary' : 'Shopping bag',
    lines + '<h2>Subtotal ' + money(subtotal) + '</h2><p>Demo only. No charges or shipping.</p>' + actions);
}

// Intentionally offline. No payment details or customer data are collected.
function finishDemo() {
  bag = [];
  refreshBag();
  openPanel('SEVN SUPPLY','<h2>Demo complete</h2><p>No payment or order was submitted.</p><button class="buy" onclick="panel.close()">Continue exploring</button>');
}
