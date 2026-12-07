const LOCAL_API = "http://localhost:5000";
const PROD_API = "https://b2b-wala.onrender.com";
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(window.location.hostname);

const wholesalerId = localStorage.getItem("wholesalerId");
const retailer = JSON.parse(localStorage.getItem("retailer") || "null");

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
}

function getProductImageUrls(image) {
    if (!image) return null;
    if (/^https?:\/\//i.test(image)) {
        return { primary: image, fallback: "" };
    }
    const encoded = encodeURIComponent(image);
    const localUrl = `${LOCAL_API}/uploads/${encoded}`;
    const prodUrl = `${PROD_API}/uploads/${encoded}`;
    return IS_LOCAL
        ? { primary: localUrl, fallback: prodUrl }
        : { primary: prodUrl, fallback: "" };
}

window.handleProductImageError = function (img) {
    const fallback = img.getAttribute("data-fallback-src");
    if (fallback && img.src !== fallback) {
        img.removeAttribute("data-fallback-src");
        img.src = fallback;
        return;
    }
    const placeholder = document.createElement("div");
    placeholder.className = "product-image-placeholder";
    placeholder.innerHTML = '<i class="fa fa-image" aria-hidden="true"></i>';
    img.replaceWith(placeholder);
};

function renderProductImage(product) {
    const urls = getProductImageUrls(product.image);
    if (!urls) {
        return '<div class="product-image-placeholder"><i class="fa fa-image" aria-hidden="true"></i></div>';
    }
    const fallbackAttr = urls.fallback ? ` data-fallback-src="${escapeHtml(urls.fallback)}"` : "";
    return `
        <img
            src="${escapeHtml(urls.primary)}"${fallbackAttr}
            alt="${escapeHtml(product.productName || "Product")}"
            class="retailer-product-img"
            onerror="handleProductImageError(this)"
        >
    `;
}

async function loadProducts() {
    try {
        const endpoint = wholesalerId && wholesalerId !== "null"
            ? `${PROD_API}/api/products/wholesaler/${wholesalerId}`
            : `${PROD_API}/api/products`;

        const response = await fetch(endpoint);
        const data = await response.json();

        const productList = document.getElementById("productList");
        productList.innerHTML = "";

        if (!data.products || data.products.length === 0) {
            productList.innerHTML = "<h3>No Products Available</h3>";
            return;
        }

        data.products.forEach((product) => {
            const targetWholesalerId = product.wholesalerId || wholesalerId || "";
            productList.innerHTML += `
            <div class="product-card">
                ${renderProductImage(product)}

                <h3>${escapeHtml(product.productName)}</h3>

                <p><b>Category :</b> ${escapeHtml(product.category)}</p>

                <p><b>Brand :</b> ${escapeHtml(product.brand || "—")}</p>

                <p><b>Price :</b> ₹${escapeHtml(product.price)}</p>

                <p><b>Stock :</b> ${escapeHtml(product.stock)}</p>

                <input
                    type="number"
                    id="qty-${escapeHtml(product._id)}"
                    placeholder="Enter Quantity"
                    min="1"
                >

                <button onclick="placeOrder(
                    '${escapeHtml(product._id)}',
                    '${escapeHtml(product.price)}',
                    '${escapeHtml(targetWholesalerId)}'
                )">
                    Order Now
                </button>
            </div>
            `;
        });
    } catch (error) {
        console.log(error);
        alert("Unable To Load Products");
    }
}

async function placeOrder(productId, price, orderWholesalerId) {
    if (!retailer || !retailer._id) {
        alert("Please Login First");
        window.location.href = "retailer-login.html";
        return;
    }

    const quantity = document.getElementById(`qty-${productId}`).value;

    if (quantity === "" || Number(quantity) <= 0) {
        alert("Enter Quantity");
        return;
    }

    try {
        const response = await fetch(`${PROD_API}/api/orders/place`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                wholesalerId: orderWholesalerId || wholesalerId,
                retailerId: retailer._id,
                productId,
                quantity,
                price
            })
        });

        const data = await response.json();
        alert(data.message);
    } catch (error) {
        console.log(error);
        alert("Server Error");
    }
}

loadProducts();
