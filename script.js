
// ==========================================
// INSURANCEPRO - INSURANCE MANAGEMENT SYSTEM
// ==========================================

// STORAGE
let policies = JSON.parse(localStorage.getItem("ipPolicies")) || [];
let claims = JSON.parse(localStorage.getItem("ipClaims")) || [];
let customers = JSON.parse(localStorage.getItem("ipCustomers")) || [];
let agents = JSON.parse(localStorage.getItem("ipAgents")) || [];
let users = JSON.parse(localStorage.getItem("ipUsers")) || [];

let policyChart = null;

function saveData() {
    localStorage.setItem("ipPolicies", JSON.stringify(policies));
    localStorage.setItem("ipClaims", JSON.stringify(claims));
    localStorage.setItem("ipCustomers", JSON.stringify(customers));
    localStorage.setItem("ipAgents", JSON.stringify(agents));
    localStorage.setItem("ipUsers", JSON.stringify(users));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function formatMoney(value) {
    return "₹" + Number(value || 0).toLocaleString("en-IN");
}

function createId(prefix, collection) {
    return prefix + String(Date.now()) + String(collection.length + 1);
}

function showStatus(status) {
    const className = String(status).toLowerCase().replace(/\s+/g, "-");
    return `<span class="status ${escapeHTML(className)}">${escapeHTML(status)}</span>`;
}

// ==========================================
// SIDEBAR NAVIGATION
// ==========================================

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");
const sidebar = document.getElementById("sidebar");

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        const pageId = link.dataset.page;

        pages.forEach(page => page.classList.remove("active"));

        navLinks.forEach(item => item.classList.remove("active"));

        const selectedPage = document.getElementById(pageId);

        if (selectedPage) {
            selectedPage.classList.add("active");
            link.classList.add("active");
            sidebar.classList.remove("open");
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    });
});

// MOBILE MENU

document.getElementById("menuToggle").addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

// ==========================================
// DARK MODE
// ==========================================

const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("ipTheme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const dark = document.body.classList.contains("dark");

    localStorage.setItem("ipTheme", dark ? "dark" : "light");

    themeToggle.innerHTML = dark
        ? '<i class="fa-solid fa-sun"></i> Light Mode'
        : '<i class="fa-solid fa-moon"></i> Dark Mode';
});

// ==========================================
// DASHBOARD
// ==========================================

function updateDashboard() {

    // TOTAL POLICIES
    document.getElementById("totalPolicies").textContent =
        policies.length;

    // ACTIVE POLICIES
    const activeCount = policies.filter(policy =>
        policy.status === "Active" ||
        policy.status === "Renewed"
    ).length;

    document.getElementById("activePolicies").textContent =
        activeCount;

    // TOTAL CLAIMS
    document.getElementById("totalClaims").textContent =
        claims.length;

    // TOTAL CUSTOMERS
    document.getElementById("totalCustomers").textContent =
        customers.length;

    // TOTAL PREMIUM REVENUE
    const revenue = policies.reduce((sum, policy) => {
        return sum +
            (policy.status !== "Cancelled"
                ? Number(policy.premium)
                : 0);
    }, 0);

    document.getElementById("totalRevenue").textContent =
        formatMoney(revenue);

    // RECENT POLICIES
    document.getElementById("dashboardPolicyTable").innerHTML =
        policies.slice(-5).reverse().map(policy => `
            <tr>
                <td>${escapeHTML(policy.id)}</td>
                <td>${escapeHTML(policy.customer)}</td>
                <td>${escapeHTML(policy.type)}</td>
                <td>${formatMoney(policy.premium)}</td>
                <td>${showStatus(policy.status)}</td>
            </tr>
        `).join("") ||
        '<tr><td colspan="5">No policies added yet.</td></tr>';

    // REPORT COUNTS
    document.getElementById("reportPolicies").textContent =
        policies.length;

    document.getElementById("reportClaims").textContent =
        claims.length;

    document.getElementById("reportAgents").textContent =
        agents.length;

    // UPDATE CHART
    updateChart();
}


// ==========================================
// POLICY MANAGEMENT
// ==========================================

const policyForm = document.getElementById("policyForm");

policyForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const policy = {
        id: createId("POL", policies),
        customer: document.getElementById("policyCustomer").value.trim(),
        type: document.getElementById("policyType").value,
        premium: Number(document.getElementById("policyPremium").value),
        coverage: Number(document.getElementById("policyCoverage").value),
        status: document.getElementById("policyStatus").value,
        expiry: document.getElementById("policyExpiry").value
    };

    if (policy.premium <= 0 || policy.coverage <= 0) {
        alert("Premium and coverage must be greater than zero.");
        return;
    }

    policies.push(policy);

    saveData();
    renderPolicies();
    updateDashboard();

    policyForm.reset();

    alert("Policy added successfully!");
});

function renderPolicies(search = "") {
    const filtered = policies.filter(policy =>
        [policy.id, policy.customer, policy.type, policy.status]
            .some(value => String(value).toLowerCase().includes(search.toLowerCase()))
    );

    document.getElementById("policyTable").innerHTML =
        filtered.map(policy => `
            <tr>
                <td>${escapeHTML(policy.id)}</td>
                <td>${escapeHTML(policy.customer)}</td>
                <td>${escapeHTML(policy.type)}</td>
                <td>${formatMoney(policy.premium)}</td>
                <td>${formatMoney(policy.coverage)}</td>
                <td>${showStatus(policy.status)}</td>
                <td>${escapeHTML(policy.expiry)}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="editPolicy('${escapeHTML(policy.id)}')">Edit</button>
                    <button class="action-btn delete-btn" onclick="deletePolicy('${escapeHTML(policy.id)}')">Delete</button>
                </td>
            </tr>
        `).join("") || '<tr><td colspan="8">No policies found.</td></tr>';

    renderRenewals();
}

document.getElementById("policySearch").addEventListener("input", event => {
    renderPolicies(event.target.value);
});

function editPolicy(id) {
    const policy = policies.find(item => item.id === id);
    if (!policy) return;

    const customer = prompt("Customer Name:", policy.customer);
    if (customer === null) return;

    const premium = prompt("Premium Amount:", policy.premium);
    if (premium === null) return;

    const coverage = prompt("Coverage Amount:", policy.coverage);
    if (coverage === null) return;

    const status = prompt(
        "Status (Active, Pending, Expired, Renewed, Cancelled):",
        policy.status
    );
    if (status === null) return;

    const validStatuses = ["Active", "Pending", "Expired", "Renewed", "Cancelled"];

    if (!customer.trim() || !Number.isFinite(Number(premium)) ||
        Number(premium) <= 0 || !Number.isFinite(Number(coverage)) ||
        Number(coverage) <= 0 || !validStatuses.includes(status)) {
        alert("Please enter valid policy details.");
        return;
    }

    policy.customer = customer.trim();
    policy.premium = Number(premium);
    policy.coverage = Number(coverage);
    policy.status = status;

    saveData();
    renderPolicies(document.getElementById("policySearch").value);
    updateDashboard();

    alert("Policy updated successfully!");
}

function deletePolicy(id) {
    if (!confirm("Are you sure you want to delete this policy?")) return;

    policies = policies.filter(policy => policy.id !== id);

    saveData();
    renderPolicies(document.getElementById("policySearch").value);
    updateDashboard();
}

// ==========================================
// CLAIMS MANAGEMENT
// ==========================================

document.getElementById("claimForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const claim = {
        id: createId("CLM", claims),
        customer: document.getElementById("claimCustomer").value.trim(),
        policy: document.getElementById("claimPolicy").value.trim(),
        amount: Number(document.getElementById("claimAmount").value),
        status: document.getElementById("claimStatus").value
    };

    if (claim.amount <= 0) {
        alert("Enter a valid claim amount.");
        return;
    }

    claims.push(claim);

    saveData();
    renderClaims();
    updateDashboard();

    this.reset();

    alert("Claim submitted successfully!");
});

function renderClaims() {
    document.getElementById("claimTable").innerHTML =
        claims.map(claim => `
            <tr>
                <td>${escapeHTML(claim.id)}</td>
                <td>${escapeHTML(claim.customer)}</td>
                <td>${escapeHTML(claim.policy)}</td>
                <td>${formatMoney(claim.amount)}</td>
                <td>${showStatus(claim.status)}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="updateClaim('${escapeHTML(claim.id)}')">Update</button>
                    <button class="action-btn delete-btn" onclick="deleteClaim('${escapeHTML(claim.id)}')">Delete</button>
                </td>
            </tr>
        `).join("") || '<tr><td colspan="6">No claims found.</td></tr>';
}

function updateClaim(id) {
    const claim = claims.find(item => item.id === id);
    if (!claim) return;

    const statuses = ["Filed", "Under Review", "Approved", "Settled", "Rejected"];

    const newStatus = prompt(
        "Enter new status:\n" + statuses.join(", "),
        claim.status
    );

    if (newStatus === null) return;

    if (!statuses.includes(newStatus)) {
        alert("Invalid claim status.");
        return;
    }

    claim.status = newStatus;

    saveData();
    renderClaims();

    alert("Claim status updated!");
}

function deleteClaim(id) {
    if (!confirm("Delete this claim?")) return;

    claims = claims.filter(claim => claim.id !== id);

    saveData();
    renderClaims();
    updateDashboard();
}

// ==========================================
// CUSTOMER MANAGEMENT
// ==========================================

document.getElementById("customerForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const customer = {
        id: createId("CUS", customers),
        name: document.getElementById("customerName").value.trim(),
        email: document.getElementById("customerEmail").value.trim(),
        phone: document.getElementById("customerPhone").value.trim(),
        address: document.getElementById("customerAddress").value.trim()
    };

    customers.push(customer);

    saveData();
    renderCustomers();
    updateDashboard();

    this.reset();

    alert("Customer added successfully!");
});

function renderCustomers() {
    document.getElementById("customerTable").innerHTML =
        customers.map(customer => `
            <tr>
                <td>${escapeHTML(customer.id)}</td>
                <td>${escapeHTML(customer.name)}</td>
                <td>${escapeHTML(customer.email)}</td>
                <td>${escapeHTML(customer.phone)}</td>
                <td>${escapeHTML(customer.address)}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="editCustomer('${escapeHTML(customer.id)}')">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteCustomer('${escapeHTML(customer.id)}')">Delete</button>
                </td>
            </tr>
        `).join("") || '<tr><td colspan="6">No customers found.</td></tr>';
}

function editCustomer(id) {
    const customer = customers.find(item => item.id === id);
    if (!customer) return;

    const name = prompt("Customer Name:", customer.name);
    if (name === null) return;

    const email = prompt("Email:", customer.email);
    if (email === null) return;

    const phone = prompt("Phone:", customer.phone);
    if (phone === null) return;

    const address = prompt("Address:", customer.address);
    if (address === null) return;

    if (!name.trim() || !email.includes("@") || !phone.trim() || !address.trim()) {
        alert("Please enter valid customer details.");
        return;
    }

    Object.assign(customer, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim()
    });

    saveData();
    renderCustomers();

    alert("Customer updated successfully!");
}

function deleteCustomer(id) {
    if (!confirm("Delete this customer?")) return;

    customers = customers.filter(customer => customer.id !== id);

    saveData();
    renderCustomers();
    updateDashboard();
}

// ==========================================
// AGENT MANAGEMENT
// ==========================================

document.getElementById("agentForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const agent = {
        id: createId("AGT", agents),
        name: document.getElementById("agentName").value.trim(),
        email: document.getElementById("agentEmail").value.trim(),
        phone: document.getElementById("agentPhone").value.trim(),
        commission: Number(document.getElementById("agentCommission").value)
    };

    if (agent.commission < 0 || agent.commission > 100) {
        alert("Commission must be between 0 and 100.");
        return;
    }

    agents.push(agent);

    saveData();
    renderAgents();
    updateDashboard();

    this.reset();

    alert("Agent added successfully!");
});

function renderAgents() {
    document.getElementById("agentTable").innerHTML =
        agents.map(agent => `
            <tr>
                <td>${escapeHTML(agent.id)}</td>
                <td>${escapeHTML(agent.name)}</td>
                <td>${escapeHTML(agent.email)}</td>
                <td>${escapeHTML(agent.phone)}</td>
                <td>${escapeHTML(agent.commission)}%</td>
                <td>
                    <button class="action-btn edit-btn" onclick="editAgent('${escapeHTML(agent.id)}')">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteAgent('${escapeHTML(agent.id)}')">Delete</button>
                </td>
            </tr>
        `).join("") || '<tr><td colspan="6">No agents found.</td></tr>';
}

function editAgent(id) {
    const agent = agents.find(item => item.id === id);
    if (!agent) return;

    const name = prompt("Agent Name:", agent.name);
    if (name === null) return;

    const email = prompt("Email:", agent.email);
    if (email === null) return;

    const phone = prompt("Phone:", agent.phone);
    if (phone === null) return;

    const commission = prompt("Commission percentage:", agent.commission);
    if (commission === null) return;

    if (!name.trim() || !email.includes("@") ||
        !Number.isFinite(Number(commission)) ||
        Number(commission) < 0 || Number(commission) > 100) {
        alert("Please enter valid agent details.");
        return;
    }

    Object.assign(agent, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        commission: Number(commission)
    });

    saveData();
    renderAgents();

    alert("Agent updated successfully!");
}

function deleteAgent(id) {
    if (!confirm("Delete this agent?")) return;

    agents = agents.filter(agent => agent.id !== id);

    saveData();
    renderAgents();
    updateDashboard();
}

// ==========================================
// PREMIUM CALCULATOR
// ==========================================

document.getElementById("calculatePremium").addEventListener("click", () => {
    const coverage = Number(document.getElementById("calcCoverage").value);

    const rate = Number(document.getElementById("calcType").value);

    const risk = Number(document.getElementById("calcRisk").value);

    if (!Number.isFinite(coverage) || coverage <= 0) {
        alert("Please enter a valid coverage amount.");
        return;
    }

    const premium = coverage * rate * risk;

    document.getElementById("premiumResult").textContent =
        "Estimated Premium: " + formatMoney(premium);
});

// ==========================================
// POLICY RENEWALS
// ==========================================

function renderRenewals() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const renewalPolicies = policies.filter(policy =>
        policy.status !== "Cancelled"
    );

    document.getElementById("renewalTable").innerHTML =
        renewalPolicies.map(policy => {
            const expiry = new Date(policy.expiry + "T00:00:00");
            const days = Math.ceil((expiry - today) / 86400000);

            let reminder = "Upcoming";

            if (days < 0) reminder = "Expired";
            else if (days <= 30) reminder = "Due Soon";

            return `
                <tr>
                    <td>${escapeHTML(policy.id)}</td>
                    <td>${escapeHTML(policy.customer)}</td>
                    <td>${escapeHTML(policy.type)}</td>
                    <td>${escapeHTML(policy.expiry)}</td>
                    <td>${showStatus(reminder)}</td>
                    <td>
                        <button class="action-btn edit-btn" onclick="renewPolicy('${escapeHTML(policy.id)}')">Renew</button>
                    </td>
                </tr>
            `;
        }).join("") || '<tr><td colspan="6">No renewal records.</td></tr>';
}

function renewPolicy(id) {
    const policy = policies.find(item => item.id === id);
    if (!policy) return;

    if (!confirm("Renew this policy for one year?")) return;

    const currentExpiry = new Date(policy.expiry + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const baseDate = currentExpiry < today ? today : currentExpiry;

    baseDate.setFullYear(baseDate.getFullYear() + 1);

    policy.expiry = baseDate.toISOString().split("T")[0];
    policy.status = "Renewed";

    saveData();
    renderPolicies();
    updateDashboard();

    alert("Policy renewed successfully!");
}

// ==========================================
// DASHBOARD CHART
// ==========================================

function updateChart() {
    const canvas = document.getElementById("policyChart");

    if (!canvas || typeof Chart === "undefined") return;

    const types = [
        "Life Insurance",
        "Health Insurance",
        "Auto Insurance",
        "Home Insurance",
        "Travel Insurance"
    ];

    const counts = types.map(type =>
        policies.filter(policy => policy.type === type).length
    );

    if (policyChart) {
        policyChart.destroy();
    }

    policyChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: types,
            datasets: [{
                label: "Number of Policies",
                data: counts,
                backgroundColor: [
                    "#1A56DB",
                    "#3B82F6",
                    "#60A5FA",
                    "#93C5FD",
                    "#BFDBFE"
                ],
                borderRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

// ==========================================
// CSV REPORT EXPORT
// ==========================================

function exportCSV(data, filename) {
    if (!data.length) {
        alert("No records available to export.");
        return;
    }

    const headers = Object.keys(data[0]);

    const escapeCSV = value =>
        '"' + String(value ?? "").replace(/"/g, '""') + '"';

    const csv = [
        headers.map(escapeCSV).join(","),
        ...data.map(row =>
            headers.map(header => escapeCSV(row[header])).join(",")
        )
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

document.getElementById("exportPolicies").addEventListener("click", () => {
    exportCSV(policies, "InsurancePro_Policies.csv");
});

document.getElementById("exportClaims").addEventListener("click", () => {
    exportCSV(claims, "InsurancePro_Claims.csv");
});

// ==========================================
// LOGIN AND REGISTER - FRONTEND DEMO
// ==========================================

document.getElementById("registerForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    if (users.some(user => user.email === email)) {
        alert("An account with this email already exists.");
        return;
    }

    users.push({ name, email, password });

    saveData();

    this.reset();

    alert("Registration successful! Please login.");

    document.querySelector('[data-page="login"]').click();
});

document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const user = users.find(item =>
        item.email === email && item.password === password
    );

    if (!user) {
        alert("Invalid email or password. Please register first.");
        return;
    }

    alert("Welcome to InsurancePro, " + user.name + "!");

    document.querySelector(".topbar h3").textContent =
        "Welcome, " + user.name;

    this.reset();

    document.querySelector('[data-page="dashboard"]').click();
});

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

function initializeApp() {
    renderPolicies();
    renderClaims();
    renderCustomers();
    renderAgents();
    renderRenewals();
    updateDashboard();
}

initializeApp();
