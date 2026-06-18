// ============================================
// ============================================
// PRODUCTS SECTION - FULLY WORKING
// WITH SEARCH, FILTER & SORTING
// ============================================

document.addEventListener('DOMContentLoaded', function() {
  console.log('🛒 Products section initializing...');

  // ===== GET PRODUCT DATA FROM DOM =====
  function getProductData() {
    const items = document.querySelectorAll('#productsGrid .product-item');
    const products = [];
    
    items.forEach(item => {
      // Skip hidden items (they'll be filtered anyway)
      const card = item.querySelector('.product-card-advanced');
      if (!card) return;
      
      // Get product name
      const nameEl = card.querySelector('.product-name');
      const name = nameEl ? nameEl.textContent.trim() : '';
      
      // Get price - handle various formats
      const priceEl = card.querySelector('.price-tag');
      let price = 0;
      if (priceEl) {
        const priceText = priceEl.textContent.replace(/[$,]/g, '').trim();
        price = parseFloat(priceText) || 0;
      }
      
      // Get category
      const category = item.dataset.category || '';
      
      // Check for popularity badge
      const badgeEl = card.querySelector('.product-badge');
      let popularity = 0;
      let isNew = false;
      
      if (badgeEl) {
        const badgeText = badgeEl.textContent.toLowerCase();
        if (badgeText.includes('best seller') || badgeText.includes('popular')) {
          popularity = 5;
        } else if (badgeText.includes('premium')) {
          popularity = 4;
        } else if (badgeText.includes('eco') || badgeText.includes('eco-friendly')) {
          popularity = 3;
        } else if (badgeText.includes('commercial')) {
          popularity = 2;
        } else {
          popularity = 1;
        }
        
        if (badgeText.includes('new')) {
          isNew = true;
        }
      }
      
      // Get description
      const descEl = card.querySelector('.product-description');
      const description = descEl ? descEl.textContent.trim() : '';
      
      products.push({
        element: item,
        card: card,
        name: name,
        nameLower: name.toLowerCase(),
        price: price,
        category: category,
        description: description,
        popularity: popularity,
        isNew: isNew,
        badge: badgeEl ? badgeEl.textContent : '',
        // Store original position for reset
        originalIndex: products.length
      });
    });
    
    return products;
  }

  // ===== SORTING FUNCTION =====
  function sortProducts(sortType) {
    const grid = document.getElementById('productsGrid');
    if (!grid) {
      console.error('❌ Products grid not found!');
      return;
    }
    
    // Get all product items (including hidden ones)
    const items = grid.querySelectorAll('.product-item');
    if (items.length === 0) {
      console.warn('⚠️ No product items found');
      return;
    }
    
    // Get product data for all items
    const products = [];
    items.forEach(item => {
      const card = item.querySelector('.product-card-advanced');
      if (!card) return;
      
      const nameEl = card.querySelector('.product-name');
      const name = nameEl ? nameEl.textContent.trim() : '';
      
      const priceEl = card.querySelector('.price-tag');
      let price = 0;
      if (priceEl) {
        const priceText = priceEl.textContent.replace(/[$,]/g, '').trim();
        price = parseFloat(priceText) || 0;
      }
      
      const badgeEl = card.querySelector('.product-badge');
      let popularity = 0;
      let isNew = false;
      
      if (badgeEl) {
        const badgeText = badgeEl.textContent.toLowerCase();
        if (badgeText.includes('best seller') || badgeText.includes('popular')) popularity = 5;
        else if (badgeText.includes('premium')) popularity = 4;
        else if (badgeText.includes('eco')) popularity = 3;
        else if (badgeText.includes('commercial')) popularity = 2;
        else popularity = 1;
        
        if (badgeText.includes('new')) isNew = true;
      }
      
      products.push({
        element: item,
        card: card,
        name: name,
        nameLower: name.toLowerCase(),
        price: price,
        popularity: popularity,
        isNew: isNew
      });
    });
    
    // Skip sorting if no products
    if (products.length === 0) return;
    
    // Sort based on selected option
    let sortedProducts = [...products];
    
    switch(sortType) {
      case 'price-low':
        sortedProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        sortedProducts.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        sortedProducts.sort((a, b) => a.nameLower.localeCompare(b.nameLower));
        break;
      case 'name-desc':
        sortedProducts.sort((a, b) => b.nameLower.localeCompare(a.nameLower));
        break;
      case 'popularity':
        sortedProducts.sort((a, b) => b.popularity - a.popularity);
        break;
      case 'newest':
        sortedProducts.sort((a, b) => {
          if (a.isNew && !b.isNew) return -1;
          if (!a.isNew && b.isNew) return 1;
          return 0;
        });
        break;
      default:
        // Default: keep original order (by DOM position)
        sortedProducts = products;
        break;
    }
    
    // Reorder DOM elements
    sortedProducts.forEach((product, index) => {
      grid.appendChild(product.element);
      // Add animation with delay for visual effect
      setTimeout(() => {
        product.element.style.opacity = '0';
        product.element.style.transform = 'translateY(20px)';
        setTimeout(() => {
          product.element.style.opacity = '1';
          product.element.style.transform = 'translateY(0)';
          product.element.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        }, 50);
      }, index * 50);
    });
    
    // Re-apply filters after sorting
    applyFilters();
    
    console.log(`✅ Sorted by: ${sortType || 'default'}`);
  }

  // ===== FILTER FUNCTION =====
  function applyFilters() {
    const searchInput = document.getElementById('categorySearch');
    const activeFilter = document.querySelector('.filter-chip.active');
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const filterValue = activeFilter ? activeFilter.dataset.filter : 'all';
    
    const items = document.querySelectorAll('#productsGrid .product-item');
    const noResultsDiv = document.getElementById('noResults');
    let visibleCount = 0;
    
    items.forEach(item => {
      const category = item.dataset.category || '';
      const name = item.querySelector('.product-name')?.textContent.toLowerCase() || '';
      const description = item.querySelector('.product-description')?.textContent.toLowerCase() || '';
      
      // Check search match
      const matchesSearch = searchTerm === '' || 
                           name.includes(searchTerm) || 
                           description.includes(searchTerm) ||
                           category.includes(searchTerm);
      
      // Check filter match
      let matchesFilter = false;
      if (filterValue === 'all') {
        matchesFilter = true;
      } else if (filterValue === 'motorbike') {
        matchesFilter = category.includes('motorbike');
      } else if (filterValue === 'tuktuk') {
        matchesFilter = category.includes('tuktuk');
      } else if (filterValue === 'electric') {
        matchesFilter = category.includes('electric');
      } else {
        matchesFilter = category === filterValue;
      }
      
      if (matchesSearch && matchesFilter) {
        item.classList.remove('hide');
        visibleCount++;
      } else {
        item.classList.add('hide');
      }
    });
    
    // Show/hide no results message
    if (noResultsDiv) {
      if (visibleCount === 0) {
        noResultsDiv.classList.remove('d-none');
      } else {
        noResultsDiv.classList.add('d-none');
      }
    }
    
    // Update sort after filtering
    const sortSelect = document.getElementById('sortOptions');
    if (sortSelect && sortSelect.value !== 'default') {
      // Re-sort visible items
      sortProducts(sortSelect.value);
    }
  }

  // ===== UPDATE SORTING (wrapper) =====
  function updateSorting() {
    const sortSelect = document.getElementById('sortOptions');
    if (!sortSelect) return;
    
    const sortValue = sortSelect.value;
    console.log(`🔄 Sorting by: ${sortValue}`);
    sortProducts(sortValue);
  }

  // ===== PRODUCT DETAILS MODAL =====
  function showProductDetails(productName) {
    const modalHtml = `
      <div class="modal fade product-detail-modal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content product-detail-content">
            <div class="modal-header">
              <h5 class="modal-title"><i class="fas fa-motorcycle"></i> ${productName}</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row">
                <div class="col-md-6">
                  <img src="https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=500&h=350&fit=crop" class="img-fluid rounded" alt="${productName}">
                </div>
                <div class="col-md-6">
                  <h4>Product Highlights</h4>
                  <ul class="product-specs-list">
                    <li><i class="fas fa-check-circle"></i> 1 Year Warranty Included</li>
                    <li><i class="fas fa-check-circle"></i> Free First Service</li>
                    <li><i class="fas fa-check-circle"></i> Credit Available from 20% Deposit</li>
                    <li><i class="fas fa-check-circle"></i> Free Delivery within Dar es Salaam</li>
                    <li><i class="fas fa-check-circle"></i> Genuine Spare Parts</li>
                  </ul>
                  <div class="mt-3">
                    <strong>Price:</strong> <span class="text-primary-light fs-4">Contact for Best Price</span>
                  </div>
                  <button class="btn btn-primary-blue w-100 mt-3 inquire-from-modal" data-product="${productName}">
                    <i class="fas fa-headset"></i> Request Quote
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const existingModal = document.querySelector('.product-detail-modal');
    if (existingModal) existingModal.remove();

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modalElement = document.querySelector('.product-detail-modal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();

    const inquireModalBtn = modalElement.querySelector('.inquire-from-modal');
    if (inquireModalBtn) {
      inquireModalBtn.addEventListener('click', function() {
        const product = this.dataset.product;
        modal.hide();
        setTimeout(() => {
          showInquiryModal(product);
        }, 300);
      });
    }

    modalElement.addEventListener('hidden.bs.modal', function() {
      modalElement.remove();
    });
  }

  // ===== INQUIRY MODAL =====
  function showInquiryModal(productName) {
    const modalHtml = `
      <div class="modal fade inquiry-modal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content inquiry-modal-content">
            <div class="modal-header">
              <h5 class="modal-title"><i class="fas fa-envelope"></i> Inquire About ${productName}</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="selected-product-badge">
                <i class="fas fa-motorcycle"></i>
                <span>You are inquiring about: <strong>${productName}</strong></span>
              </div>
              <form id="inquiryForm">
                <div class="mb-3">
                  <label class="form-label">Full Name *</label>
                  <input type="text" class="form-control inquiry-input" id="inquiryName" placeholder="Enter your full name" required>
                </div>
                <div class="mb-3">
                  <label class="form-label">Email Address *</label>
                  <input type="email" class="form-control inquiry-input" id="inquiryEmail" placeholder="you@example.com" required>
                </div>
                <div class="mb-3">
                  <label class="form-label">Phone Number *</label>
                  <input type="tel" class="form-control inquiry-input" id="inquiryPhone" placeholder="+255 XXX XXX XXX" required>
                </div>
                <div class="mb-3">
                  <label class="form-label">Preferred Contact Method</label>
                  <select class="form-control inquiry-input" id="inquiryContactMethod">
                    <option value="Phone">Phone Call</option>
                    <option value="Email">Email</option>
                    <option value="WhatsApp">WhatsApp</option>
                  </select>
                </div>
                <div class="mb-3">
                  <label class="form-label">Message (Optional)</label>
                  <textarea class="form-control inquiry-input" rows="3" id="inquiryMessage" placeholder="Any specific questions about this product?"></textarea>
                </div>
                <input type="hidden" id="inquiryProduct" value="${productName}">
                <button type="submit" class="btn btn-primary-blue w-100 submit-inquiry">
                  <i class="fas fa-paper-plane"></i> Send Inquiry
                </button>
              </form>
              <div id="inquiryFeedback" class="mt-3"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const existingModal = document.querySelector('.inquiry-modal');
    if (existingModal) existingModal.remove();

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modalElement = document.querySelector('.inquiry-modal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();

    const inquiryForm = document.getElementById('inquiryForm');
    const inquiryFeedback = document.getElementById('inquiryFeedback');

    if (inquiryForm) {
      inquiryForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('inquiryName').value.trim();
        const email = document.getElementById('inquiryEmail').value.trim();
        const phone = document.getElementById('inquiryPhone').value.trim();
        const message = document.getElementById('inquiryMessage').value.trim();
        const product = document.getElementById('inquiryProduct').value;

        if (!name || !email || !phone) {
          inquiryFeedback.innerHTML = '<div class="alert alert-danger">Please fill in all required fields.</div>';
          return;
        }

        if (!email.includes('@') || !email.includes('.')) {
          inquiryFeedback.innerHTML = '<div class="alert alert-danger">Please enter a valid email address.</div>';
          return;
        }

        if (phone.length < 10) {
          inquiryFeedback.innerHTML = '<div class="alert alert-danger">Please enter a valid phone number.</div>';
          return;
        }

        // Save inquiry to localStorage
        const inquiries = JSON.parse(localStorage.getItem('ngwendaProductInquiries') || '[]');
        inquiries.unshift({
          id: Date.now(),
          productName: product,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          message: message || "No additional message",
          timestamp: new Date().toISOString(),
          status: "pending",
          read: false
        });
        localStorage.setItem('ngwendaProductInquiries', JSON.stringify(inquiries));
        
        // Update badge
        updateInquiryBadge();

        inquiryFeedback.innerHTML = `
          <div class="alert alert-success">
            <i class="fas fa-check-circle"></i> 
            Thank you ${name}! Your inquiry about ${product} has been received.<br>
            <small>A sales agent will contact you within 24 hours.</small>
          </div>
        `;
        
        inquiryForm.reset();
        
        setTimeout(() => {
          modal.hide();
          inquiryFeedback.innerHTML = '';
        }, 3000);
      });
    }

    modalElement.addEventListener('hidden.bs.modal', function() {
      modalElement.remove();
    });
  }

  // ===== UPDATE INQUIRY BADGE =====
  function updateInquiryBadge() {
    const inquiries = JSON.parse(localStorage.getItem('ngwendaProductInquiries') || '[]');
    const unreadCount = inquiries.filter(i => !i.read).length;
    const badge = document.getElementById('inquiryBadge');
    if (badge) {
      badge.textContent = unreadCount;
      badge.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
  }

  // ===== INITIALIZE PRODUCT BUTTONS =====
  function initializeProductButtons() {
    // Inquire buttons (overlay + card)
    document.querySelectorAll('.inquire-btn-advanced, .btn-inquire, .inquire-btn').forEach(btn => {
      const productName = btn.dataset.product;
      if (productName) {
        // Remove old listeners by cloning
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        newBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          e.preventDefault();
          showInquiryModal(productName);
        });
      }
    });

    // View details buttons
    document.querySelectorAll('.btn-view-details').forEach(btn => {
      const productName = btn.dataset.product;
      if (productName) {
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        newBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          e.preventDefault();
          showProductDetails(productName);
        });
      }
    });
  }

  // ===== SETUP EVENT LISTENERS =====
  function setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('categorySearch');
    if (searchInput) {
      searchInput.addEventListener('input', function() {
        console.log('🔍 Searching...');
        applyFilters();
      });
    }

    // Filter chips
    const filterBtns = document.querySelectorAll('.filter-chip');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', function() {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        console.log(`🏷️ Filter: ${this.dataset.filter}`);
        applyFilters();
      });
    });

    // Sort dropdown
    const sortSelect = document.getElementById('sortOptions');
    if (sortSelect) {
      sortSelect.addEventListener('change', function() {
        console.log(`📊 Sort changed to: ${this.value}`);
        updateSorting();
      });
    }
  }

  // ===== ADD ADMIN FAB BUTTON =====
  function addAdminButton() {
    if (!document.querySelector('.admin-fab')) {
      const adminButtonHtml = `
        <div class="admin-fab">
          <button class="admin-fab-button" onclick="viewAllInquiries()" title="View Customer Inquiries">
            <i class="fas fa-headset"></i>
            <span class="inquiry-badge" id="inquiryBadge">0</span>
          </button>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', adminButtonHtml);
      updateInquiryBadge();
    }
  }

  // ===== VIEW ALL INQUIRIES =====
  window.viewAllInquiries = function() {
    const inquiries = JSON.parse(localStorage.getItem('ngwendaProductInquiries') || '[]');
    
    if (inquiries.length === 0) {
      alert("📭 No inquiries yet. Customers will appear here when they inquire about products.");
      return;
    }
    
    showInquiriesModal(inquiries);
  };

  // ===== SHOW INQUIRIES MODAL =====
  function showInquiriesModal(inquiries) {
    const modalHtml = `
      <div class="modal fade admin-inquiries-modal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content admin-modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                <i class="fas fa-users"></i> Customer Inquiries (${inquiries.length})
              </h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body admin-modal-body">
              <div class="inquiries-list">
                ${inquiries.map(inq => `
                  <div class="inquiry-item ${inq.read ? '' : 'unread'}" data-id="${inq.id}">
                    <div class="inquiry-header">
                      <strong><i class="fas fa-motorcycle"></i> ${inq.productName}</strong>
                      <span class="inquiry-status ${inq.status}">${inq.status}</span>
                    </div>
                    <div class="inquiry-details">
                      <p><i class="fas fa-user"></i> <strong>${inq.customerName}</strong></p>
                      <p><i class="fas fa-phone"></i> ${inq.customerPhone}</p>
                      <p><i class="fas fa-envelope"></i> ${inq.customerEmail}</p>
                      <p><i class="fas fa-calendar"></i> ${new Date(inq.timestamp).toLocaleString()}</p>
                      ${inq.message ? `<p><i class="fas fa-quote-left"></i> ${inq.message}</p>` : ''}
                    </div>
                    <div class="inquiry-actions">
                      <button class="btn-mark-read" onclick="markAsRead(${inq.id})">
                        <i class="fas fa-check-circle"></i> Mark as Read
                      </button>
                      <button class="btn-contact-customer" onclick="contactCustomer('${inq.customerPhone}', '${inq.customerName}', '${inq.productName}')">
                        <i class="fas fa-phone-alt"></i> Contact
                      </button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn-export-inquiries" onclick="exportInquiriesToCSV()">
                <i class="fas fa-download"></i> Export to CSV
              </button>
              <button class="btn-clear-all" onclick="clearAllInquiries()">
                <i class="fas fa-trash"></i> Clear All
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const existingModal = document.querySelector('.admin-inquiries-modal');
    if (existingModal) existingModal.remove();
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modalElement = document.querySelector('.admin-inquiries-modal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
    
    modalElement.addEventListener('hidden.bs.modal', function() {
      modalElement.remove();
    });
  }

  // ===== MARK INQUIRY AS READ =====
  window.markAsRead = function(id) {
    const inquiries = JSON.parse(localStorage.getItem('ngwendaProductInquiries') || '[]');
    const index = inquiries.findIndex(i => i.id === id);
    if (index !== -1) {
      inquiries[index].read = true;
      inquiries[index].status = "read";
      localStorage.setItem('ngwendaProductInquiries', JSON.stringify(inquiries));
      updateInquiryBadge();
      const modal = document.querySelector('.admin-inquiries-modal .btn-close');
      if (modal) modal.click();
      setTimeout(() => viewAllInquiries(), 200);
    }
  };

  // ===== CONTACT CUSTOMER =====
  window.contactCustomer = function(phone, name, product) {
    if (confirm(`📞 Contact ${name} about ${product}?\n\nClick OK to open phone dialer.`)) {
      window.location.href = `tel:${phone}`;
    }
  };

  // ===== EXPORT INQUIRIES TO CSV =====
  window.exportInquiriesToCSV = function() {
    const inquiries = JSON.parse(localStorage.getItem('ngwendaProductInquiries') || '[]');
    
    if (inquiries.length === 0) {
      alert("No inquiries to export.");
      return;
    }
    
    const headers = ["ID", "Product", "Customer Name", "Email", "Phone", "Message", "Date", "Status"];
    const csvRows = [headers];
    
    inquiries.forEach(inq => {
      csvRows.push([
        inq.id,
        inq.productName,
        inq.customerName,
        inq.customerEmail,
        inq.customerPhone,
        `"${(inq.message || "").replace(/"/g, '""')}"`,
        new Date(inq.timestamp).toLocaleString(),
        inq.status
      ]);
    });
    
    const csvContent = csvRows.map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ngwenda_inquiries_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ===== CLEAR ALL INQUIRIES =====
  window.clearAllInquiries = function() {
    if (confirm("⚠️ WARNING: This will delete ALL customer inquiries. This action cannot be undone.\n\nAre you sure?")) {
      localStorage.removeItem('ngwendaProductInquiries');
      updateInquiryBadge();
      alert("All inquiries have been cleared.");
      const modal = document.querySelector('.admin-inquiries-modal .btn-close');
      if (modal) modal.click();
    }
  };

  // ============================================
  // ===== INITIALIZE EVERYTHING =====
  // ============================================
  
  console.log('🚀 Initializing products section...');
  
  // Setup event listeners
  setupEventListeners();
  
  // Initialize product buttons
  initializeProductButtons();
  
  // Add admin button
  addAdminButton();
  
  // Initial sort after a small delay
  setTimeout(() => {
    const sortSelect = document.getElementById('sortOptions');
    if (sortSelect && sortSelect.value !== 'default') {
      console.log(`📊 Initial sort: ${sortSelect.value}`);
      sortProducts(sortSelect.value);
    } else {
      console.log('📊 Using default sort order');
    }
    console.log('✅ Products section ready!');
  }, 300);
  
  // Fix for dynamic content - reinitialize after any DOM changes
  const observer = new MutationObserver(function(mutations) {
    // Check if product buttons were added
    mutations.forEach(function(mutation) {
      if (mutation.addedNodes.length > 0) {
        initializeProductButtons();
      }
    });
  });
  
  // Observe the products grid for changes
  const grid = document.getElementById('productsGrid');
  if (grid) {
    observer.observe(grid, { childList: true, subtree: true });
  }
});

// ============================================
// ===== ADD REQUIRED CSS DYNAMICALLY =====
// ============================================

(function addRequiredStyles() {
  const style = document.createElement('style');
  style.textContent = `
    /* Product item hide/show */
    .product-item.hide {
      display: none !important;
    }
    
    /* Sorting animations */
    .product-item.sorting {
      animation: sortFade 0.4s ease forwards;
    }
    
    @keyframes sortFade {
      from {
        opacity: 0;
        transform: scale(0.95) translateY(10px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }
    
    /* Product transition for smooth sorting */
    #productsGrid .product-item {
      transition: opacity 0.4s ease, transform 0.4s ease;
    }
    
    /* Modal styles */
    .product-detail-content,
    .inquiry-modal-content,
    .admin-modal-content {
      background: #0F172A !important;
      border: 1px solid rgba(37,99,235,0.3) !important;
      border-radius: 16px !important;
      color: #E2E8F0 !important;
    }
    
    .product-detail-content .modal-header,
    .inquiry-modal-content .modal-header,
    .admin-modal-content .modal-header {
      border-bottom: 1px solid rgba(255,255,255,0.1) !important;
    }
    
    .product-detail-content .modal-header i,
    .inquiry-modal-content .modal-header i,
    .admin-modal-content .modal-header i {
      color: #3B82F6 !important;
      margin-right: 10px;
    }
    
    .btn-primary-blue {
      background: linear-gradient(135deg, #2563EB 0%, #3B82F6 100%) !important;
      border: none !important;
      color: white !important;
      padding: 12px !important;
      border-radius: 50px !important;
      font-weight: 600 !important;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
    }
    
    .btn-primary-blue:hover {
      transform: translateY(-2px) !important;
      box-shadow: 0 8px 32px rgba(37,99,235,0.3) !important;
      color: white !important;
    }
    
    .product-specs-list {
      list-style: none !important;
      padding: 0 !important;
    }
    
    .product-specs-list li {
      padding: 8px 0 !important;
      color: #94A3B8 !important;
    }
    
    .product-specs-list li i {
      color: #3B82F6 !important;
      margin-right: 10px !important;
    }
    
    /* Admin FAB */
    .admin-fab {
      position: fixed !important;
      bottom: 100px !important;
      right: 30px !important;
      z-index: 9999 !important;
    }
    
    .admin-fab-button {
      width: 60px !important;
      height: 60px !important;
      border-radius: 50% !important;
      background: linear-gradient(135deg, #2563EB 0%, #3B82F6 100%) !important;
      border: none !important;
      color: white !important;
      font-size: 1.5rem !important;
      cursor: pointer !important;
      box-shadow: 0 8px 32px rgba(37,99,235,0.3) !important;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
      position: relative !important;
    }
    
    .admin-fab-button:hover {
      transform: scale(1.1) !important;
      box-shadow: 0 8px 25px rgba(37,99,235,0.5) !important;
    }
    
    .inquiry-badge {
      position: absolute !important;
      top: -5px !important;
      right: -5px !important;
      background: #EF4444 !important;
      color: white !important;
      font-size: 0.7rem !important;
      font-weight: bold !important;
      width: 22px !important;
      height: 22px !important;
      border-radius: 50% !important;
      display: none !important;
      align-items: center !important;
      justify-content: center !important;
      animation: badgePulse 1.5s infinite !important;
    }
    
    @keyframes badgePulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.2); }
    }
    
    .selected-product-badge {
      background: rgba(37,99,235,0.15) !important;
      border: 1px solid rgba(37,99,235,0.3) !important;
      border-radius: 12px !important;
      padding: 12px !important;
      margin-bottom: 20px !important;
      display: flex !important;
      align-items: center !important;
      gap: 10px !important;
      flex-wrap: wrap !important;
    }
    
    .selected-product-badge i {
      color: #3B82F6 !important;
      font-size: 1.2rem !important;
    }
    
    .selected-product-badge span {
      color: #E2E8F0 !important;
      font-size: 0.9rem !important;
    }
    
    .inquiry-input {
      background: rgba(255,255,255,0.08) !important;
      border: 1px solid rgba(255,255,255,0.15) !important;
      color: #E2E8F0 !important;
      border-radius: 10px !important;
      padding: 12px !important;
    }
    
    .inquiry-input:focus {
      background: rgba(255,255,255,0.12) !important;
      border-color: #3B82F6 !important;
      box-shadow: 0 0 0 3px rgba(37,99,235,0.2) !important;
      color: #E2E8F0 !important;
    }
    
    .inquiry-input::placeholder {
      color: #94A3B8 !important;
    }
    
    .submit-inquiry {
      background: linear-gradient(135deg, #2563EB 0%, #3B82F6 100%) !important;
      border: none !important;
      padding: 12px !important;
      font-weight: 600 !important;
      border-radius: 10px !important;
      color: white !important;
      transition: all 0.3s ease !important;
    }
    
    .submit-inquiry:hover {
      transform: translateY(-2px) !important;
      box-shadow: 0 8px 32px rgba(37,99,235,0.3) !important;
      color: white !important;
    }
    
    @media (max-width: 767px) {
      .admin-fab {
        bottom: 80px !important;
        right: 15px !important;
      }
      
      .admin-fab-button {
        width: 50px !important;
        height: 50px !important;
        font-size: 1.2rem !important;
      }
      
      .inquiry-badge {
        width: 18px !important;
        height: 18px !important;
        font-size: 0.6rem !important;
      }
    }
  `;
  document.head.appendChild(style);
})();



  // ===== STATISTICS COUNTER ANIMATION =====
  const statNumbers = document.querySelectorAll('.stat-number');
  let animated = false;

  function animateNumbers() {
    if (animated) return;
    
    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-count'));
      const duration = 2000; // 2 seconds
      const step = Math.ceil(target / (duration / 16)); // 60fps
      let current = 0;
      
      const updateNumber = () => {
        current += step;
        if (current >= target) {
          stat.innerText = target.toLocaleString();
          return;
        }
        stat.innerText = current.toLocaleString();
        requestAnimationFrame(updateNumber);
      };
      
      updateNumber();
    });
    
    animated = true;
  }

  // Intersection Observer for counter animation
  const parallaxSection = document.getElementById('why-choose-us');
  if (parallaxSection) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateNumbers();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    
    observer.observe(parallaxSection);
  }

  // ===== FAQ ACCORDION TOGGLE =====
function toggleFaq(element) {
  const faqItem = element.closest('.faq-item');
  const isActive = faqItem.classList.contains('active');
  
  // Close all other FAQ items (optional - for single open at a time)
  document.querySelectorAll('.faq-item').forEach(item => {
    if (item !== faqItem) {
      item.classList.remove('active');
    }
  });
  
  // Toggle current item
  faqItem.classList.toggle('active');
}

// ===== Add smooth carousel initialization =====
document.addEventListener('DOMContentLoaded', function() {
  // Initialize testimonial carousel with auto-slide
  const testimonialCarousel = document.querySelector('#testimonialCarousel');
  if (testimonialCarousel) {
    new bootstrap.Carousel(testimonialCarousel, {
      interval: 5000,
      wrap: true,
      touch: true
    });
  }
});

// ===== FOOTER FUNCTIONALITY =====

// Newsletter Form Submission
const newsletterForm = document.getElementById('newsletterForm');
const newsletterFeedback = document.getElementById('newsletterFeedback');

if (newsletterForm) {
  newsletterForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = this.querySelector('input[type="email"]').value.trim();
    
    if (!email) {
      newsletterFeedback.innerHTML = '<span style="color: #ffc107;">Please enter your email address</span>';
      return;
    }
    
    if (!email.includes('@') || !email.includes('.')) {
      newsletterFeedback.innerHTML = '<span style="color: #ffc107;">Please enter a valid email address</span>';
      return;
    }
    
    newsletterFeedback.innerHTML = '<span style="color: #00c853;">✓ Successfully subscribed! Thank you.</span>';
    this.reset();
    
    setTimeout(() => {
      newsletterFeedback.innerHTML = '';
    }, 5000);
  });
}

// Customer Service Animation Click Handler
const customerService = document.querySelector('.customer-service-animation');
if (customerService) {
  customerService.addEventListener('click', function() {
    // Scroll to contact section
    const contactSection = document.querySelector('#contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Show chat prompt (optional)
    alert('💬 Our customer support team is ready to assist you!\n\nYou can reach us via:\n📞 Phone: +255 123 456 789\n📧 Email: info@ngwenda.co.tz\n\nOr fill out the contact form and we\'ll respond within 24 hours.');
  });
}

// Back to Top Button
const backToTopBtn = document.getElementById('backToTop');

if (backToTopBtn) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopBtn.classList.add('show');
    } else {
      backToTopBtn.classList.remove('show');
    }
  });
  
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// Animate footer elements on scroll
const footerObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
      footerObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.footer-section, .footer-brand').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  footerObserver.observe(el);
});

// ===== STATISTICS COUNTER ANIMATION =====
function animateStats() {
  const statNumbers = document.querySelectorAll('.stat-number');
  
  statNumbers.forEach(stat => {
    const target = parseInt(stat.getAttribute('data-count'));
    let current = 0;
    const duration = 2000;
    const step = Math.ceil(target / (duration / 16));
    
    const updateCounter = () => {
      current += step;
      if (current >= target) {
        stat.innerText = target.toLocaleString();
        return;
      }
      stat.innerText = current.toLocaleString();
      requestAnimationFrame(updateCounter);
    };
    
    updateCounter();
  });
}

// Trigger counter when section is in view
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateStats();
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.3 });

const whyChooseSection = document.querySelector('#why-choose-us');
if (whyChooseSection) {
  statsObserver.observe(whyChooseSection);
}