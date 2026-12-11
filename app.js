// API URL
const API_URL = "https://jsonplaceholder.typicode.com/posts";

// Number of posts displayed per page
const POSTS_PER_PAGE = 10;

// HTML Elements
const postsGrid = document.getElementById("posts-grid");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const statusPanel = document.getElementById("status-panel");
const emptyState = document.getElementById("empty-state");
const errorState = document.getElementById("error-state");
const errorMessage = document.getElementById("error-message");
const pagination = document.getElementById("pagination");
const resultsSummary = document.getElementById("results-summary");
const totalCount = document.getElementById("total-count");
const previousButton = document.getElementById("previous-button");
const nextButton = document.getElementById("next-button");
const pageLabel = document.getElementById("page-label");

// Store API data
let allPosts = [];
let visiblePosts = [];
let currentPage = 1;

// FETCH POSTS FROM API
async function loadPosts() {
    showLoading();

    try {
        const response = await fetch(API_URL);

        // Check response status
        if (!response.ok) {
            throw new Error(
                `The server returned an error (${response.status}).`
            );
        }

        // Convert response into JSON
        const data = await response.json();

        // Check empty data
        if (!Array.isArray(data) || data.length === 0) {
            allPosts = [];
            visiblePosts = [];
            showEmpty("The API returned no posts.");
            return;
        }

        allPosts = data;
        totalCount.textContent = allPosts.length;
        currentPage = 1;
        updateResults();
    }
    catch (error) {
        showError(
            error.message || "An unexpected error occurred."
        );
    }
}

// LOADING STATE
function showLoading() {
    postsGrid.classList.add("hidden");
    emptyState.classList.add("hidden");
    errorState.classList.add("hidden");
    pagination.classList.add("hidden");
    statusPanel.classList.remove("hidden");

    statusPanel.innerHTML = `
        <div class="loader"></div>
        <h2>Loading your data</h2>
        <p>
            Connecting to the public API.
            This will only take a moment.
        </p>
    `;

    resultsSummary.textContent = "Loading posts...";
}

// ERROR STATE
function showError(message) {
    statusPanel.classList.add("hidden");
    postsGrid.classList.add("hidden");
    emptyState.classList.add("hidden");
    pagination.classList.add("hidden");
    errorState.classList.remove("hidden");
    errorMessage.textContent = message;
    resultsSummary.textContent = "Data could not be loaded";
}

// EMPTY STATE
function showEmpty(message) {
    statusPanel.classList.add("hidden");
    postsGrid.classList.add("hidden");
    errorState.classList.add("hidden");
    pagination.classList.add("hidden");
    emptyState.classList.remove("hidden");
    emptyState.querySelector("p").textContent = message;
    resultsSummary.textContent = "No posts to display";
}

// SEARCH AND SORT
function updateResults() {
    const query = searchInput.value.trim().toLowerCase();

    // Search by title and body
    visiblePosts = allPosts.filter(post => {
        return (
            post.title.toLowerCase().includes(query) ||
            post.body.toLowerCase().includes(query)
        );
    });

    // Sorting
    const sortOrder = sortSelect.value;

    if (sortOrder === "az") {
        visiblePosts.sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    }
    else if (sortOrder === "za") {
        visiblePosts.sort((a, b) =>
            b.title.localeCompare(a.title)
        );
    }

    currentPage = 1;
    renderPage();
}

// DISPLAY POSTS
function renderPage() {
    statusPanel.classList.add("hidden");
    errorState.classList.add("hidden");

    // Check empty results
    if (visiblePosts.length === 0) {
        showEmpty(
            "Try another search term or clear your search."
        );
        return;
    }

    emptyState.classList.add("hidden");
    postsGrid.classList.remove("hidden");

    // Calculate pages
    const totalPages = Math.ceil(
        visiblePosts.length / POSTS_PER_PAGE
    );

    const startIndex =
        (currentPage - 1) * POSTS_PER_PAGE;

    const pagePosts = visiblePosts.slice(
        startIndex,
        startIndex + POSTS_PER_PAGE
    );

    // Clear previous cards
    postsGrid.replaceChildren();

    // Create post cards
    pagePosts.forEach(post => {
        const card = document.createElement("article");
        card.className = "post-card";

        // Card top
        const top = document.createElement("div");
        top.className = "card-top";

        const icon = document.createElement("span");
        icon.className = "card-icon";
        icon.textContent = "🗂️";

        const id = document.createElement("span");
        id.className = "post-id";
        id.textContent = `POST #${post.id}`;

        top.append(icon, id);

        // Post title
        const title = document.createElement("h2");
        title.textContent = post.title;

        // Post body
        const body = document.createElement("p");
        body.textContent = post.body;

        // Card footer
        const footer = document.createElement("div");
        footer.className = "card-footer";

        const user = document.createElement("span");
        user.className = "user-chip";
        user.textContent = `User ${post.userId}`;

        const category = document.createElement("span");
        category.textContent = "Public post";

        footer.append(user, category);

        // Add everything to card
        card.append(top, title, body, footer);

        // Add card to page
        postsGrid.appendChild(card);
    });

    // Update result information
    const firstItem = startIndex + 1;

    const lastItem = Math.min(
        startIndex + POSTS_PER_PAGE,
        visiblePosts.length
    );

    resultsSummary.textContent =
        `Showing ${firstItem}–${lastItem} of ${visiblePosts.length} posts`;

    // Pagination
    pagination.classList.remove("hidden");

    pageLabel.textContent =
        `Page ${currentPage} of ${totalPages}`;

    // Disable Previous on first page
    previousButton.disabled =
        currentPage === 1;

    // Disable Next on last page
    nextButton.disabled =
        currentPage === totalPages;
}

// SEARCH EVENT
searchInput.addEventListener("input", function () {
    updateResults();
});

// SORT EVENT
sortSelect.addEventListener("change", function () {
    updateResults();
});

// PREVIOUS BUTTON
previousButton.addEventListener("click", function () {
    if (currentPage > 1) {
        currentPage--;
        renderPage();
    }
});

// NEXT BUTTON
nextButton.addEventListener("click", function () {
    const totalPages = Math.ceil(
        visiblePosts.length / POSTS_PER_PAGE
    );

    if (currentPage < totalPages) {
        currentPage++;
        renderPage();
    }
});

// CLEAR SEARCH
document.getElementById("clear-search")
    .addEventListener("click", function () {
        searchInput.value = "";
        updateResults();
    });

// RETRY BUTTON
document.getElementById("retry-button")
    .addEventListener("click", function () {
        loadPosts();
    });

// START APPLICATION
loadPosts();