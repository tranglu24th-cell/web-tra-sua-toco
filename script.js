/* script.js */

const INITIAL_PRODUCTS = [
  { id: 1, name: "Trà Sữa Matcha Đậu Đỏ", price: 45000, image: "https://picsum.photos/seed/tea1/400/400", rating: 5 },
  { id: 2, name: "Trà Sữa Trân Châu Hoàng Kim", price: 50000, image: "https://picsum.photos/seed/tea2/400/400", rating: 5 },
  { id: 3, name: "Trà Đào Cam Sả Đặc Biệt", price: 42000, image: "https://picsum.photos/seed/tea3/400/400", rating: 5 },
  { id: 4, name: "Sữa Tươi Trân Châu Đường Đen", price: 55000, image: "https://picsum.photos/seed/tea4/400/400", rating: 5 },
  { id: 5, name: "Trà Sữa Khoai Môn Tươi", price: 48000, image: "https://picsum.photos/seed/tea5/400/400", rating: 5 },
  { id: 6, name: "Hồng Trà Sữa Macchiato", price: 38000, image: "https://picsum.photos/seed/tea6/400/400", rating: 5 },
  { id: 7, name: "Trà Xoài Kem Cheese", price: 52000, image: "https://picsum.photos/seed/tea7/400/400", rating: 5 },
  { id: 8, name: "Oolong Sữa Nướng", price: 47000, image: "https://picsum.photos/seed/tea8/400/400", rating: 5 }
];

let products = [];
let editingId = null;
let isLoggedIn = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Initialize WOW.js
  if (typeof WOW !== 'undefined') {
    new WOW().init();
  }

  // Initialize LocalStorage
  if (!localStorage.getItem('productList')) {
    localStorage.setItem('productList', JSON.stringify(INITIAL_PRODUCTS));
  }

  loadProducts();
  showView('home');
  setupEventListeners();
});

function loadProducts() {
  const storedData = localStorage.getItem('productList');
  if (storedData) {
    products = JSON.parse(storedData);
  }
  renderHomeProducts();
  renderAdminProducts();
}

function setupEventListeners() {
  // Login Form
  document.getElementById('login-form').addEventListener('submit', handleLogin);

  // Product Form
  document.getElementById('product-form').addEventListener('submit', handleSaveProduct);

  // Navigation
  document.querySelectorAll('.nav-to-home').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showView('home');
    });
  });

  document.querySelectorAll('.nav-to-admin').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showView('admin');
    });
  });

  document.getElementById('btn-logout').addEventListener('click', handleLogout);
  document.getElementById('btn-cancel-edit').addEventListener('click', cancelEdit);
}

function showView(view) {
  const homeView = document.getElementById('home-view');
  const adminView = document.getElementById('admin-view');
  const loginView = document.getElementById('login-view');
  const dashboardView = document.getElementById('dashboard-view');

  if (view === 'home') {
    homeView.classList.remove('d-none');
    adminView.classList.add('d-none');
  } else if (view === 'admin') {
    homeView.classList.add('d-none');
    adminView.classList.remove('d-none');
    
    if (!isLoggedIn) {
      loginView.classList.remove('d-none');
      dashboardView.classList.add('d-none');
    } else {
      loginView.classList.add('d-none');
      dashboardView.classList.remove('d-none');
    }
  }
}

function handleLogin(e) {
  e.preventDefault();
  const username = e.target.username.value;
  const password = e.target.password.value;

  if (username === 'trangy' && password === '2006') {
    isLoggedIn = true;
    showView('admin');
    showMessage('Đăng nhập thành công!', 'success');
  } else {
    showMessage('Sai tên đăng nhập hoặc mật khẩu!', 'danger');
  }
}

function handleLogout() {
  isLoggedIn = false;
  showView('home');
  showMessage('Đã đăng xuất!', 'info');
}

function renderHomeProducts() {
  const container = document.getElementById('product-list');
  if (!container) return;

  container.innerHTML = products.map((product, index) => `
    <div class="col-lg-3 col-md-6 wow fadeInUp" data-wow-delay="${index * 0.1}s">
      <div class="card product-card h-100">
        <div class="product-img-wrapper">
          <img src="${product.image}" class="card-img-top" alt="${product.name}">
          <div class="product-overlay">
            <button class="btn-overlay">Chi tiết</button>
            <button class="btn-overlay">Thêm giỏ hàng</button>
          </div>
        </div>
        <div class="card-body text-center">
          <div class="text-warning mb-2">
            ${Array(product.rating).fill('<i class="fas fa-star"></i>').join('')}
          </div>
          <h5 class="card-title mb-3">${product.name}</h5>
          <h4 class="text-tea fw-bold">${product.price.toLocaleString('vi-VN')}đ</h4>
        </div>
      </div>
    </div>
  `).join('');
}

function renderAdminProducts() {
  const container = document.getElementById('admin-product-table');
  const countBadge = document.getElementById('admin-product-count');
  if (!container) return;

  countBadge.textContent = `${products.length} món`;

  if (products.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-5 text-muted">
          Chưa có sản phẩm nào trong danh sách.
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = products.map(product => `
    <tr>
      <td class="ps-4">
        <img src="${product.image}" class="table-product-img" alt="${product.name}">
      </td>
      <td class="fw-bold">${product.name}</td>
      <td class="text-tea fw-bold">${product.price.toLocaleString('vi-VN')}đ</td>
      <td>
        <span class="badge bg-light text-dark border">
          ${product.id < 10 ? 'Mặc định' : 'Thêm mới'}
        </span>
      </td>
      <td class="text-end pe-4">
        <button onclick="editProduct(${product.id})" class="btn btn-sm btn-outline-primary me-2 rounded-pill px-3">
          <i class="fas fa-edit"></i> Sửa
        </button>
        <button onclick="deleteProduct(${product.id})" class="btn btn-sm btn-outline-danger rounded-pill px-3">
          <i class="fas fa-trash"></i> Xóa
        </button>
      </td>
    </tr>
  `).join('');
}

function handleSaveProduct(e) {
  e.preventDefault();
  const name = e.target.name.value;
  const price = Number(e.target.price.value);
  const category = e.target.category.value;
  const image = e.target.image.value;

  if (editingId !== null) {
    products = products.map(p => 
      p.id === editingId ? { ...p, name, price, category, image } : p
    );
    editingId = null;
    document.getElementById('form-title').textContent = 'Thêm món mới';
    document.getElementById('btn-save-product').textContent = 'Lưu sản phẩm';
    document.getElementById('btn-cancel-edit').classList.add('d-none');
    showMessage('Cập nhật thành công!', 'success');
  } else {
    const newItem = {
      id: Date.now(),
      name,
      price,
      category,
      image,
      rating: 5
    };
    products.push(newItem);
    showMessage('Đã thêm sản phẩm mới!', 'success');
  }

  localStorage.setItem('productList', JSON.stringify(products));
  e.target.reset();
  loadProducts();
}

window.deleteProduct = function(id) {
  // No confirm due to sandbox, but we can use a custom message or just delete
  products = products.filter(p => p.id !== id);
  localStorage.setItem('productList', JSON.stringify(products));
  loadProducts();
  showMessage('Đã xóa sản phẩm!', 'danger');
  console.log('Danh sách sau khi xóa:', products);
};

window.editProduct = function(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  editingId = id;
  const form = document.getElementById('product-form');
  form.name.value = product.name;
  form.price.value = product.price;
  form.category.value = product.category || 'Trà sữa';
  form.image.value = product.image;

  document.getElementById('form-title').textContent = 'Cập nhật sản phẩm';
  document.getElementById('btn-save-product').textContent = 'Cập nhật ngay';
  document.getElementById('btn-cancel-edit').classList.remove('d-none');
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function cancelEdit() {
  editingId = null;
  document.getElementById('product-form').reset();
  document.getElementById('form-title').textContent = 'Thêm món mới';
  document.getElementById('btn-save-product').textContent = 'Lưu sản phẩm';
  document.getElementById('btn-cancel-edit').classList.add('d-none');
}

function showMessage(text, type) {
  const alertBox = document.createElement('div');
  alertBox.className = `alert alert-${type} custom-alert animate__animated animate__fadeInDown`;
  alertBox.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : (type === 'danger' ? 'trash-alt' : 'info-circle')} me-2"></i>
    ${text}
  `;
  document.body.appendChild(alertBox);

  setTimeout(() => {
    alertBox.classList.replace('animate__fadeInDown', 'animate__fadeOutUp');
    setTimeout(() => alertBox.remove(), 500);
  }, 3000);
}
