const loading = document.getElementById("loading");
const getProduct = document.getElementById("product-card");
const loadMoreBtn = document.getElementById("load-more");
const featuredProductCard = document.getElementById("featured-product-card");

async function createFP(product){
    const featuredP = await fetch("https://dummyjson.com/products?limit=5&skip=42");
    const featureData = await featuredP.json();
    featureData.products.forEach(product => {
        featuredProductCard.appendChild(createProductCard(product));
    });
}
createFP();

const PAGE_SIZE = 20;
let allProducts = [];
let visibleProducts = 0;
let activeCategory = "all";

const categoryGroups = {
    beauty: ["beauty", "fragrances", "skin-care"],
    fashion: [
        "mens-shirts",
        "mens-shoes",
        "mens-watches",
        "tops",
        "womens-bags",
        "womens-dresses",
        "womens-jewellery",
        "womens-shoes",
        "womens-watches",
        "sunglasses"
    ],
    electronics: ["laptops", "mobile-accessories", "smartphones", "tablets"],
    "home-living": ["furniture", "home-decoration", "kitchen-accessories"],
    groceries: ["groceries"],
    vehicles: ["motorcycle", "vehicle"],
    sports: ["sports-accessories"]
};

function getActiveProducts() {
    if (activeCategory === "all") {
        return allProducts;
    }

    const categories = categoryGroups[activeCategory] || [];
    return allProducts.filter(product => categories.includes(product.category));
}

document.querySelectorAll(".category-item").forEach(cardButton => {
    cardButton.addEventListener("click", () => {

        // Get the category associated with the clicked card
        activeCategory = cardButton.dataset.category;

        // Find the matching category button
        const matchingButton = document.querySelector(
            `.category-btn[data-category="${activeCategory}"]`
        );

        // Trigger the existing category button's click event
        if (matchingButton) {
            matchingButton.click();
        }

        // Scroll to the Shop by Category section
        document.querySelector("#category").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });
});

document.querySelectorAll(".category-btn").forEach(button => {
    button.addEventListener("click", () => {
        activeCategory = button.dataset.category;
        visibleProducts = 0;
        getProduct.innerHTML = "";
        renderMoreProducts();

        document.querySelectorAll(".category-btn").forEach(categoryButton => {
            const isActive = categoryButton === button;
            categoryButton.setAttribute("aria-pressed", String(isActive));
            categoryButton.classList.toggle("bg-[#172554]", isActive);
            categoryButton.classList.toggle("text-white", isActive);
            categoryButton.classList.toggle("text-[#172554]", !isActive);
        });
    });
});

function createProductCard(product) {

    const card = document.createElement("div");

    card.className =
        "bg-white border border-[#E2E8F0] rounded-xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden";

    const discountedPrice =
        product.price * (1 - product.discountPercentage / 100);
    
    card.innerHTML = `
        <div class="relative">

            <img
                src="${product.thumbnail}"
                alt="${product.title}"
                class="w-full h-full object-cover cursor-pointer product-image"
            >

            <button
                class="absolute top-3 right-3 bg-white rounded-full w-10 h-10 shadow-md wishlist-button transition duration-300">
                ♡
            </button>
            
        </div>

        <div class="p-4">

            <h3
                class="text-lg font-semibold text-blue-950 cursor-pointer product-title">
                ${product.title.length>20 ?product.title.slice(0,15) + "..." : product.title}
            </h3>

            <div class="flex items-center justify-between mt-2">

                <div>
                    <span class="text-lg font-bold text-[#0F766E]">
                        $${discountedPrice.toFixed(2)}
                    </span>

                    <span class="text-sm text-gray-400 line-through ml-2">
                        $${product.price.toFixed(2)}
                    </span>
                </div>

                <span class="text-[#F59E0B]">
                    ⭐ ${product.rating}
                </span>

            </div>

            <p class="text-sm text-green-600 mt-2">
                ${product.discountPercentage}% OFF
            </p>

            <button
                class="w-full bg-[#F97316] text-white font-bold py-2.5 rounded-full mt-4 hover:bg-[#EA580C] transition cart-button">
                ADD TO CART
            </button>

        </div>
    `;

    const productImage = card.querySelector(".product-image");
    productImage.addEventListener("click", () => {
        window.location.href = `product.html?id=${product.id}`;
    });

    const productTitle = card.querySelector(".product-title");
    productTitle.addEventListener("click", () => {
        window.location.href = `product.html?id=${product.id}`;
    });

    card.querySelectorAll(".wishlist-button").forEach(button => {
        button.addEventListener("click", function () {
            this.classList.toggle("bg-white");
            this.classList.toggle("bg-red-100");
            this.classList.toggle("text-red-500");
            this.textContent = this.classList.contains("bg-red-100") ? "♥" : "♡";
        });
    });

    
    productImage.addEventListener("mouseover", ()=>{
        productImage.src = product.images[1] ? product.images[1] : product.thumbnail;
    })
    productImage.addEventListener("mouseleave", ()=>{
        productImage.src = product.thumbnail;
    })

    return card;
}

function renderMoreProducts() {
    const activeProducts = getActiveProducts();
    const nextProducts = activeProducts.slice(visibleProducts, visibleProducts + PAGE_SIZE);
    // getProduct.innerHTML = ""; // Clear existing products before rendering new ones
    nextProducts.forEach(product => {
        getProduct.appendChild(createProductCard(product));
    });

    visibleProducts += nextProducts.length;

    if (visibleProducts >= activeProducts.length) {
        loadMoreBtn.classList.add("hidden");
        loadMoreBtn.textContent = "No More Products";
        return;
    }

    loadMoreBtn.classList.remove("hidden");
    loadMoreBtn.textContent = "Load More";
}

async function loadProducts() {
    loading.style.display = "block";
    loadMoreBtn.disabled = true;

    try {
        const response = await fetch("https://dummyjson.com/products?limit=0");
        const data = await response.json();
        // const response2 = await fetch("https://dummyjson.com/products/category/beauty?limit=100");
        // const data2 = await response2.json();
        // allProducts = [...data.products, ...data2.products];
        allProducts = data.products;
        renderMoreProducts();
    } catch (error) {
        console.error("Error fetching products:", error);
        loadMoreBtn.textContent = "Try Again";
        loadMoreBtn.classList.remove("hidden");
    } finally {
        loading.style.display = "none";
        loadMoreBtn.disabled = false;
    }
}

loadMoreBtn.addEventListener("click", renderMoreProducts);
loadProducts();
