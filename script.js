let allProducts = [];
let currentSlide = 0;

// 1. Charger les produits depuis Supabase
async function fetchProducts() {
    try {
        const { data, error } = await window.supabaseClient
            .from('products')
            .select('*')
            .order('id', { ascending: false });

        if (error) throw error;
        allProducts = data;
        renderProducts(allProducts);
    } catch (err) {
        console.error("Erreur de chargement:", err);
    }
}

// 2. Afficher les produits
function renderProducts(products) {
    const list = document.getElementById('product-list');
    if (!list) return;

    list.innerHTML = products.map(p => `
        <div class="product-card" onclick="openDetail('${p.id}')">
            <img src="${p.images?.[0] || 'https://via.placeholder.com/400'}" alt="${p.name}">
            <div class="card-info">
                <span class="badge">${p.category}</span>
                <h4>${p.name}</h4>
                <p class="price-tag">${p.category.includes('Reparation') ? 'Dès ' : ''}${p.price} DT</p>
            </div>
        </div>`).join('');
}

// 3. Filtrage (Recherche + Catégories)
function filterProducts() {
    const term = document.getElementById('searchInput').value.toLowerCase();
    const cat = document.getElementById('categoryFilter').value;
    const min = parseFloat(document.getElementById('minPrice').value) || 0;
    const max = parseFloat(document.getElementById('maxPrice').value) || Infinity;

    const filtered = allProducts.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(term) || (p.description && p.description.toLowerCase().includes(term));
        const matchesCategory = (cat === "all" || p.category === cat);
        const matchesPrice = (p.price >= min && p.price <= max);
        return matchesSearch && matchesCategory && matchesPrice;
    });
    renderProducts(filtered);
}

// 4. Slider Logic
window.changeSlide = function(dir) {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + dir + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
}

// 5. Modal Détails avec bouton WhatsApp
window.openDetail = function(id) {
    const p = allProducts.find(item => item.id == id);
    if (!p) return;
    const container = document.querySelector('.modal-content');
    container.innerHTML = `
        <span onclick="closeModal()" class="close-modal">&times;</span>
        <img src="${p.images[0]}" style="width:100%; border-radius:10px;">
        <h2>${p.name}</h2>
        <p>${p.description || 'Aucune description disponible.'}</p>
        <h3 style="color:#e67e22;">${p.price} DT</h3>
        <a href="https://wa.me/21620907168?text=Bonjour, je suis intéressé par : ${p.name}" target="_blank" style="text-decoration:none;">
            <button style="background:#25D366; color:white; width:100%; padding:12px; border:none; border-radius:8px; cursor:pointer; font-weight:bold;">
                Commander via WhatsApp
            </button>
        </a>
    `;
    document.getElementById('order-modal').style.display = 'flex';
};

window.closeModal = () => document.getElementById('order-modal').style.display = 'none';

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    setInterval(() => changeSlide(1), 5000); // Auto-slide toutes les 5 secondes


async function loadSlider() {
    const { data } = await window.supabaseClient.from('slider').select('*');
    if (data && data.length > 0) {
        const sliderDiv = document.querySelector('.slider');
        sliderDiv.innerHTML = data.map((s, index) => `
            <div class="slide ${index === 0 ? 'active' : ''}">
                <img src="${s.image_url}" alt="Promo">
                <div class="slide-text">${s.text}</div>
            </div>
        `).join('');
    }
}
// Appelle loadSlider() dans ton DOMContentLoaded

});