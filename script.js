const container = document.getElementById('products-container');
const loader = document.getElementById('loader');
const cartBtn = document.getElementById('cart-btn');
const cartCount = document.getElementById('cart-count');
const cartModal = document.getElementById('cart-modal');
const cartContent = document.getElementById('cart-content');
const modalOverlay = document.getElementById('modal-overlay');
const closeModalBtn = document.getElementById('close-modal');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total');
const toastContainer = document.getElementById('toast-container');

let products = [];
let cart = [];

// 1. جلب البيانات من Fake API
async function fetchProducts() {
    try {
        const response = await fetch('https://fakestoreapi.com/products/category/electronics');
        if (!response.ok) throw new Error('Network node error');
        products = await response.json();
        
        loader.classList.add('hidden');
        container.classList.remove('hidden');
        
        displayProducts();
    } catch (error) {
        loader.innerHTML = '<p class="text-red-400 text-sm tracking-widest uppercase">Fatal Protocol Error: Sync Failed</p>';
    }
}

// 2. عرض المنتجات 
function displayProducts() {
    container.innerHTML = products.map((product, index) => `
        <article class="pro-product-card p-6 flex flex-col animate-fade-in-slide" style="animation-delay: ${index * 100}ms">
            <div class="h-60 w-full bg-white rounded-2xl p-6 mb-6 flex items-center justify-center overflow-hidden shadow-inner">
                <img src="${product.image}" alt="Concept Hardware" class="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110">
            </div>
            
            <div class="flex-1 flex flex-col justify-between">
                <div>
                    <h3 class="font-semibold text-lg text-white mb-2 line-clamp-2 leading-snug" title="${product.title}">${product.title}</h3>
                    <p class="text-xs text-brand-subtle uppercase tracking-widest mb-4">Node ID: ${product.id}</p>
                </div>
                
                <div class="flex justify-between items-center mt-4 pt-5 border-t border-white/5">
                    <span class="text-2xl font-bold text-brand-accent">$${product.price.toFixed(2)}</span>
                    <button onclick="addToCart(${product.id})" class="add-btn text-white text-xs font-bold uppercase tracking-widest px-5 py-3 rounded-lg shadow-inner-light">
                        Initialize
                    </button>
                </div>
            </div>
        </article>
    `).join('');
}

// 3. إضافة للسلة وإظهار Toast
window.addToCart = (productId) => {
    const selectedProduct = products.find(product => product.id === productId);
    cart.push(selectedProduct);
    updateCartUI();
    const shortTitle = selectedProduct.title.length > 20 ? selectedProduct.title.substring(0, 20) + '...' : selectedProduct.title;
    showToast(`Initializing node: ${shortTitle}`);
};

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-animate flex items-center gap-3 bg-brand-card border border-brand-accent/30 text-brand-accent px-5 py-4 rounded-xl shadow-premium shadow-inner-light pointer-events-auto min-w-[250px]';
    
    toast.innerHTML = `
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
        <span class="text-sm font-medium text-white">${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'all 0.4s ease';
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// 4. دالات الـ Modal
function openModal() {
    cartModal.classList.remove('hidden');
    requestAnimationFrame(() => {
        modalOverlay.classList.remove('opacity-0');
        cartContent.classList.remove('translate-x-full');
    });
    renderCartItems();
}

function closeModal() {
    modalOverlay.classList.add('opacity-0');
    cartContent.classList.add('translate-x-full');
    setTimeout(() => {
        cartModal.classList.add('hidden');
    }, 500);
}

cartBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', closeModal);

// 5. عرض السلة وحساب الإجمالي
function renderCartItems() {
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-brand-subtle text-sm text-center py-10 tracking-wide">// Cart uninitialized.</p>';
        cartTotalElement.innerText = '$0.00';
        return;
    }

    cartItemsContainer.innerHTML = cart.map((item, index) => `
        <div class="flex gap-4 items-center bg-white/5 border border-white/5 p-4 rounded-xl shadow-inner-light">
            <div class="w-16 h-16 bg-white flex items-center justify-center p-2 shrink-0 rounded-lg shadow">
                 <img src="${item.image}" class="max-h-full max-w-full object-contain mix-blend-multiply">
            </div>
            <div class="flex-1 overflow-hidden">
                <p class="text-sm font-semibold text-white truncate mb-1" title="${item.title}">${item.title}</p>
                <p class="text-brand-accent font-bold">$${item.price.toFixed(2)}</p>
            </div>
            <button onclick="removeFromCart(${index})" class="text-xs font-bold uppercase tracking-widest text-brand-subtle hover:text-red-400 px-3 py-1 transition">
                Deact
            </button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    cartTotalElement.innerText = `$${total.toFixed(2)}`;
}

window.removeFromCart = (index) => {
    cart.splice(index, 1);
    updateCartUI();
    renderCartItems();
};

function updateCartUI() {
    cartCount.innerText = cart.length;
}

// بدء التشغيل
fetchProducts();