// Each sheet contains 16 equally sized cells. Offset the background to show one.
function photoStyle(item, view = 'catalog') {
  const column = item.cell % 4;
  const row = Math.floor(item.cell / 4);
  return `background-image:url(images/${item.sheet}/${view}.png);
    background-position:${column*100/3}% ${row*100/3}%`;
}

function sizesFor(item) {
  if (item.collection === 'clothing') return ['XS','S','M','L','XL'];
  if (item.collection === 'footwear') return [5,6,7,8,9,10,11,12];
  if (item.category === 'Rings') return [6,7,8,9,10];
  return ['One size'];
}

function openProduct(id) {
  const item = products.find(product => product.id === id);
  const sizes = sizesFor(item);
  const label = item.collection === 'footwear' ? 'US size · Men’s scale' :
    item.category === 'Rings' ? 'US ring size' : 'Size';
  openPanel('SEVN SUPPLY &nbsp; / &nbsp; ' + item.category, `
    <div class="viewer">
      <div class="visual" id="turn">
        <small>360° &nbsp; / &nbsp; DRAG TO TURN</small>
        <div role="img" aria-label="${item.name}" id="shot" class="spin"></div>
        <div class="controls">
          <button aria-label="Previous angle" id="prev">←</button>
          <output id="angle">0°</output>
          <button aria-label="Next angle" id="next">→</button>
          <button id="resetView">Reset</button>
          <button id="enlarge">Zoom +</button>
        </div>
      </div>
      <section class="info">
        <small>DROP 01 &nbsp; / &nbsp; ${item.audience.toUpperCase()}</small>
        <h2>${item.name}</h2>${money(item.price)}<p>${item.description}</p>
        <h4>${label}</h4>
        ${sizes.map(size => '<button class="size">'+size+'</button>').join('')}
        <button class="buy" id="add">Add to bag</button>
        <p id="msg" role="status"></p>
        <small>Illustrative angles · Details may vary between views.</small>
      </section>
    </div>`, true);
  setupRotation(item);
  let selectedSize;
  const message = document.getElementById('msg');
  const buttons = panel.querySelectorAll('.size');
  buttons.forEach(button => {
    button.onclick = () => {
      buttons.forEach(option => option.classList.remove('chosen'));
      button.classList.add('chosen');
      selectedSize = button.textContent;
      message.textContent = '';
    };
  });
  if (buttons.length === 1) buttons[0].click();
  document.getElementById('add').onclick = () => {
    if (!selectedSize) {
      message.textContent = 'Choose a size first.';
      return;
    }
    bag.push({id, size:selectedSize});
    showBag();
  };
}

function setupRotation(item) {
  // Eight stops around a turn. Shoes start in profile. Opposite angles reuse
  // mirrored images, so these are illustrative views, not a measured 3D mesh.
  const shoes = item.collection === 'footwear';
  const views = shoes
    ? ['catalog','front-angle','toe','front-angle','catalog','rear-angle','back','rear-angle']
    : ['catalog','front-angle','side','rear-angle','back','rear-angle','side','front-angle'];
  const mirrored = shoes ? [3,4,5] : [5,6,7];
  const picture = document.getElementById('shot');
  const surface = document.getElementById('turn');
  const zoomButton = document.getElementById('enlarge');
  let frame = 0;
  let zoomed = false;
  let dragStart = null;
  let firstFrame = 0;

  for (const view of new Set(views)) {
    const preload = new Image();
    preload.src = `images/${item.sheet}/${view}.png`;
  }
  function showFrame(index) {
    frame = ((index % 8) + 8) % 8;
    picture.style.cssText = photoStyle(item, views[frame]);
    picture.style.transform = mirrored.includes(frame) ? 'scaleX(-1)' : 'none';
    picture.style.scale = zoomed ? '1.48' : '1';
    document.getElementById('angle').value = (frame * 45) + '°';
    zoomButton.textContent = zoomed ? 'Zoom −' : 'Zoom +';
  }
  showFrame(0);
  document.getElementById('prev').onclick = () => showFrame(frame - 1);
  document.getElementById('next').onclick = () => showFrame(frame + 1);
  document.getElementById('resetView').onclick = () => {
    zoomed = false;
    showFrame(0);
  };
  zoomButton.onclick = () => {
    zoomed = !zoomed;
    showFrame(frame);
  };
  panel.onkeydown = event => {
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      showFrame(frame + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  };

  // Pointer events cover a mouse, touchscreen and stylus with the same logic.
  surface.onpointerdown = event => {
    if (event.target.closest('.controls')) return;
    dragStart = event.clientX;
    firstFrame = frame;
    surface.setPointerCapture(event.pointerId);
  };
  surface.onpointermove = event => {
    if (dragStart === null) return;
    const step = Math.min(65,surface.clientWidth/8);
    const offset = Math.round((event.clientX-dragStart)/step);
    showFrame(firstFrame + offset);
  };
  surface.onlostpointercapture = surface.onpointercancel = surface.onpointerup = () => {
    dragStart = null;
  };
}
