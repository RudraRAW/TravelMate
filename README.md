🧭 TravelMate – Travel Budget & Expense Planner

> Plan Your Journey. Control Your Budget.

A responsive web app that helps friends plan a trip budget and track every expense in ₹, with no calculator and no scattered notes.

🔗 Live demo:\*\* [https://rudraraw.github.io/TravelMate/](https://rudraraw.github.io/TravelMate/)

📸 Screenshots

| Dashboard                                  | Category summary and expense list                                  |
| ------------------------------------------ | ------------------------------------------------------------------ |
| ![Dashboard](screenshots/screenshot-1.png) | ![Category summary and expense list](screenshots/screenshot-2.png) |

✨ What it does

- 🗺️ Saves the destination, dates and budget, and shows them on a boarding-pass style ticket
- ➕ Adds, edits and deletes expenses (category, amount, date, payment method)
- 💰 Updates total spent, remaining budget and a progress bar instantly
- 📊 Shows spending for each category
- ⚠️ Shows a red warning when the budget is exceeded
- 🔍 Searches and filters expenses
- 💾 Keeps your data after a refresh using localStorage
- 📱 Works on desktop and mobile

🛠️ Built with

HTML5 · CSS3 (Flexbox) · Vanilla JavaScript · localStorage

🧠 How it works

The trip is stored as an **object** and the expenses as an **array of objects**. Every action follows the same three steps: **update the data → save it → redraw the page**.

- `reduce()` adds up the totals
- `filter()` handles category totals, search and delete
- `forEach()` builds the cards, table rows and dropdowns
- `find()` / `findIndex()` locate the expense being edited

▶️ Run it

Keep `index.html`, `style.css` and `script.js` in one folder and open `index.html` in any browser.

💡 Analytical Questions

1. How does JavaScript reduce the effort of calculating expenses?\*\*
   It recalculates the total, remaining budget and category totals after every change, so there are no manual sums or mistakes.

2. Why categorize expenses before calculating category totals?\*\*
   The category decides which total an expense belongs to, and shows where the money is going.

3. What is the benefit of localStorage?\*\*
   The data stays in the browser after a refresh, without any server or database.

👤 Author

Rudra Wakchaure
