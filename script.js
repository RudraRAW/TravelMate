const categories = {
  Transportation: "🚆",
  Accommodation: "🏨",
  Food: "🍜",
  Shopping: "🛍️",
  Sightseeing: "📸",
};
let trip = load("tm_trip", { destination: "", startDate: "", endDate: "", budget: 0 });
let expenses = load("tm_expenses", []);
let editId = null;

function $(id) {
  return document.getElementById(id);
}

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}
function save() {
  localStorage.setItem("tm_trip", JSON.stringify(trip));
  localStorage.setItem("tm_expenses", JSON.stringify(expenses));
}

function money(number) {
  const sign = number < 0 ? "-" : "";
  const value = Math.abs(number).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  return sign + "₹" + value;
}

function sum(list) {
  const total = list.reduce((result, item) => result + item.amount, 0);
  return Math.round(total * 100) / 100;
}

function showDate(date) {
  const options = { day: "numeric", month: "short", year: "numeric" };
  return new Date(date + "T00:00").toLocaleDateString("en-IN", options);
}

function safe(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function renderSummary() {
  const spent = sum(expenses);
  const left = Math.round((trip.budget - spent) * 100) / 100;
  $("totalBudget").textContent = money(trip.budget);
  $("totalExpenses").textContent = money(spent);
  $("remaining").textContent = money(left);
  $("remaining").parentElement.classList.toggle("negative", left < 0);

  const percent = trip.budget ? (spent / trip.budget) * 100 : 0;
  $("progressBar").style.width = `${Math.min(percent, 100)}%`;
  $("progressBar").style.background = percent > 100 ? "var(--red)" : "var(--olive)";
  $("progressText").textContent = trip.budget
    ? `${percent.toFixed(0)}% of budget used`
    : "Save your trip budget to start tracking.";

  const exceeded = trip.budget > 0 && left < 0;
  $("alert").hidden = !exceeded;
  $("alert").textContent = exceeded ? `⚠ Budget Exceeded by ${money(-left)}` : "";
}

function renderTrip() {
  const days = trip.startDate
    ? (new Date(trip.endDate) - new Date(trip.startDate)) / 86400000 + 1
    : 0;
  $("passDestination").textContent = trip.destination || "Where to?";
  $("passDates").textContent = days
    ? `${showDate(trip.startDate)} to ${showDate(trip.endDate)}`
    : "Add your dates";
  $("passDays").textContent = `${days} ${days === 1 ? "day" : "days"}`;
}

function renderCategories() {
  const spent = sum(expenses);
  $("categorySummary").innerHTML = "";
  Object.keys(categories).forEach((name) => {
    const total = sum(expenses.filter((e) => e.category === name));
    $("categorySummary").innerHTML +=
      `<div>${categories[name]} ${name}<strong>${money(total)}</strong>
      <meter min="0" max="${spent || 1}" value="${total}" aria-label="${name} share"></meter></div>`;
  });
}

function renderTable() {
  const query = $("search").value.trim().toLowerCase();
  const chosen = $("filter").value;
  const visible = expenses.filter(
    (e) =>
      e.expenseName.toLowerCase().includes(query) && (chosen === "All" || e.category === chosen),
  );

  $("expenseList").innerHTML = "";
  visible.forEach((e) => {
    $("expenseList").innerHTML += `<tr>
      <td data-label="Name">${safe(e.expenseName)}</td>
      <td data-label="Category">${categories[e.category]} ${e.category}</td>
      <td data-label="Amount">${money(e.amount)}</td>
      <td data-label="Date">${showDate(e.date)}</td>
      <td data-label="Payment">${e.paymentMethod}</td>
      <td data-label="Actions"><span>
        <button data-action="edit" data-id="${e.id}">Edit</button>
        <button class="danger" data-action="delete" data-id="${e.id}">Delete</button></span></td>
    </tr>`;
  });
  $("count").textContent = expenses.length;
  $("empty").hidden = visible.length > 0;
  $("empty").textContent = expenses.length
    ? "No expenses match your search or filter."
    : "🎒 Your bag is empty. Add your first expense above.";
}

function render() {
  renderTrip();
  renderSummary();
  renderCategories();
  renderTable();
}

function resetExpenseForm() {
  editId = null;
  $("expenseForm").reset();
  $("formTitle").textContent = "➕ Add an expense";
  $("submitBtn").textContent = "Add Expense";
  $("cancelBtn").hidden = true;
}

$("tripForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if ($("endDate").value < $("startDate").value) {
    $("tripMessage").textContent = "End date must be on or after the start date.";
    return;
  }
  trip = {
    destination: $("destination").value.trim(),
    startDate: $("startDate").value,
    endDate: $("endDate").value,
    budget: Number($("budget").value),
  };
  save();
  render();
  $("tripMessage").textContent = "Trip details saved ✔";
});

$("expenseForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const expense = {
    id: editId || Date.now(),
    expenseName: $("expenseName").value.trim(),
    category: $("category").value,
    amount: Number($("amount").value),
    date: $("date").value,
    paymentMethod: $("paymentMethod").value,
  };
  if (!expense.expenseName) {
    $("expenseName").focus();
    return;
  }

  if (editId)
    Object.assign(
      expenses.find((e) => e.id === editId),
      expense,
    );
  else expenses.push(expense);
  save();
  resetExpenseForm();
  render();
});

$("expenseList").addEventListener("click", (event) => {
  const { action, id } = event.target.dataset;
  if (!action) return;
  const expense = expenses.find((e) => e.id === Number(id));

  if (action === "delete" && confirm(`Delete "${expense.expenseName}"?`)) {
    expenses = expenses.filter((e) => e.id !== expense.id);
    if (editId === expense.id) resetExpenseForm();
    save();
    render();
  }
  if (action === "edit") {
    editId = expense.id;
    ["expenseName", "category", "amount", "date", "paymentMethod"].forEach(
      (key) => ($(key).value = expense[key]),
    );
    $("formTitle").textContent = "✏️ Edit expense";
    $("submitBtn").textContent = "Save Changes";
    $("cancelBtn").hidden = false;
    $("expenseForm").scrollIntoView({ behavior: "smooth" });
  }
});

$("cancelBtn").addEventListener("click", resetExpenseForm);
$("search").addEventListener("input", renderTable);
$("filter").addEventListener("change", renderTable);

Object.keys(categories).forEach((name) => {
  $("category").add(new Option(name, name));
  $("filter").add(new Option(name, name));
});
["destination", "startDate", "endDate", "budget"].forEach(
  (key) => ($(key).value = trip[key] || ""),
);
render();
