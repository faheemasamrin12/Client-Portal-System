console.log("Client Portal System Started Successfully!");

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");

    if (error) {
        const messages = {
            missing: "Please enter both email and password.",
            invalid: "Invalid email or password.",
            server: "Login is temporarily unavailable. Please try again.",
            auth: "Please log in to access that page."
        };

        const alert = document.createElement("div");
        alert.className = "alert alert-danger mt-3";
        alert.textContent = messages[error] || "Login failed.";
        loginForm.before(alert);
    }

    if (params.get("logout") === "true") {
        const alert = document.createElement("div");
        alert.className = "alert alert-success mt-3";
        alert.textContent = "You have been logged out.";
        loginForm.before(alert);
    }

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const users = getStoredArray("portalUsers", []);
        const user = users.find(function (item) {
            return item.email === email && item.password === password;
        });

        if (!user) {
            const alert = document.createElement("div");
            alert.className = "alert alert-danger mt-3";
            alert.textContent = "Invalid email or password.";
            loginForm.before(alert);
            return;
        }

        localStorage.setItem("portalCurrentUser", JSON.stringify(user));
        window.location.href = user.role === "admin" ? "admin.html" : "dashboard.html";
    });
}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    const params = new URLSearchParams(window.location.search);

    if (params.get("registered") === "true") {
        const alert = document.createElement("div");
        alert.className = "alert alert-success mt-3";
        alert.textContent = "Registration successful. You can now log in.";
        registerForm.before(alert);
    }

    registerForm.addEventListener("submit", function(event) {
        const password = document.getElementById("registerPassword").value;
        const confirmation = document.getElementById("confirmPassword").value;

        if (password !== confirmation || password.length < 8) {
            document.getElementById("confirmPassword").setCustomValidity(
                "Passwords must match and contain at least 8 characters.");
            registerForm.reportValidity();
            return;
        }

        document.getElementById("confirmPassword").setCustomValidity("");

        const users = getStoredArray("portalUsers", []);
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        if (users.some(function (item) { return item.email === email; })) {
            const alert = document.createElement("div");
            alert.className = "alert alert-danger mt-3";
            alert.textContent = "An account with this email already exists.";
            registerForm.before(alert);
            return;
        }

        const name = document.getElementById("registerName").value.trim();
        const phone = document.getElementById("registerPhone").value.trim();
        users.push({ name: name, email: email, phone: phone, password: password, role: "client" });
        setStoredArray("portalUsers", users);

        const clients = getStoredArray("portalClients", []);
        clients.push({ id: "CL" + String(clients.length + 1).padStart(3, "0"), name: name, email: email, company: "Independent", status: "Active" });
        setStoredArray("portalClients", clients);

        window.location.href = "login.html?registered=true";
    });
}


// ===================================
// 1. CLIENT REGISTRATION & LOGIN
// ===================================
// These forms submit directly to Java Servlets.
// Registration: /register
// Login: /login


// ===================================
// 2. PROFILE MANAGEMENT
// ===================================

const profileForm = document.getElementById("profileForm");

if (profileForm) {

    const savedProfile = localStorage.getItem("clientProfile");

    if (savedProfile) {
        const profile = JSON.parse(savedProfile);

        document.getElementById("profileName").value = profile.name;
        document.getElementById("profileEmail").value = profile.email;
        document.getElementById("profilePhone").value = profile.phone;
        document.getElementById("companyName").value = profile.company;
        document.getElementById("profileAddress").value = profile.address;
    }

    profileForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const profile = {
            name: document.getElementById("profileName").value,
            email: document.getElementById("profileEmail").value,
            phone: document.getElementById("profilePhone").value,
            company: document.getElementById("companyName").value,
            address: document.getElementById("profileAddress").value
        };

        localStorage.setItem("clientProfile", JSON.stringify(profile));

        document.getElementById("profileMessage").innerHTML =
            '<div class="alert alert-success">Profile saved successfully!</div>';
    });
}


// ===================================
// 3. DOCUMENT MANAGEMENT
// ===================================

const documentForm = document.getElementById("documentForm");

if (documentForm) {

    const documentList = document.getElementById("documentList");

    documentForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const fileInput = document.getElementById("documentFile");
        const file = fileInput.files[0];

        if (!file) return;

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = file.name;

        const typeCell = document.createElement("td");
        typeCell.textContent = file.name.split(".").pop().toUpperCase();

        const actionCell = document.createElement("td");
        actionCell.textContent = "Selected successfully";

        row.append(nameCell, typeCell, actionCell);
        documentList.appendChild(row);

        document.getElementById("uploadMessage").innerHTML =
            '<div class="alert alert-success">Document selected successfully!</div>';

        documentForm.reset();
    });
}


// ===================================
// 4. SUPPORT / HELPDESK
// ===================================

const supportForm = document.getElementById("supportForm");

if (supportForm) {

    const ticketList = document.getElementById("ticketList");
    let ticketNumber = 3;

    supportForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const subject = document.getElementById("ticketSubject").value.trim();
        const category = document.getElementById("ticketCategory").value;
        const priority = document.getElementById("ticketPriority").value;
        const description = document.getElementById("ticketDescription").value.trim();

        if (!subject || !category || !priority || !description) return;

        const row = document.createElement("tr");

        const values = [
            "#TKT00" + ticketNumber,
            subject,
            category,
            priority
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = "badge bg-warning text-dark";
        badge.textContent = "Pending";

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        ticketList.appendChild(row);

        document.getElementById("ticketMessage").innerHTML =
            '<div class="alert alert-success">Ticket submitted successfully!</div>';

        ticketNumber++;
        supportForm.reset();
    });
}


// ===================================
// 5. INVOICES & BILLING
// ===================================

function viewInvoice(invoiceId) {

    const message = document.getElementById("invoiceMessage");

    if (message) {
        message.textContent = "You selected invoice: " + invoiceId;
    }
}


// ===================================
// 6. MESSAGES / COMMUNICATIONS
// ===================================

const messageForm = document.getElementById("messageForm");

if (messageForm) {

    const messageList = document.getElementById("messageList");

    messageForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const messageInput = document.getElementById("messageInput");
        const messageText = messageInput.value.trim();

        if (!messageText) return;

        const messageBox = document.createElement("div");
        messageBox.className = "alert alert-info";

        const sender = document.createElement("strong");
        sender.textContent = "You: ";

        messageBox.appendChild(sender);
        messageBox.appendChild(document.createTextNode(messageText));

        const time = document.createElement("small");
        time.className = "d-block text-muted";
        time.textContent = new Date().toLocaleString();

        messageBox.appendChild(time);
        messageList.appendChild(messageBox);

        messageInput.value = "";

        document.getElementById("messageStatus").textContent =
            "Message added successfully!";
    });
}

const FRONTEND_VERSION = "1.0";

function getStoredArray(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : fallback;
    } catch (_error) {
        return fallback;
    }
}

function setStoredArray(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function initializeFrontendData() {
    if (!localStorage.getItem("portalProjects")) {
        setStoredArray("portalProjects", [
            { id: "PRJ001", name: "Website Development", client: "Rahul Kumar", progress: 70, status: "In Progress", deadline: "2026-12-30" },
            { id: "PRJ002", name: "Mobile Application", client: "Priya Sharma", progress: 25, status: "Pending", deadline: "2027-01-15" }
        ]);
    }

    if (!localStorage.getItem("portalDocuments")) {
        setStoredArray("portalDocuments", [
            { id: "DOC001", name: "Project_Proposal.pdf", client: "Rahul Kumar", status: "Approved" },
            { id: "DOC002", name: "Requirements.docx", client: "Priya Sharma", status: "Pending" }
        ]);
    }

    if (!localStorage.getItem("portalInvoices")) {
        setStoredArray("portalInvoices", [
            { id: "INV001", date: "2026-12-01", amount: 1250, status: "Paid" },
            { id: "INV002", date: "2026-12-10", amount: 875, status: "Pending" }
        ]);
    }

    if (!localStorage.getItem("portalTickets")) {
        setStoredArray("portalTickets", [
            { id: "TKT001", subject: "Login issue", category: "Technical Issue", priority: "Medium", status: "Pending" },
            { id: "TKT002", subject: "Project update", category: "Project Related", priority: "Low", status: "Resolved" }
        ]);
    }

    if (!localStorage.getItem("portalMessages")) {
        setStoredArray("portalMessages", [
            { sender: "Account Manager", text: "Welcome to your client portal.", time: "2026-12-16 09:00" }
        ]);
    }

    if (!localStorage.getItem("portalClients")) {
        setStoredArray("portalClients", [
            { id: "CL001", name: "Rahul Kumar", email: "rahul@example.com", company: "ABC Technologies", status: "Active" },
            { id: "CL002", name: "Priya Sharma", email: "priya@example.com", company: "XYZ Solutions", status: "Pending" }
        ]);
    }
}

initializeFrontendData();

const savedTheme = localStorage.getItem("portalTheme") || "light";
document.documentElement.dataset.theme = savedTheme;

const sidebar = document.querySelector(".sidebar");
if (sidebar) {
    const themeButton = document.createElement("button");
    themeButton.type = "button";
    themeButton.className = "btn btn-outline-secondary w-100 mt-3";
    themeButton.textContent = savedTheme === "dark" ? "Light Mode" : "Dark Mode";
    themeButton.addEventListener("click", function () {
        const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = theme;
        localStorage.setItem("portalTheme", theme);
        themeButton.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
    });
    sidebar.appendChild(themeButton);
}

const currentUser = JSON.parse(localStorage.getItem("portalCurrentUser") || "null");
if (currentUser) {
    document.querySelectorAll(".navbar span").forEach(function (element) {
        element.textContent = "Welcome, " + (currentUser.name || "Client") + "!";
    });
}

document.querySelectorAll('a[href="logout"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        window.location.href = "logout";
    }, true);
});

const adminClients = getStoredArray("portalClients", []);
const adminProjects = getStoredArray("portalProjects", []);
const adminDocuments = getStoredArray("portalDocuments", []);

const clientsSection = document.querySelector("#clients tbody");
if (clientsSection) {
    clientsSection.innerHTML = adminClients.map(function (client) {
        const badgeClass = client.status === "Active" ? "bg-success" : "bg-warning text-dark";
        return '<tr><td>' + client.id + '</td><td>' + client.name + '</td><td>' + client.email + '</td><td>' + client.company + '</td><td><span class="badge ' + badgeClass + '">' + client.status + '</span></td></tr>';
    }).join("");
}

const projectsSection = document.querySelector("#projects tbody");
if (projectsSection) {
    projectsSection.innerHTML = adminProjects.map(function (project) {
        return '<tr><td>' + project.id + '</td><td>' + project.name + '</td><td>' + project.client + '</td><td>' + project.progress + '%</td><td><span class="badge bg-primary">' + project.status + '</span></td></tr>';
    }).join("");
}

const documentsSection = document.querySelector("#documents tbody");
if (documentsSection) {
    documentsSection.innerHTML = adminDocuments.map(function (documentItem) {
        const badgeClass = documentItem.status === "Approved" ? "bg-success" : "bg-warning text-dark";
        return '<tr><td>' + documentItem.id + '</td><td>' + documentItem.name + '</td><td>' + documentItem.client + '</td><td><span class="badge ' + badgeClass + '">' + documentItem.status + '</span></td></tr>';
    }).join("");
}

const dashboardCards = document.querySelectorAll(".dashboard-card h2");
if (window.location.pathname.endsWith("admin.html") && dashboardCards.length >= 3) {
    dashboardCards[0].textContent = String(adminClients.length).padStart(2, "0");
    dashboardCards[1].textContent = String(adminProjects.filter(function (project) { return project.status === "In Progress"; }).length).padStart(2, "0");
    dashboardCards[2].textContent = String(adminDocuments.filter(function (documentItem) { return documentItem.status !== "Approved"; }).length).padStart(2, "0");
}

const supportList = document.getElementById("ticketList");
if (supportList) {
    const tickets = getStoredArray("portalTickets", []);
    supportList.innerHTML = tickets.map(function (ticket) {
        const badgeClass = ticket.status === "Resolved" ? "bg-success" : "bg-warning text-dark";
        return '<tr><td>#' + ticket.id + '</td><td>' + ticket.subject + '</td><td>' + ticket.category + '</td><td>' + ticket.priority + '</td><td><span class="badge ' + badgeClass + '">' + ticket.status + '</span></td></tr>';
    }).join("");
}

const invoiceList = document.getElementById("invoiceList");
if (invoiceList) {
    const invoices = getStoredArray("portalInvoices", []);
    invoiceList.innerHTML = invoices.map(function (invoice) {
        const badgeClass = invoice.status === "Paid" ? "bg-success" : "bg-warning text-dark";
        return '<tr><td>' + invoice.id + '</td><td>' + invoice.date + '</td><td>$' + invoice.amount.toFixed(2) + '</td><td><span class="badge ' + badgeClass + '">' + invoice.status + '</span></td><td><button type="button" class="btn btn-sm btn-outline-primary" onclick="viewInvoice(\'' + invoice.id + '\')">View</button></td></tr>';
    }).join("");
}

const supportFormLocal = document.getElementById("supportForm");
if (supportFormLocal) {
    supportFormLocal.addEventListener("submit", function () {
        const tickets = getStoredArray("portalTickets", []);
        tickets.push({
            id: "TKT" + String(tickets.length + 1).padStart(3, "0"),
            subject: document.getElementById("ticketSubject").value,
            category: document.getElementById("ticketCategory").value,
            priority: document.getElementById("ticketPriority").value,
            status: "Pending"
        });
        setStoredArray("portalTickets", tickets);
    });
}

const documentFormLocal = document.getElementById("documentForm");
if (documentFormLocal) {
    documentFormLocal.addEventListener("submit", function () {
        const fileInput = document.getElementById("documentFile");
        if (!fileInput.files[0]) return;

        const documents = getStoredArray("portalDocuments", []);
        const file = fileInput.files[0];
        documents.push({ id: "DOC" + String(documents.length + 1).padStart(3, "0"), name: file.name, client: currentUser ? currentUser.name : "Client", status: "Pending" });
        setStoredArray("portalDocuments", documents);
    });
}

const messageFormLocal = document.getElementById("messageForm");
if (messageFormLocal) {
    messageFormLocal.addEventListener("submit", function () {
        const input = document.getElementById("messageInput");
        const text = input.value.trim();
        if (!text) return;

        const messages = getStoredArray("portalMessages", []);
        messages.push({ sender: currentUser ? currentUser.name : "You", text: text, time: new Date().toLocaleString() });
        setStoredArray("portalMessages", messages);
    });
}

const messageListLocal = document.getElementById("messageList");
if (messageListLocal) {
    const messages = getStoredArray("portalMessages", []);
    messageListLocal.innerHTML = messages.map(function (message) {
        return '<div class="alert alert-info"><strong>' + message.sender + ': </strong>' + message.text + '<small class="d-block text-muted">' + message.time + '</small></div>';
    }).join("");
}

const demoUsers = getStoredArray("portalUsers", []);
if (!demoUsers.some(function (user) { return user.email === "admin@clientportal.com"; })) {
    demoUsers.push({ name: "Portal Admin", email: "admin@clientportal.com", phone: "", password: "Admin123!", role: "admin" });
    setStoredArray("portalUsers", demoUsers);
}

// Ensure demo-only listeners do not override server-backed authentication.
window.addEventListener("load", function () {
    ["loginForm", "registerForm"].forEach(function (id) {
        const form = document.getElementById(id);
        if (form) form.replaceWith(form.cloneNode(true));
    });

    document.querySelectorAll('a[href="logout"]').forEach(function (link) {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopImmediatePropagation();
            window.location.href = "logout";
        }, true);
    });
});
