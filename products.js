console.log("B2B Wala Products JS Loaded");

const API = "http://localhost:5000";

const tableBody = document.getElementById("productTable");
const modal = document.getElementById("productModal");
const addBtn = document.getElementById("addProductBtn");
const closeBtn = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");
const productForm = document.getElementById("productForm");
const saveBtn = document.getElementById("saveBtn");
const btnText = saveBtn.querySelector(".btn-text");
const btnLoading = saveBtn.querySelector(".btn-loading");
const imageInput = document.getElementById("image");
const imagePreview = document.getElementById("imagePreview");
const previewImg = document.getElementById("previewImg");
const toastContainer = document.getElementById("toastContainer");

// Toast notifications
function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    const icons = {
        success: "fa-check-circle",
        error: "fa-times-circle",
        info: "fa-info-circle"
    };
    
    toast.innerHTML = `<i class="fa ${icons[type]}"></i> ${message}`;
    toastContainer.appendChild(toast);
    
    requestAnimationFrame(() => toast.classList.add("show"));
    
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Image preview
imageInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            imagePreview.classList.add("active");
        };
        reader.readAsDataURL(file);
    } else {
        imagePreview.classList.remove("active");
        previewImg.src = "";
    }
});

// =================================
// LOAD PRODUCTS
// =================================
async function loadProducts() {
    try {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="loading-state">
                        <span class="spinner"></span>
                        Loading products...
                    </div>
                </td>
            </tr>
        `;

        const response = await fetch(`${API}/api/products`);

        let data;
        const responseText = await response.text();
        try {
            data = JSON.parse(responseText);
        } catch (e) {
            console.error("Non-JSON server response:", responseText);
            throw new Error("Server returned invalid response. Check backend logs.");
        }

        console.log("PRODUCT API RESPONSE:", data);

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to fetch products");
        }

        const products = data.products || [];
        console.log("PRODUCTS FOUND:", products.length);
        displayProducts(products);

    } catch (error) {
        console.error("LOAD PRODUCTS ERROR:", error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="empty-state">
                        <i class="fa fa-exclamation-triangle empty-state-icon"></i>
                        <h3>Failed to load products</h3>
                        <p>${error.message}</p>
                    </div>
                </td>
            </tr>
        `;
        showToast(error.message, "error");
    }
}

// =================================
// DISPLAY PRODUCTS
// =================================
function displayProducts(products) {
    tableBody.innerHTML = "";

    if (products.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="empty-state">
                        <i class="fa fa-box-open empty-state-icon"></i>
                        <h3>No products found</h3>
                        <p>Get started by adding your first product</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    products.forEach(product => {
        const row = document.createElement("tr");

        // Image cell
        const imageCell = document.createElement("td");
        if (product.image) {
            const img = document.createElement("img");
            img.src = `${API}/uploads/${product.image}`;
            img.alt = product.productName;
            img.className = "product-image";
            img.loading = "lazy";
            imageCell.appendChild(img);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "product-image-placeholder";
            placeholder.innerHTML = '<i class="fa fa-image"></i>';
            imageCell.appendChild(placeholder);
        }
        row.appendChild(imageCell);

        // Product name + category
        const productCell = document.createElement("td");
        productCell.className = "product-cell";
        productCell.innerHTML = `
            <div class="product-info">
                <span class="product-name">${escapeHtml(product.productName)}</span>
                <span class="product-category">${escapeHtml(product.category)}</span>
            </div>
        `;
        row.appendChild(productCell);

        // Brand
        const brandCell = document.createElement("td");
        if (product.brand) {
            brandCell.innerHTML = `<span class="badge badge-brand">${escapeHtml(product.brand)}</span>`;
        } else {
            brandCell.innerHTML = '<span style="color: #9ca3af;">—</span>';
        }
        row.appendChild(brandCell);

        // Price
        const priceCell = document.createElement("td");
        priceCell.className = "price-cell";
        priceCell.textContent = `₹${Number(product.price).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
        row.appendChild(priceCell);

        // Stock
        const stockCell = document.createElement("td");
        const stock = Number(product.stock);
        let stockClass = "badge-stock";
        if (stock === 0) stockClass += " zero";
        else if (stock < 10) stockClass += " low";
        stockCell.innerHTML = `<span class="badge ${stockClass}">${stock} ${product.unit || "Piece"}</span>`;
        row.appendChild(stockCell);

        tableBody.appendChild(row);
    });
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// =================================
// MODAL CONTROLS
// =================================
function openModal() {
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    productForm.reset();
    imagePreview.classList.remove("active");
    previewImg.src = "";
    document.getElementById("productName").focus();
}

function closeModal() {
    modal.classList.remove("active");
    document.body.style.overflow = "";
}

addBtn.addEventListener("click", openModal);
closeBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
        closeModal();
    }
});

// =================================
// ADD PRODUCT
// =================================
productForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
        const wholesalerId = localStorage.getItem("wholesalerId");
        if (!wholesalerId || wholesalerId === "null") {
            showToast("Please login as wholesaler first.", "error");
            return;
        }

        const productData = new FormData();
        productData.append("wholesalerId", wholesalerId);
        productData.append("productName", document.getElementById("productName").value.trim());
        productData.append("category", document.getElementById("category").value.trim());
        productData.append("brand", document.getElementById("brand").value.trim() || "");
        productData.append("price", document.getElementById("price").value);
        productData.append("stock", document.getElementById("stock").value);
        productData.append("unit", "Piece");

        const imageFile = imageInput.files[0];
        if (imageFile) {
            productData.append("image", imageFile);
        }

        // Validation
        if (
            !productData.get("productName") ||
            !productData.get("category") ||
            !Number.isFinite(Number(productData.get("price"))) ||
            !Number.isFinite(Number(productData.get("stock"))) ||
            Number(productData.get("price")) < 0 ||
            Number(productData.get("stock")) < 0
        ) {
            showToast("Please enter valid product details.", "error");
            return;
        }

        // Loading state
        saveBtn.disabled = true;
        btnText.style.display = "none";
        btnLoading.style.display = "inline-flex";

        const response = await fetch(`${API}/api/products/add`, {
            method: "POST",
            body: productData
        });

        let data;
        const responseText = await response.text();
        try {
            data = JSON.parse(responseText);
        } catch (e) {
            console.error("Non-JSON server response:", responseText);
            throw new Error("Server returned invalid response. Check backend logs.");
        }

        console.log("ADD PRODUCT RESPONSE:", data);

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Product could not be added.");
        }

        showToast("Product added successfully!", "success");
        closeModal();
        await loadProducts();

    } catch (error) {
        console.error("ADD PRODUCT ERROR:", error);
        showToast(error.message, "error");
    } finally {
        saveBtn.disabled = false;
        btnText.style.display = "inline";
        btnLoading.style.display = "none";
    }
});

// =================================
// INITIAL LOAD
// =================================
loadProducts();