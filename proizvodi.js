
document.addEventListener("DOMContentLoaded", function () {

    const productsGrid = document.querySelector(".products-grid");

    const searchInput = document.getElementById("productSearch");
    const searchButton = document.getElementById("searchButton");
    const clearSearch = document.getElementById("clearSearch");
    const searchResults = document.getElementById("searchResults");

    if (!productsGrid) {
        console.error("Nije pronađen element .products-grid");
        return;
    }

    let allProducts = [];

    // Ujednačavanje teksta za pretraživanje
    function normalizeText(text) {
        return text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .trim();
    }

    // Prikaz proizvoda
    function displayProducts(products) {

        productsGrid.innerHTML = "";

        if (products.length === 0) {
            productsGrid.innerHTML = `
                <div class="no-search-results">
                    Nismo pronašli taj proizvod.
                    <span>Pokušaj upisati neki drugi naziv.</span>
                </div>
            `;
            return;
        }

        products.forEach(function (product) {

            const originalIndex = allProducts.indexOf(product);

            const card = document.createElement("a");

            card.href = "proizvod.html?id=" + product.id;

            card.className =
                "product-card product-card-" +
                ((originalIndex % 8) + 1);

            card.innerHTML = `
                <div class="product-card-paper">
                    <div class="product-card-image">
                        <img
                            src="${product.slika}"
                            alt="${product.naziv}"
                        >

                        <span class="product-number">
                            ${String(product.id).padStart(2, "0")}
                        </span>
                    </div>

                    <div class="product-card-content">
                        <span class="product-card-type">
                            ${product.tip}
                        </span>

                        <h3>${product.naziv}</h3>

                        <span class="product-card-link">
                            Pogledaj proizvod
                            <span>→</span>
                        </span>
                    </div>
                </div>
            `;

            productsGrid.appendChild(card);
        });
    }

    // Funkcija za pretraživanje
    function searchProducts() {

        const searchTerm = normalizeText(searchInput.value);

        const filteredProducts = allProducts.filter(function (product) {

            const productName = normalizeText(product.naziv);

            return productName.includes(searchTerm);
        });

        displayProducts(filteredProducts);

        if (searchResults) {

            if (searchTerm === "") {
                searchResults.textContent = "";
            } else if (filteredProducts.length === 1) {
                searchResults.textContent = "Pronađen je 1 proizvod.";
            } else {
                searchResults.textContent =
                    "Pronađeno proizvoda: " + filteredProducts.length;
            }
        }

        if (clearSearch) {
            clearSearch.hidden = searchTerm.length === 0;
        }
        searchButton.hidden = true;
        clearSearch.hidden = false;
    }

    // Učitavanje proizvoda iz JSON datoteke
    fetch("./podaci/proizvodi.json")
        .then(function (response) {

            if (!response.ok) {
                throw new Error(
                    "HTTP greška " + response.status +
                    " — provjeri putanju do proizvodi.json"
                );
            }

            return response.json();
        })
        .then(function (products) {

            if (!Array.isArray(products)) {
                throw new Error(
                    "JSON mora sadržavati niz proizvoda [ ... ]."
                );
            }

            allProducts = products;

            // Prikaz svih proizvoda pri otvaranju stranice
            displayProducts(allProducts);

            // Dok korisnik piše, prikazuje se strelica
if (searchInput) {

    searchInput.addEventListener("input", function () {

        searchButton.hidden = searchInput.value.trim() === "";

        // Ako korisnik mijenja tekst nakon pretrage,
        // ponovno mu omogućujemo pokretanje pretrage
        clearSearch.hidden = true;
    });

    // Enter pokreće pretragu
    searchInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {
            searchProducts();
        }
    });
}

// Klik na strelicu pokreće pretragu
if (searchButton) {

    searchButton.addEventListener("click", function () {

        searchProducts();

        searchButton.hidden = true;
        clearSearch.hidden = false;
    });
}

// Klik na X briše pretragu
if (clearSearch) {

    clearSearch.addEventListener("click", function () {

        searchInput.value = "";

        displayProducts(allProducts);

        searchResults.textContent = "";

        clearSearch.hidden = true;
        searchButton.hidden = true;

        searchInput.focus();
    });
}

            console.log("Proizvodi uspješno učitani:", products);

        })
        .catch(function (error) {

            console.error("GREŠKA PRI UČITAVANJU:", error);

            productsGrid.innerHTML = `
                <p>${error.message}</p>
            `;
        });

});
