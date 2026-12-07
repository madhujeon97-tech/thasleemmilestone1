

// Get HTML elements

const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpenses = document.getElementById("totalExpenses");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");
const filterType = document.getElementById("filterType");

// Load transactions from Local Storage

let transactions = [];

try {
    transactions = JSON.parse(
        localStorage.getItem("transactions")
    ) || [];
} catch (error) {
    transactions = [];
}

// Set today's date

dateInput.value = new Date().toISOString().split("T")[0];

// Format currency

function formatCurrency(amount) {
    return "₹" + amount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Save transactions

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Calculate summary

function updateSummary() {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const currentBalance = income - expenses;

    totalIncome.textContent = formatCurrency(income);
    totalExpenses.textContent = formatCurrency(expenses);
    balance.textContent = formatCurrency(currentBalance);
}

// Display transactions

function displayTransactions() {

    transactionList.innerHTML = "";

    const selectedFilter = filterType.value;

    const filteredTransactions = transactions.filter(item => {
        return selectedFilter === "all" ||
            item.type === selectedFilter;
    });

    if (filteredTransactions.length === 0) {

        const message = document.createElement("p");
        message.className = "empty-message";

        message.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found for this filter.";

        transactionList.appendChild(message);
        return;
    }

    // Show latest transactions first

    const sortedTransactions = [...filteredTransactions].reverse();

    sortedTransactions.forEach(item => {

        const transactionItem = document.createElement("div");
        transactionItem.className = "transaction-item";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent =
            item.category + " | " + item.date;

        info.appendChild(title);
        info.appendChild(details);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const amount = document.createElement("span");

        amount.className = item.type === "income"
            ? "transaction-amount income-text"
            : "transaction-amount expense-text";

        const sign = item.type === "income" ? "+" : "-";

        amount.textContent =
            sign + formatCurrency(item.amount);

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteTransaction(item.id);
        });

        actions.appendChild(amount);
        actions.appendChild(deleteButton);

        transactionItem.appendChild(info);
        transactionItem.appendChild(actions);

        transactionList.appendChild(transactionItem);
    });
}

// Add a new transaction

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Form validation

    if (!description || !amountInput.value ||
        !type || !category || !date) {

        errorMessage.textContent =
            "Please fill in all fields.";

        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {

        errorMessage.textContent =
            "Amount must be a positive number.";

        return;
    }

    errorMessage.textContent = "";

    // Create transaction object

    const transaction = {
        id: crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString() + Math.random(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    // Add transaction

    transactions.push(transaction);

    saveTransactions();

    updateSummary();

    displayTransactions();

    // Reset form

    form.reset();

    dateInput.value = new Date().toISOString().split("T")[0];
});

// Delete transaction

function deleteTransaction(id) {

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();

    updateSummary();

    displayTransactions();
}

// Filter transactions

filterType.addEventListener("change", function() {
    displayTransactions();
});

// Dark and light mode

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
});

// Export transactions as CSV

const exportBtn = document.getElementById("exportBtn");

exportBtn.addEventListener("click", function() {

    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.amount,
        item.type,
        item.category,
        item.date
    ]);

    function escapeCSV(value) {
        return '"' + String(value).replace(/"/g, '""') + '"';
    }

    const csvContent = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "transactions.csv";

    link.click();

    URL.revokeObjectURL(url);
});

// Initial display when application opens

updateSummary();
displayTransactions();
