
let cases = JSON.parse(localStorage.getItem("legalCases")) || [];

function saveData() {
    localStorage.setItem("legalCases", JSON.stringify(cases));
}

function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(sectionId).classList.remove("hidden");

    document.querySelectorAll(".sidebar a").forEach(link => {
        link.classList.remove("active");
    });

    const activeLink = document.querySelector(
        `.sidebar a[onclick="showSection('${sectionId}')"]`
    );

    if (activeLink) activeLink.classList.add("active");

    if (sectionId === "addCase") {
        document.getElementById("caseNo").focus();
    }

    renderAll();
}

function updateDashboard() {
    document.getElementById("totalCases").textContent = cases.length;

    document.getElementById("activeCases").textContent =
        cases.filter(c => c.status === "Active").length;

    document.getElementById("pendingCases").textContent =
        cases.filter(c => c.status === "Pending").length;

    document.getElementById("completedCases").textContent =
        cases.filter(c => c.status === "Completed").length;

    const recent = [...cases].reverse().slice(0, 5);

    document.getElementById("recentTable").innerHTML =
        recent.length ? recent.map(c => `
            <tr>
                <td>${escapeHTML(c.caseNo)}</td>
                <td>${escapeHTML(c.caseTitle)}</td>
                <td>${escapeHTML(c.client)}</td>
                <td><span class="status ${c.status}">${c.status}</span></td>
                <td>${c.hearingDate || "Not Scheduled"}</td>
            </tr>
        `).join("") :
        `<tr><td colspan="5">No cases registered yet.</td></tr>`;
}

function renderCases() {
    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const filtered = cases.filter(c =>
        [c.caseNo, c.caseTitle, c.client, c.lawyer]
        .some(value => value.toLowerCase().includes(search))
    );

    document.getElementById("caseTable").innerHTML =
        filtered.length ? filtered.map(c => `
            <tr>
                <td>${escapeHTML(c.caseNo)}</td>
                <td>${escapeHTML(c.caseTitle)}</td>
                <td>${escapeHTML(c.client)}</td>
                <td>${escapeHTML(c.lawyer)}</td>
                <td><span class="status ${c.status}">${c.status}</span></td>
                <td>${c.hearingDate || "Not Scheduled"}</td>
                <td>
                    <button class="edit"
                        onclick="editCase('${c.id}')">Edit</button>
                    <button class="delete"
                        onclick="deleteCase('${c.id}')">Delete</button>
                </td>
            </tr>
        `).join("") :
        `<tr><td colspan="7">No matching cases found.</td></tr>`;
}

function renderHearings() {
    const today = new Date().toISOString().slice(0, 10);

    const upcoming = cases
        .filter(c => c.hearingDate && c.hearingDate >= today)
        .sort((a, b) => a.hearingDate.localeCompare(b.hearingDate));

    document.getElementById("hearingTable").innerHTML =
        upcoming.length ? upcoming.map(c => `
            <tr>
                <td>${escapeHTML(c.caseNo)}</td>
                <td>${escapeHTML(c.caseTitle)}</td>
                <td>${escapeHTML(c.client)}</td>
                <td>${c.hearingDate}</td>
                <td>${escapeHTML(c.status)}</td>
            </tr>
        `).join("") :
        `<tr><td colspan="5">No upcoming hearings.</td></tr>`;
}

function renderAll() {
    updateDashboard();
    renderCases();
    renderHearings();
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

document.getElementById("caseForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("editId").value;

    const caseData = {
        id: id || crypto.randomUUID(),
        caseNo: document.getElementById("caseNo").value.trim(),
        caseTitle: document.getElementById("caseTitle").value.trim(),
        client: document.getElementById("client").value.trim(),
        lawyer: document.getElementById("lawyer").value.trim(),
        caseType: document.getElementById("caseType").value,
        status: document.getElementById("status").value,
        filingDate: document.getElementById("filingDate").value,
        hearingDate: document.getElementById("hearingDate").value,
        description: document.getElementById("description").value.trim()
    };

    if (!caseData.caseNo || !caseData.caseTitle ||
        !caseData.client || !caseData.lawyer) {
        alert("Please fill all required fields.");
        return;
    }

    const duplicate = cases.some(c =>
        c.caseNo.toLowerCase() === caseData.caseNo.toLowerCase()
        && c.id !== id
    );

    if (duplicate) {
        alert("This case number already exists!");
        return;
    }

    if (id) {
        cases = cases.map(c => c.id === id ? caseData : c);
        alert("Case updated successfully!");
    } else {
        cases.push(caseData);
        alert("New case registered successfully!");
    }

    saveData();
    resetForm();
    showSection("cases");
});

function editCase(id) {
    const c = cases.find(item => item.id === id);

    if (!c) return;

    document.getElementById("editId").value = c.id;
    document.getElementById("caseNo").value = c.caseNo;
    document.getElementById("caseTitle").value = c.caseTitle;
    document.getElementById("client").value = c.client;
    document.getElementById("lawyer").value = c.lawyer;
    document.getElementById("caseType").value = c.caseType;
    document.getElementById("status").value = c.status;
    document.getElementById("filingDate").value = c.filingDate;
    document.getElementById("hearingDate").value = c.hearingDate;
    document.getElementById("description").value = c.description;

    document.getElementById("formHeading").textContent = "Update Legal Case";
    document.getElementById("saveButton").textContent = "Update Case";

    showSection("addCase");
}

function deleteCase(id) {
    if (confirm("Are you sure you want to delete this case?")) {
        cases = cases.filter(c => c.id !== id);
        saveData();
        renderAll();
        alert("Case deleted successfully!");
    }
}

function resetForm() {
    document.getElementById("caseForm").reset();
    document.getElementById("editId").value = "";
    document.getElementById("formHeading").textContent =
        "Register New Legal Case";
    document.getElementById("saveButton").textContent = "Save Case";
}

renderAll();
