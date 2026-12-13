let trip = JSON.parse(localStorage.getItem("tm_trip")) || { destination: "", startDate: "", endDate: "", budget: 0 };
let expenses = JSON.parse(localStorage.getItem("tm_expenses")) || [];
let editId = null;
let categories = ["Transportation", "Accommodation", "Food", "Shopping", "Sightseeing"];

function get(id) {
  return document.getElementById(id);
}

function saveData() {
  localStorage.setItem("tm_trip", JSON.stringify(trip));
  localStorage.setItem("tm_expenses", JSON.stringify(expenses));
}

function getTotal(list) {
  let sum = list.reduce(function (total, item) {
    return total + item.amount;
  }, 0);
  return Math.round(sum * 100) / 100;
}

function showTrip() {                     // Update the boarding pass ticket
  if (trip.destination === "") {
    return;
  }
  let days = (new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24) + 1;
  get("passDestination").textContent = trip.destination;
  get("passDates").textContent = trip.startDate + " to " + trip.endDate;
  get("passDays").textContent = days + (days === 1 ? " day" : " days");
}

function showSummary() {                // Update the budget cards, progress bar and warning
  let spent = getTotal(expenses);
  let left = Math.round((trip.budget - spent) * 100) / 100;

  get("totalBudget").textContent = "₹" + trip.budget;
  get("totalExpenses").textContent = "₹" + spent;
  get("remaining").textContent = "₹" + left;

  let percent = 0;
  if (trip.budget > 0) {
    percent = Math.round((spent / trip.budget) * 100);
  }
  get("progressBar").style.width = Math.min(percent, 100) + "%";
  get("progressText").textContent = percent + "% of budget used";

  // Turn the Remaining card red when the budget is exceeded
  get("remaining").parentElement.classList.toggle("negative", left < 0);

  if (trip.budget > 0 && left < 0) {
    get("alert").hidden = false;
    get("alert").textContent = "⚠ Budget Exceeded by ₹" + -left;
  } else {
    get("alert").hidden = true;
  }
}

function showCategories() {
  get("categorySummary").innerHTML = "";
  categories.forEach(function (name) {
    let list = expenses.filter(function (item) {
      return item.category === name;
    });
    get("categorySummary").innerHTML += "<div>" + name + "<strong>₹" + getTotal(list) + "</strong></div>";
  });
}

function showTable() {
  let text = get("search").value.toLowerCase();
  let chosen = get("filter").value;

  let list = expenses.filter(function (item) {
    return item.expenseName.toLowerCase().includes(text) && (chosen === "All" || item.category === chosen);
  });

  get("expenseList").innerHTML = "";
  list.forEach(function (item) {
    get("expenseList").innerHTML +=
      "<tr>" +
      "<td data-label='Name'>" + item.expenseName.replaceAll("<", "&lt;") + "</td>" +
      "<td data-label='Category'>" + item.category + "</td>" +
      "<td data-label='Amount'>₹" + item.amount + "</td>" +
      "<td data-label='Date'>" + item.date + "</td>" +
      "<td data-label='Payment'>" + item.paymentMethod + "</td>" +
      "<td data-label='Actions'><span>" +
      "<button onclick='editExpense(" + item.id + ")'>Edit</button> " +
      "<button class='danger' onclick='deleteExpense(" + item.id + ")'>Delete</button>" +
      "</span></td></tr>";
  });

  get("count").textContent = expenses.length;
  get("empty").hidden = list.length > 0;
  get("empty").textContent = "No expenses found.";
}

function showAll() {         // Master function: updates the whole page by calling the show functions
  showTrip();
  showSummary();
  showCategories();
  showTable();
}

function clearForm() {        // Reset the expense form and switch back to "add" mode
  editId = null;
  get("expenseForm").reset();
  get("formTitle").textContent = "➕ Add an expense";
  get("submitBtn").textContent = "Add Expense";
  get("cancelBtn").hidden = true;
}

function editExpense(id) {
  let item = expenses.find(function (expense) {
    return expense.id === id;
  });
  editId = id;
  get("expenseName").value = item.expenseName;
  get("category").value = item.category;
  get("amount").value = item.amount;
  get("date").value = item.date;
  get("paymentMethod").value = item.paymentMethod;
  get("formTitle").textContent = "✏️ Edit expense";
  get("submitBtn").textContent = "Save Changes";
  get("cancelBtn").hidden = false;
  get("expenseForm").scrollIntoView();
}

function deleteExpense(id) {
  expenses = expenses.filter(function (item) {
    return item.id !== id;
  });
  if (editId === id) {
    clearForm();
  }
  saveData();
  showAll();
}

// Event listeners: run code when the user submits a form, clicks or types
get("tripForm").addEventListener("submit", function (event) {
  event.preventDefault();
  if (get("endDate").value < get("startDate").value) {
    get("tripMessage").textContent = "End date cannot be before start date.";
    return;
  }
  trip = {
    destination: get("destination").value,
    startDate: get("startDate").value,
    endDate: get("endDate").value,
    budget: Number(get("budget").value)
  };
  saveData();
  showAll();
  get("tripMessage").textContent = "Trip saved.";
});

get("expenseForm").addEventListener("submit", function (event) {
  event.preventDefault();
  let expense = {
    id: editId || Date.now(),
    expenseName: get("expenseName").value,
    category: get("category").value,
    amount: Number(get("amount").value),
    date: get("date").value,
    paymentMethod: get("paymentMethod").value
  };

  if (editId === null) {
    expenses.push(expense);
  } else {
    let index = expenses.findIndex(function (item) {
      return item.id === editId;
    });
    expenses[index] = expense;
  }

  saveData();
  clearForm();
  showAll();
});

get("cancelBtn").addEventListener("click", clearForm);
get("search").addEventListener("input", showTable);
get("filter").addEventListener("change", showTable);

categories.forEach(function (name) {
  get("category").innerHTML += "<option>" + name + "</option>";
  get("filter").innerHTML += "<option>" + name + "</option>";
});

get("destination").value = trip.destination;
get("startDate").value = trip.startDate;
get("endDate").value = trip.endDate;
get("budget").value = trip.budget || "";
showAll();


