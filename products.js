
console.log("B2B Wala Products JS Loaded");

const API = "https://b2b-wala.onrender.com";

const tableBody = document.getElementById("productTable");
const modal = document.getElementById("productModal");
const addBtn = document.getElementById("addProductBtn");
const closeBtn = document.querySelector(".close");
const productForm = document.getElementById("productForm");

// =================================
// LOAD PRODUCTS
// =================================

async function loadProducts() {

    try {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Loading products...</td>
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
                <td colspan="6" style="color:red;text-align:center;">
                    ${error.message}
                </td>
            </tr>
        `;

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
                <td colspan="6" style="text-align:center;">
                    No products found.
                </td>
            </tr>
        `;

        return;
    }

    products.forEach(product => {

        const row = document.createElement("tr");

        const values = [
            "No image",
            product.productName,
            product.category,
            product.brand || "-",
            "₹" + product.price,
            product.stock
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "-";

            row.appendChild(cell);

        });

        tableBody.appendChild(row);

    });

}


// =================================
// OPEN MODAL
// =================================

addBtn.addEventListener("click", () => {

    modal.style.display = "flex";

});


// =================================
// CLOSE MODAL
// =================================

closeBtn.addEventListener("click", () => {

    modal.style.display = "none";

});

window.addEventListener("click", event => {

    if (event.target === modal) {
        modal.style.display = "none";
    }

});


// =================================
// ADD PRODUCT WITHOUT IMAGE
// =================================

productForm.addEventListener("submit", async event => {

    event.preventDefault();

    const button = productForm.querySelector(
        'button[type="submit"]'
    );

    try {

        const wholesalerId = localStorage.getItem("wholesalerId");

        if (!wholesalerId || wholesalerId === "null") {

            alert("Please login as wholesaler first.");

            return;
        }

        const productData = {

            wholesalerId: wholesalerId,

            productName: document.getElementById("productName").value.trim(),

            category: document.getElementById("category").value.trim(),

            brand: document.getElementById("brand").value.trim() || "",

            price: Number(document.getElementById("price").value),

            stock: Number(document.getElementById("stock").value),

            unit: "Piece"

        };

        if (
            !productData.productName ||
            !productData.category ||
            !Number.isFinite(productData.price) ||
            !Number.isFinite(productData.stock) ||
            productData.price < 0 ||
            productData.stock < 0
        ) {

            alert("Please enter valid product details.");

            return;
        }

        button.disabled = true;
        button.textContent = "Saving...";

        const response = await fetch(`${API}/api/products/add`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(productData)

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

        alert("Product added successfully!");

        productForm.reset();

        modal.style.display = "none";

        await loadProducts();

    } catch (error) {

        console.error("ADD PRODUCT ERROR:", error);

        alert(error.message);

    } finally {

        button.disabled = false;
        button.textContent = "Save Product";

    }

});


// =================================
// INITIAL LOAD
// =================================

loadProducts();
