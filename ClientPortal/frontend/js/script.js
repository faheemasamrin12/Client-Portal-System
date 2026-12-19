
console.log("Client Portal System Started Successfully!");


// ===================================
// 1. CLIENT REGISTRATION & LOGIN
// ===================================
// These forms now submit directly to Java Servlets.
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
