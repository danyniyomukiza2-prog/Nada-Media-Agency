const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

const progress = document.querySelector('.scroll-progress');
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
};
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('.service-card').forEach((card) => {
  card.addEventListener('click', (event) => {
    if (event.target.closest('a')) return;
    document.querySelectorAll('.service-card.is-active').forEach((other) => {
      if (other !== card) other.classList.remove('is-active');
    });
    card.classList.toggle('is-active');
  });
});

const form = document.querySelector('#brief');
const formStatus = document.querySelector('.form-status');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const brief = [
    'PROJECT BRIEF — NADA MEDIA',
    `Name: ${data.get('name')}`,
    `Email: ${data.get('email')}`,
    `Service: ${data.get('service')}`,
    `Idea: ${data.get('message') || 'Not specified yet.'}`
  ].join('\n');
  try {
    await navigator.clipboard.writeText(brief);
    formStatus.textContent = 'Your project brief is ready and copied. Share it with Nada Media through your preferred contact channel.';
  } catch {
    formStatus.textContent = 'Your project brief is ready. Copy the details below and share them with Nada Media through your preferred contact channel.';
    const preview = document.createElement('textarea');
    preview.className = 'brief-preview';
    preview.readOnly = true;
    preview.value = brief;
    form.append(preview);
    preview.focus();
    preview.select();
  }
});

const marketFilters = document.querySelectorAll('.market-filter');
const products = [...document.querySelectorAll('.product-card')];
let activeCategory = 'all';
let savedOnly = false;
let savedNames = new Set();
try { savedNames = new Set(JSON.parse(localStorage.getItem('nada-market-wishlist') || '[]')); } catch {}
const renderProducts = () => {
  products.forEach((product) => {
    const categoryMatch = activeCategory === 'all' || product.dataset.category === activeCategory;
    const wishlistMatch = !savedOnly || savedNames.has(product.dataset.product);
    product.hidden = !(categoryMatch && wishlistMatch);
  });
};
marketFilters.forEach((button) => button.addEventListener('click', () => {
  marketFilters.forEach((item) => item.classList.toggle('active', item === button));
  activeCategory = button.dataset.filter;
  savedOnly = false;
  document.querySelector('#wishlist-filter').classList.remove('active');
  document.querySelector('#wishlist-filter').setAttribute('aria-pressed', 'false');
  renderProducts();
}));
const wishlistFilter = document.querySelector('#wishlist-filter');
const paintWishlist = () => {
  try { localStorage.setItem('nada-market-wishlist', JSON.stringify([...savedNames])); } catch {}
  document.querySelector('#wishlist-count').textContent = savedNames.size;
  products.forEach((product) => {
    const name = product.dataset.product;
    const button = product.querySelector('.wishlist-toggle');
    if (!button) return;
    const isSaved = savedNames.has(name);
    button.classList.toggle('is-saved', isSaved);
    button.setAttribute('aria-pressed', String(isSaved));
    button.innerHTML = `${heartIcon}<span>${isSaved ? 'Saved' : 'Save to wishlist'}</span>`;
  });
};
wishlistFilter.addEventListener('click', () => {
  savedOnly = !savedOnly;
  wishlistFilter.classList.toggle('active', savedOnly);
  wishlistFilter.setAttribute('aria-pressed', String(savedOnly));
  renderProducts();
  if (savedOnly && savedNames.size === 0) {
    document.querySelector('#market-status').textContent = 'Your wishlist is empty. Save an item with the heart button to see it here.';
  }
});

const cartIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 1.9-1.4L22 8H6"/><circle cx="10" cy="21" r="1"/><circle cx="19" cy="21" r="1"/></svg>';
const arrowIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const whatsappIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.47 15.02L2.25 22l5.1-1.3A9.95 9.95 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.03.78.81-2.95-.2-.3A8.13 8.13 0 1 1 12.04 20.1Zm4.46-6.1c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.55.12-.16.24-.63.78-.77.94-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.93-1.19-.71-.63-1.19-1.4-1.33-1.64-.14-.24-.01-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.75-1.82-.2-.48-.4-.42-.55-.43h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.11 3.64.57.25 1.02.4 1.37.51.58.18 1.11.15 1.52.09.47-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.47-.28Z"/></svg>';
const heartIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 8.8c0 4.5-8.8 10.2-8.8 10.2S3.2 13.3 3.2 8.8A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.6Z"/></svg>';
const priceFormat = (amount) => `RWF ${Number(amount).toLocaleString('en-US')}`;
const productPrice = (name) => {
  const item = products.find((product) => product.dataset.product === name);
  return item?.dataset.price ? Number(item.dataset.price) : null;
};
const productDescription = (name) => {
  const price = productPrice(name);
  return price ? `${name} — ${priceFormat(price)}` : `${name} — price to confirm`;
};
const whatsappNumber = ''; // Add Nada Media's country-code phone number here when provided.
const generalOrderText = 'Hello Nada Media, I would like to order from the Creator Market.';
const whatsappBase = whatsappNumber ? `https://wa.me/${whatsappNumber}` : 'https://wa.me/';
document.querySelector('#whatsapp-float').href = `${whatsappBase}?text=${encodeURIComponent(generalOrderText)}`;
const orderOnWhatsApp = (name) => {
  const message = `Hello Nada Media, I would like to order: ${productDescription(name)}.`;
  const base = whatsappNumber ? `https://wa.me/${whatsappNumber}` : 'https://wa.me/';
  window.open(`${base}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  document.querySelector('#market-status').textContent = whatsappNumber
    ? `WhatsApp opened with your order for ${name}.`
    : `WhatsApp opened with your order message for ${name}. Choose Nada Media's chat to send it; the direct business number can be added when provided.`;
};
products.forEach((product) => {
  const name = product.dataset.product;
  const actions = product.querySelector('.product-actions');
  actions.replaceChildren();
  const makeButton = (className, label, icon, action) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.innerHTML = `${icon}<span>${label}</span>`;
    button.addEventListener('click', () => action(name));
    return button;
  };
  actions.append(
    makeButton('pay-now', 'Pay now', arrowIcon, (productName) => {
      addToCart(productName);
      document.querySelector('.cart-note').textContent = `Pay Now for ${productName} is ready. Online payment will activate when a payment provider is connected.`;
      setCartOpen(true);
    }),
    makeButton('add-cart', 'Add to cart', cartIcon, (productName) => {
      addToCart(productName);
      setCartOpen(true);
    }),
    makeButton('whatsapp-order', 'Order on WhatsApp', whatsappIcon, orderOnWhatsApp),
    makeButton('wishlist-toggle', 'Save to wishlist', heartIcon, (productName) => {
      if (savedNames.has(productName)) savedNames.delete(productName);
      else savedNames.add(productName);
      paintWishlist();
      renderProducts();
      document.querySelector('#market-status').textContent = savedNames.has(productName)
        ? `${productName} added to your wishlist.`
        : `${productName} removed from your wishlist.`;
    })
  );
});

let savedCart = [];
try { savedCart = JSON.parse(localStorage.getItem('nada-market-cart') || '[]'); } catch {}
const cart = new Map();
savedCart.forEach(([name, value]) => {
  const quantity = typeof value === 'number' ? value : value.quantity;
  const price = typeof value === 'number' ? productPrice(name) : value.price ?? productPrice(name);
  if (quantity > 0) cart.set(name, { quantity, price });
});
const cartDrawer = document.querySelector('#cart-drawer');
const cartBackdrop = document.querySelector('#market-backdrop');
const marketStatus = document.querySelector('#market-status');
function addToCart(name) {
  const current = cart.get(name) || { quantity: 0, price: productPrice(name) };
  current.quantity += 1;
  if (current.price == null) current.price = productPrice(name);
  cart.set(name, current);
  paintCart();
  marketStatus.textContent = `${name} added to your cart. ${current.price == null ? 'Price will be confirmed by Nada Media.' : `Price: ${priceFormat(current.price)}.`}`;
}
function paintCart() {
  const items = [...cart.entries()];
  const count = items.reduce((sum, [, value]) => sum + value.quantity, 0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#drawer-count').textContent = count;
  try { localStorage.setItem('nada-market-cart', JSON.stringify(items)); } catch {}
  const container = document.querySelector('#cart-items');
  container.replaceChildren();
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'cart-empty';
    empty.textContent = 'Your cart is empty. Add a creator tool to start your list.';
    container.append(empty);
  } else {
    items.forEach(([name, value]) => {
      const row = document.createElement('div');
      row.className = 'cart-row';
      const label = document.createElement('span');
      const itemTotal = value.price == null ? 'Price to confirm' : `${priceFormat(value.price)} × ${value.quantity}`;
      label.textContent = `${name} · Qty ${value.quantity} · ${itemTotal}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => { cart.delete(name); paintCart(); });
      row.append(label, remove);
      container.append(row);
    });
  }
  const hasUnknownPrice = items.some(([, value]) => value.price == null);
  const total = items.reduce((sum, [, value]) => sum + (value.price || 0) * value.quantity, 0);
  document.querySelector('#cart-total').textContent = !items.length || hasUnknownPrice ? 'RWF —' : priceFormat(total);
}
function setCartOpen(open) {
  cartDrawer.hidden = !open;
  cartBackdrop.hidden = !open;
  document.querySelector('#cart-open').setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}
paintWishlist();
paintCart();
renderProducts();
document.querySelector('#cart-open').addEventListener('click', () => setCartOpen(true));
document.querySelector('#cart-close').addEventListener('click', () => setCartOpen(false));
cartBackdrop.addEventListener('click', () => setCartOpen(false));
document.querySelector('#cart-checkout').addEventListener('click', () => {
  const items = [...cart.entries()];
  const hasUnknownPrice = items.some(([, value]) => value.price == null);
  const total = items.reduce((sum, [, value]) => sum + (value.price || 0) * value.quantity, 0);
  marketStatus.textContent = hasUnknownPrice
    ? 'Some cart items still need prices. Use Order on WhatsApp to request their price and availability.'
    : `Your cart total is ${priceFormat(total)}. To take payment online, Nada Media's payment provider still needs to be connected.`;
  setCartOpen(false);
  marketStatus.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !cartDrawer.hidden) setCartOpen(false);
});
