"use strict";

const MENU_API_URL = "./menu.json";

const FALLBACK_IMAGE_DATA_URI =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 375">' +
        '<rect width="600" height="375" fill="#F1E6FF"/>' +
        '<circle cx="300" cy="165" r="56" fill="#47128C" opacity="0.14"/>' +
        '<path d="M282 135v60m12-60v24c0 8-6 14-12 14m36-38v60m0-60c10 0 16 10 16 22s-6 18-16 18" ' +
        'stroke="#47128C" stroke-width="5" stroke-linecap="round" fill="none"/>' +
        '<text x="300" y="260" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="700" fill="#47128C">' +
        "NoQs Fresh Dish" +
        "</text></svg>"
    );

const state = {
    items: [],
    currency: "₹",
    searchQuery: "",
    selectedCategory: "All",
    selectedDiet: "all",
};

const dom = {
    restaurantName: document.getElementById("restaurantName"),
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    dietButtons: document.querySelectorAll(".diet-btn"),
    categoryFilters: document.getElementById("categoryFilters"),
    resultCount: document.getElementById("resultCount"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    loadingState: document.getElementById("loadingState"),
    errorState: document.getElementById("errorState"),
    errorMessage: document.getElementById("errorMessage"),
    emptyState: document.getElementById("emptyState"),
    menuGrid: document.getElementById("menuGrid"),
    retryBtn: document.getElementById("retryBtn"),
    emptyClearBtn: document.getElementById("emptyClearBtn"),
};

async function loadMenuData() {
    showLoadingState();

    try {
        const response = await fetch(MENU_API_URL, {
            headers: { Accept: "application/json" },
        });

        if (!response.ok) {
            throw new Error(`Server responded with status ${response.status}`);
        }

        const payload = await response.json();

        if (!payload || !Array.isArray(payload.items)) {
            throw new Error("Invalid menu payload format received.");
        }

        state.items = payload.items;
        state.currency = payload.restaurant?.currency || "₹";

        if (payload.restaurant?.name) {
            dom.restaurantName.textContent = payload.restaurant.name;
        }

        renderCategoryPills(state.items);
        applyFilters();
    } catch (error) {
        showErrorState(error.message || "Failed to fetch menu data.");
    }
}

function renderCategoryPills(items) {
    dom.categoryFilters.replaceChildren();

    const categories = ["All", ...new Set(items.map((item) => item.category))];
    const fragment = document.createDocumentFragment();

    categories.forEach((category) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "category-pill";
        if (category === state.selectedCategory) {
            button.classList.add("active");
        }
        button.dataset.category = category;
        button.textContent = category;
        button.setAttribute("aria-pressed", String(category === state.selectedCategory));
        fragment.appendChild(button);
    });

    dom.categoryFilters.appendChild(fragment);
}

function getFilteredItems() {
    const query = state.searchQuery.trim().toLowerCase();

    return state.items.filter((item) => {
        if (state.selectedCategory !== "All" && item.category !== state.selectedCategory) {
            return false;
        }

        if (state.selectedDiet === "veg" && !item.isVeg) {
            return false;
        }
        if (state.selectedDiet === "non-veg" && item.isVeg) {
            return false;
        }

        if (query.length > 0) {
            const nameMatch = item.name.toLowerCase().includes(query);
            const categoryMatch = item.category.toLowerCase().includes(query);
            const tagMatch =
                Array.isArray(item.tags) &&
                item.tags.some((tag) => tag.toLowerCase().includes(query));

            return nameMatch || categoryMatch || tagMatch;
        }

        return true;
    });
}

function applyFilters() {
    const filteredItems = getFilteredItems();
    const hasActiveFilters =
        state.searchQuery.trim().length > 0 ||
        state.selectedCategory !== "All" ||
        state.selectedDiet !== "all";

    dom.clearSearchBtn.classList.toggle("hidden", state.searchQuery.length === 0);
    dom.clearFiltersBtn.classList.toggle("hidden", !hasActiveFilters);

    const totalCount = state.items.length;
    const shownCount = filteredItems.length;
    dom.resultCount.textContent = `Showing ${shownCount} of ${totalCount} ${totalCount === 1 ? "dish" : "dishes"
        }`;

    hideAllStatusBoxes();

    if (filteredItems.length === 0) {
        dom.menuGrid.replaceChildren();
        dom.emptyState.classList.remove("hidden");
        return;
    }

    renderMenuCards(filteredItems);
}

function createDietIndicator(isVeg) {
    const outer = document.createElement("span");
    outer.className = `diet-indicator ${isVeg ? "veg" : "non-veg"}`;
    outer.setAttribute("aria-hidden", "true");

    const inner = document.createElement("span");
    outer.appendChild(inner);

    return outer;
}

function renderMenuCards(items) {
    dom.menuGrid.replaceChildren();
    const fragment = document.createDocumentFragment();

    items.forEach((item) => {
        const card = document.createElement("article");
        card.className = "menu-card";

        const media = document.createElement("div");
        media.className = "card-media";

        const img = document.createElement("img");
        img.className = "card-img";
        img.src = item.image || FALLBACK_IMAGE_DATA_URI;
        img.alt = item.name;
        img.loading = "lazy";
        img.addEventListener("error", function handleImgError() {
            if (img.dataset.fallbackApplied === "true") return;
            img.dataset.fallbackApplied = "true";
            img.src = FALLBACK_IMAGE_DATA_URI;
        });

        const categoryBadge = document.createElement("span");
        categoryBadge.className = "card-category-badge";
        categoryBadge.textContent = item.category;

        const dietBadge = document.createElement("span");
        dietBadge.className = `card-diet-badge ${item.isVeg ? "veg" : "non-veg"}`;
        dietBadge.appendChild(createDietIndicator(item.isVeg));

        const dietLabel = document.createElement("span");
        dietLabel.textContent = item.isVeg ? "Veg" : "Non-Veg";
        dietBadge.appendChild(dietLabel);

        media.appendChild(img);
        media.appendChild(categoryBadge);
        media.appendChild(dietBadge);

        const body = document.createElement("div");
        body.className = "card-body";

        const header = document.createElement("div");
        header.className = "card-header";

        const title = document.createElement("h3");
        title.className = "card-title";
        title.textContent = item.name;

        const price = document.createElement("span");
        price.className = "card-price";
        price.textContent = `${state.currency}${item.price}`;

        header.appendChild(title);
        header.appendChild(price);

        const desc = document.createElement("p");
        desc.className = "card-desc";
        desc.textContent = item.description;

        const tagsWrap = document.createElement("div");
        tagsWrap.className = "card-tags";

        if (Array.isArray(item.tags)) {
            item.tags.forEach((tag) => {
                const tagChip = document.createElement("span");
                tagChip.className = "tag-chip";
                tagChip.textContent = `#${tag}`;
                tagsWrap.appendChild(tagChip);
            });
        }

        body.appendChild(header);
        body.appendChild(desc);
        body.appendChild(tagsWrap);

        card.appendChild(media);
        card.appendChild(body);
        fragment.appendChild(card);
    });

    dom.menuGrid.appendChild(fragment);
}

function resetAllFilters() {
    state.searchQuery = "";
    state.selectedCategory = "All";
    state.selectedDiet = "all";

    dom.searchInput.value = "";
    syncDietButtonUI();
    syncCategoryPillUI();
    applyFilters();
}

function syncDietButtonUI() {
    dom.dietButtons.forEach((btn) => {
        const isActive = btn.dataset.diet === state.selectedDiet;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
    });
}

function syncCategoryPillUI() {
    const pills = dom.categoryFilters.querySelectorAll(".category-pill");
    pills.forEach((pill) => {
        const isActive = pill.dataset.category === state.selectedCategory;
        pill.classList.toggle("active", isActive);
        pill.setAttribute("aria-pressed", String(isActive));
    });
}

function hideAllStatusBoxes() {
    dom.loadingState.classList.add("hidden");
    dom.errorState.classList.add("hidden");
    dom.emptyState.classList.add("hidden");
}

function showLoadingState() {
    hideAllStatusBoxes();
    dom.menuGrid.replaceChildren();
    dom.loadingState.classList.remove("hidden");
    dom.resultCount.textContent = "Loading menu...";
}

function showErrorState(message) {
    hideAllStatusBoxes();
    dom.menuGrid.replaceChildren();
    dom.errorMessage.textContent = message;
    dom.errorState.classList.remove("hidden");
    dom.resultCount.textContent = "Unable to load menu";
}

function bindEvents() {
    dom.searchInput.addEventListener("input", (event) => {
        state.searchQuery = event.target.value;
        applyFilters();
    });

    dom.clearSearchBtn.addEventListener("click", () => {
        state.searchQuery = "";
        dom.searchInput.value = "";
        dom.searchInput.focus();
        applyFilters();
    });

    dom.dietButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            state.selectedDiet = btn.dataset.diet;
            syncDietButtonUI();
            applyFilters();
        });
    });

    dom.categoryFilters.addEventListener("click", (event) => {
        const pill = event.target.closest(".category-pill");
        if (!pill) return;

        state.selectedCategory = pill.dataset.category;
        syncCategoryPillUI();
        applyFilters();
    });

    dom.clearFiltersBtn.addEventListener("click", resetAllFilters);
    dom.emptyClearBtn.addEventListener("click", resetAllFilters);
    dom.retryBtn.addEventListener("click", loadMenuData);
}

bindEvents();
loadMenuData();