console.log("Client Portal frontend loaded");

async function api(path, options) {
    const response = await fetch(path, options);
    if (!response.ok) throw new Error("Request failed");
    return response.json();
}

function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value == null ? "" : String(value);
    return element.innerHTML;
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    const params = new URLSearchParams(window.location.search);
    const messages = {missing:"Please enter both email and password.",invalid:"Invalid email or password.",server:"Login is temporarily unavailable.",auth:"Please log in to access that page.",registered:"Registration successful. You can now log in."};
    const state=params.get("error")||params.get("registered");
    if(state) loginForm.insertAdjacentHTML("beforebegin","<div class='alert "+(params.get("registered")?"alert-success":"alert-danger")+" mt-3'>"+messages[state]+'</div>');
}

const registerForm=document.getElementById("registerForm");
if(registerForm){
    const params=new URLSearchParams(window.location.search);
    if(params.get("error")=== "duplicate") registerForm.insertAdjacentHTML("beforebegin","<div class='alert alert-danger mt-3'>This email is already registered.</div>");
    if(params.get("error")=== "invalid") registerForm.insertAdjacentHTML("beforebegin","<div class='alert alert-danger mt-3'>Please check your details and password.</div>");
    if(params.get("error")=== "server") registerForm.insertAdjacentHTML("beforebegin","<div class='alert alert-danger mt-3'>Registration is temporarily unavailable.</div>");
}

const confirmPassword=document.getElementById("confirmPassword");
const registerPassword=document.getElementById("registerPassword");
if(registerPassword&&confirmPassword){
    const validate=()=>confirmPassword.setCustomValidity(confirmPassword.value!==registerPassword.value?"Passwords must match.":"");
    registerPassword.addEventListener("input",validate);
    confirmPassword.addEventListener("input",validate);
}

async function loadProfile(){
    const form=document.getElementById("profileForm"); if(!form)return;
    try{const p=await api("api/profile");document.getElementById("profileName").value=p.name||"";document.getElementById("profileEmail").value=p.email||"";document.getElementById("profilePhone").value=p.phone||"";document.getElementById("companyName").value=p.company||"";document.getElementById("profileAddress").value=p.address||"";}catch(e){document.getElementById("profileMessage").innerHTML="<div class='alert alert-danger'>Unable to load profile.</div>";}
    form.addEventListener("submit",async e=>{e.preventEventDefault=undefined;e.preventDefault();const body=new URLSearchParams({name:document.getElementById("profileName").value,phone:document.getElementById("profilePhone").value,company:document.getElementById("companyName").value,address:document.getElementById("profileAddress").value});try{await api("api/profile",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});document.getElementById("profileMessage").innerHTML="<div class='alert alert-success'>Profile saved successfully!</div>";}catch(error){document.getElementById("profileMessage").innerHTML="<div class='alert alert-danger'>Unable to save profile.</div>";}});
}

async function loadProjects(){const body=document.getElementById("projectList");if(!body)return;try{const items=await api("api/projects");body.innerHTML=items.map(p=>{const status=escapeHtml(p.status||"Pending");const progress=Math.max(0,Math.min(100,Number(p.progress)||0));const badge=progress>=100?"bg-success":"bg-primary";return `<div class="dashboard-card mb-4"><div class="d-flex justify-content-between flex-wrap"><div><h5>${escapeHtml(p.name)}</h5><p class="text-muted">Project ID: PR${String(p.id).padStart(3,"0")}</p></div><span class="badge ${badge}">${status}</span></div><p>Project Progress</p><div class="progress mb-3"><div class="progress-bar" style="width:${progress}%">${progress}%</div></div><div class="row"><div class="col-md-6"><p><strong>Start Date:</strong> ${escapeHtml(p.startDate||"Not set")}</p></div><div class="col-md-6"><p><strong>Deadline:</strong> ${escapeHtml(p.endDate||"Not set")}</p></div></div><h6>Deliverables</h6><p>${escapeHtml(p.description||"No details provided")}</p></div>`;}).join("")||"<div class='dashboard-card'>No projects found.</div>";}catch(e){body.innerHTML="<div class='dashboard-card'>Unable to load projects.</div>";}}

async function loadDocuments(){const body=document.getElementById("documentList");if(!body)return;try{const items=await api("api/documents");body.innerHTML=items.map(d=>`<tr><td>${escapeHtml(d.name)}</td><td>Document</td><td><span class="badge bg-success">Available</span></td><td><a class="btn btn-sm btn-outline-primary" href="documents/download?id=${d.id}">Download</a></td></tr>`).join("")||"<tr><td colspan='4' class='text-muted'>No documents found</td></tr>";}catch(e){body.innerHTML="<tr><td colspan='4'>Unable to load documents.</td></tr>";}}

async function loadInvoices(){const body=document.getElementById("invoiceList");if(!body)return;try{const items=await api("api/invoices");let paid=0,pending=0;body.innerHTML=items.map(i=>{const amount=Number(i.amount)||0;const status=String(i.status||"Unpaid");if(status.toLowerCase()==="paid")paid++;else pending+=amount;return `<tr><td>${escapeHtml(i.number)}</td><td>—</td><td>${escapeHtml(i.invoiceDate||"")}</td><td>${escapeHtml(i.dueDate||"")}</td><td>$${amount.toFixed(2)}</td><td><span class="badge ${status.toLowerCase()==="paid"?"bg-success":"bg-warning text-dark"}">${escapeHtml(status)}</span></td><td><button type="button" class="btn btn-sm btn-outline-primary" data-invoice="${escapeHtml(i.number)}">View</button></td></tr>`;}).join("")||"<tr><td colspan='7' class='text-muted'>No invoices found</td></tr>";const total=document.getElementById("totalInvoices");const paidEl=document.getElementById("paidInvoices");const pendingEl=document.getElementById("pendingAmount");if(total)total.textContent=String(items.length).padStart(2,"0");if(paidEl)paidEl.textContent=String(paid).padStart(2,"0");if(pendingEl)pendingEl.textContent="$"+pending.toFixed(2);body.querySelectorAll("[data-invoice]").forEach(button=>button.addEventListener("click",()=>{const message=document.getElementById("invoiceMessage");if(message)message.textContent="Selected invoice: "+button.dataset.invoice;}));}catch(e){body.innerHTML="<tr><td colspan='7'>Unable to load invoices.</td></tr>";}}

async function loadTickets(){const body=document.getElementById("ticketList");if(!body)return;try{const items=await api("api/tickets");body.innerHTML=items.map(t=>`<tr><td>#TKT${String(t.id).padStart(3,"0")}</td><td>${escapeHtml(t.subject)}</td><td>${escapeHtml(t.category)}</td><td>${escapeHtml(t.priority)}</td><td><span class="badge ${t.status.toLowerCase()==="resolved"?"bg-success":"bg-warning text-dark"}">${escapeHtml(t.status)}</span></td></tr>`).join("")||"<tr><td colspan='5' class='text-muted'>No tickets found</td></tr>";}catch(e){body.innerHTML="<tr><td colspan='5'>Unable to load tickets.</td></tr>";}}

async function loadMessages(){const list=document.getElementById("messageList");if(!list)return;try{const items=await api("api/messages");list.innerHTML=items.map(m=>`<div class="alert alert-info"><strong>${escapeHtml(m.sender)}:</strong> ${escapeHtml(m.message)}<small class="d-block text-muted">${escapeHtml(m.sentAt||"")}</small></div>`).join("")||"<div class='text-muted'>No messages yet.</div>";}catch(e){list.innerHTML="<div class='alert alert-danger'>Unable to load messages.</div>";}}

async function loadDashboard(){if(!document.querySelector(".dashboard-card h2")||window.location.pathname.endsWith("admin.html"))return;try{const d=await api("api/dashboard");const cards=document.querySelectorAll(".dashboard-card h2");if(cards[0])cards[0].textContent=String(d.projects).padStart(2,"0");if(cards[1])cards[1].textContent=String(d.activeProjects).padStart(2,"0");if(cards[2])cards[2].textContent=String(d.pendingInvoices).padStart(2,"0");const activity=document.getElementById("recentActivity");if(activity){const [projects,tickets,documents]=await Promise.all([api("api/projects"),api("api/tickets"),api("api/documents")]);const items=[];if(projects[0])items.push(`${escapeHtml(projects[0].name)} - ${escapeHtml(projects[0].status)}`);if(documents[0])items.push(`Document uploaded: ${escapeHtml(documents[0].name)}`);if(tickets[0])items.push(`Support ticket: ${escapeHtml(tickets[0].subject)} (${escapeHtml(tickets[0].status)})`);activity.innerHTML="<h5>Recent Activity</h5>"+(items.length?items.map(item=>`<p>${item}</p>`).join(""):"<p>No recent activity.</p>");}}catch(e){}}

async function loadAdmin(){if(!window.location.pathname.endsWith("admin.html"))return;try{const s=await api("api/admin/summary");const cards=document.querySelectorAll(".dashboard-card h2");if(cards[0])cards[0].textContent=s.clients;if(cards[1])cards[1].textContent=s.activeProjects;if(cards[2])cards[2].textContent=s.documents;const clients=await api("api/admin/clients");const clientsBody=document.querySelector("#clients tbody");if(clientsBody)clientsBody.innerHTML=clients.map(c=>`<tr><td>CL${String(c.id).padStart(3,"0")}</td><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.email)}</td><td>${escapeHtml(c.company)}</td><td><span class="badge bg-success">${escapeHtml(c.status)}</span></td></tr>`).join("");const projects=await api("api/admin/projects");const projectsBody=document.querySelector("#projects tbody");if(projectsBody)projectsBody.innerHTML=projects.map(p=>`<tr><td>PR${String(p.id).padStart(3,"0")}</td><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.client)}</td><td>${p.progress}%</td><td><span class="badge bg-primary">${escapeHtml(p.status)}</span></td></tr>`).join("");const documents=await api("api/admin/documents");const documentsBody=document.querySelector("#documents tbody");if(documentsBody)documentsBody.innerHTML=documents.map(d=>`<tr><td>DOC${String(d.id).padStart(3,"0")}</td><td>${escapeHtml(d.name)}</td><td>${escapeHtml(d.client)}</td><td><span class="badge bg-success">Available</span></td></tr>`).join("");const tickets=await api("api/admin/tickets");const ticketBody=document.getElementById("adminTicketList");if(ticketBody)ticketBody.innerHTML=tickets.map(t=>`<tr><td>TKT${String(t.id).padStart(3,"0")}</td><td>${escapeHtml(t.subject)}</td><td>${escapeHtml(t.client)}</td><td>${escapeHtml(t.category)}</td><td>${escapeHtml(t.priority)}</td><td><span class="badge ${String(t.status).toLowerCase()==="resolved"?"bg-success":"bg-warning text-dark"}">${escapeHtml(t.status)}</span></td></tr>`).join("");const invoices=await api("api/admin/invoices");const invoiceBody=document.getElementById("adminInvoiceList");if(invoiceBody)invoiceBody.innerHTML=invoices.map(i=>`<tr><td>INV${String(i.id).padStart(3,"0")}</td><td>${escapeHtml(i.number)}</td><td>${escapeHtml(i.client)}</td><td>$${Number(i.amount).toFixed(2)}</td><td><span class="badge ${String(i.status).toLowerCase()==="paid"?"bg-success":"bg-warning text-dark"}">${escapeHtml(i.status)}</span></td></tr>`).join("");}catch(e){}}

const supportForm=document.getElementById("supportForm");if(supportForm) supportForm.addEventListener("submit",async e=>{e.preventDefault();const body=new URLSearchParams({subject:document.getElementById("ticketSubject").value,category:document.getElementById("ticketCategory").value,priority:document.getElementById("ticketPriority").value,description:document.getElementById("ticketDescription").value});try{await api("api/tickets",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});document.getElementById("ticketMessage").innerHTML="<div class='alert alert-success'>Ticket submitted successfully!</div>";supportForm.reset();loadTickets();}catch(error){document.getElementById("ticketMessage").innerHTML="<div class='alert alert-danger'>Unable to submit ticket.</div>";}});

const documentForm=document.getElementById("documentForm");if(documentForm){documentForm.action="documents/upload";documentForm.method="post";documentForm.enctype="multipart/form-data";}

const messageForm=document.getElementById("messageForm");if(messageForm) messageForm.addEventListener("submit",async e=>{e.preventDefault();const input=document.getElementById("messageInput");const body=new URLSearchParams({message:input.value});try{await api("api/messages",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});input.value="";document.getElementById("messageStatus").textContent="Message sent successfully!";loadMessages();}catch(error){document.getElementById("messageStatus").textContent="Unable to send message.";}});

loadProfile();loadProjects();loadDocuments();loadInvoices();loadTickets();loadMessages();loadDashboard();loadAdmin();
