# NoQs Scan & Order - Restaurant Menu Search & Filtering Engine

A responsive, high-performance digital restaurant menu built with **Vanilla JavaScript**, **HTML5**, and **CSS3**. It asynchronously fetches live menu data from a JSON source and dynamically updates the DOM in real time without page reloads.

## Features

- **Asynchronous Data Fetching:** Uses `fetch()` with `async/await` and `try/catch` error handling to load dishes from `menu.json`.
- **Real-Time Search & Combined Filtering:** Filter simultaneously by dish name/tags, food category (`Starters`, `Main Course`, `Pizza`, `Burgers`, `Desserts`, `Drinks`), and dietary preference (`All`, `Veg`, `Non-Veg`).
- **XSS-Safe DOM Rendering:** Clears and rebuilds menu cards dynamically using `document.createElement()`, `DocumentFragment`, and `textContent` (no `innerHTML`).
- **Complete UI States:** Includes loading spinner, error retry state, empty-results state, dynamic result counter, and image fallback handling.
- **NoQs Branding:** Styled with the NoQs purple & gold theme in a mobile-first responsive grid.

## Project Structure

```text
├── index.html   # Semantic layout and filter controls
├── styles.css   # Mobile-first NoQs purple & gold styling
├── menu.json    # Local JSON mock API with 16 Veg & Non-Veg dishes
└── script.js    # Async fetch, filtering logic, and secure DOM engine
```

## Running Locally

Because `fetch("./menu.json")` requires HTTP/HTTPS, serve the folder with any local server:

```bash
# Using Python
python -m http.server 8090

# Or using VS Code Live Server extension
```

Then open `http://localhost:8090` in your browser.
