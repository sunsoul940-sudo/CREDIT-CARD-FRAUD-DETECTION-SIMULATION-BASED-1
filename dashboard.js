/* ========================================================
   DYNAMIC SINGLE PAGE ROUTING AND URL ADDRESS CONTROLLER
   ======================================================== */
function openPage(page) {
    // 1. Manage Active Class CSS highlighting on sidebar elements
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    let activeMenuTarget = document.getElementById(`menu-${page}`) || document.getElementById(`${page}Menu`);
    if(activeMenuTarget) {
        activeMenuTarget.classList.add('active');
    }

    // 2. Routing Logic Toggle Window Content Boxes
    if (page === 'home') {
        document.getElementById("pageContent").style.display = "none";
        document.getElementById("dashboardContent").style.display = "block";
        document.getElementById("pageContent").innerHTML = ""; 

        window.history.pushState({ page: "home" }, null, "/dashboard");
        loadDashboard();
    } else {
        document.getElementById("dashboardContent").style.display = "none";
        document.getElementById("pageContent").style.display = "block";

        fetch("/" + page)
        .then(response => response.text())
        .then(data => {
            document.getElementById("pageContent").innerHTML = data;
            window.history.pushState({ page: page }, null, "/dashboard/" + page);
let scripts = document.getElementById("pageContent").querySelectorAll("script");

scripts.forEach(oldScript => {

    if(oldScript.src){

        let existingScript = document.querySelector(
            `script[src="${oldScript.src}"]`
        );

        if(!existingScript){

            let newScript = document.createElement("script");
            newScript.src = oldScript.src;

            document.body.appendChild(newScript);
        }

    } else {

        let newScript = document.createElement("script");
        newScript.text = oldScript.innerHTML;

        document.body.appendChild(newScript);
    }

});
        })
        .catch(err => {
            console.error("Error loading dynamic view route.", err);
            document.getElementById("pageContent").innerHTML = `<h2>⚠️ Module Resource Error</h2><p>Failed to initialize view route: /${page}</p>`;
        });
    }
}

window.addEventListener('popstate', function(event) {
    if (event.state && event.state.page) {
        openPage(event.state.page);
    } else {
        openPage('home');
    }
});

/* ========================================================
   INITIAL RUNTIME SYSTEM RUN OPERATIONS
   ======================================================== */
window.onload = function(){

    loadProfile();
    startClock();

    let systemPathname = window.location.pathname;

    if(
        systemPathname.startsWith("/dashboard/")
        &&
        systemPathname !== "/dashboard"
    ){

        let featureTargetModule =
        systemPathname.replace(
            "/dashboard/",
            ""
        );

        openPage(featureTargetModule);

    }else{

        loadDashboard();

    }
};
/* ========================================================
   CLOCK CONTROL UTILITY
   ======================================================== */
function startClock(){
    setInterval(function(){
        let now = new Date();
        let clockContainer = document.getElementById("liveClock");
        if(clockContainer) {
            clockContainer.innerHTML = now.toLocaleString();
        }
    }, 1000);
}

/* ========================================================
   USER PROFILE MANAGEMENT HANDLERS
   ======================================================== */
function loadProfile(){
    let savedImage = localStorage.getItem("profileImage");
    if(savedImage){
        let profileImgEl = document.getElementById("profileImage");
        if(profileImgEl) { profileImgEl.src = savedImage; }
    }
    
    let savedUsername = localStorage.getItem("dashboardUsername");
    if(savedUsername){
        let profileNameEl = document.getElementById("profileName");
        if(profileNameEl) { profileNameEl.innerHTML = savedUsername; }
    }
}

function openProfileModal(){
    document.getElementById("profileModal").style.display = "block";
}

function closeProfileModal(){
    document.getElementById("profileModal").style.display = "none";
}

function saveProfile(){
    let username = document.getElementById("newUsername").value;
    let imageFile = document.getElementById("newProfileImage").files[0];

    if(username.trim() !== ""){
        localStorage.setItem("dashboardUsername", username);
        document.getElementById("profileName").innerHTML = username;
    }

    if(imageFile){
        let reader = new FileReader();
        reader.onload = function(e){
            localStorage.setItem("profileImage", e.target.result);
            document.getElementById("profileImage").src = e.target.result;
        };
        reader.readAsDataURL(imageFile);
    }

    alert("Profile Updated Successfully");
    closeProfileModal();
}

/* ========================================================
   TELEMETRY DATA INTERACTION LAYER (FLASK CORE SYNC)
   ======================================================= */
function loadDashboard(){
    let tableBody = document.getElementById("tableBody");
    if(!tableBody) return;
    
    fetch("/get_dashboard_transactions")
    .then(response => {
        if(!response.ok) throw new Error("Network response was not ok");
        return response.json();
    })
    .then(transactions => {
        if (!transactions || transactions.length === 0) {
            resetDashboardUIElements();
            return;
        }

        tableBody.innerHTML = "";
        document.getElementById("totalTransaction").innerHTML = transactions.length;

        let fraudCounter = 0;
        let risk = 0;

        transactions.forEach(function(item){
            let status = "Safe";
            let statusClass = "safe";

            if(Number(item.amount) >= 50000){
                status = "Fraud";
                statusClass = "fraud";
                fraudCounter++;
                risk = Math.max(risk, 85);
            } else if(Number(item.amount) >= 25000){
                status = "Suspicious";
                statusClass = "medium";
                fraudCounter++;
                risk = Math.max(risk, 55);
            }

            tableBody.innerHTML += `
                <tr>
                    <td>${item.name || 'Customer'}</td>
                    <td>**** ${item.card || item.card_number || '8785'}</td>
                    <td>${item.cardType || item.card_type || 'Visa'}</td>
                    <td>Rs. ${item.amount}</td>
                    <td>${item.location}</td>
                    <td class="${statusClass}">${status}</td>
                </tr>
            `;
        });

        document.getElementById("fraudCount").innerHTML = fraudCounter;
        document.getElementById("riskScore").innerHTML = risk + "%";

        updateRiskLevelUI(risk);
        updateAlertBoxUI(fraudCounter);
    })
    .catch(err => {
        console.error("Dashboard data fetch error:", err);
        resetDashboardUIElements();
    });
}

function resetDashboardUIElements() {
    document.getElementById("tableBody").innerHTML = "";
    document.getElementById("totalTransaction").innerHTML = "0";
    document.getElementById("fraudCount").innerHTML = "0";
    document.getElementById("riskScore").innerHTML = "0%";
    
    let riskLevelElement = document.getElementById("riskLevel");
    if(riskLevelElement) {
        riskLevelElement.innerHTML = "NO RISK";
        riskLevelElement.style.color = "lime";
    }
    
    let alertBoxElement = document.getElementById("fraudAlertBox");
    if(alertBoxElement) {
        alertBoxElement.innerHTML = "✅ System Secure No Fraud Activity";
        alertBoxElement.style.border = "none";
        alertBoxElement.style.color = "#00ffcc";
    }
}

function updateRiskLevelUI(risk) {
    let riskLevelElement = document.getElementById("riskLevel");
    if(risk >= 80){
        riskLevelElement.innerHTML = "HIGH RISK";
        riskLevelElement.style.color = "red";
    } else if(risk >= 50){
        riskLevelElement.innerHTML = "MEDIUM RISK";
        riskLevelElement.style.color = "yellow";
    } else {
        riskLevelElement.innerHTML = "LOW RISK";
        riskLevelElement.style.color = "lime";
    }
}

function updateAlertBoxUI(fraudCounter) {
    let alertBoxElement = document.getElementById("fraudAlertBox");
    if(fraudCounter > 0){
        alertBoxElement.innerHTML = "⚠ Fraud Transaction Detected";
        alertBoxElement.style.border = "2px solid red";
        alertBoxElement.style.color = "red";
    } else {
        alertBoxElement.innerHTML = "✅ System Secure No Fraud Activity";
        alertBoxElement.style.border = "none";
        alertBoxElement.style.color = "#00ffcc";
    }
}

/* ========================================================
   CORE OPERATIONS ACTION HANDLERS (DASHBOARD BOX BUTTONS)
   ======================================================== */
function showTransactions() {
    document.getElementById("transactionTable").style.display = "block";
    loadDashboard();
}

function showFraudTransactions() {
    showTransactions();
}

function addDemoTransaction() {
    fetch("/add_demo_transaction", { method: "POST" })
    .then(res => {
        if(res.status === 404) {
            alert("Error 404: Flask server par '/add_demo_transaction' route nahi mila! Please app.py check karein.");
            return;
        }
        return res.json();
    })
    .then(data => {
        if(data) {
            alert(data.message || "Demo Transaction Simulated Successfully");
            loadDashboard();
        }
    })
    .catch(() => alert("Error dispatching simulation payload telemetry stream."));
}

function clearTransactions() {
    if(confirm("Are you sure you want to completely clear all transactions logs and metrics values?")) {
        fetch("/clear_dashboard_transactions", { method: "POST" })
        .then(res => {
            if(res.status === 404) {
                alert("Error 404: Flask server par '/clear_dashboard_transactions' route nahi mila! Please app.py check karein.");
                return;
            }
            return res.json();
        })
        .then(data => {
            alert(data.message || "Data Core Purged Successfully");
            resetDashboardUIElements();
        })
        .catch(() => alert("Server data erasure protocol failure."));
    }
}

function logoutUser() {
    window.location.href = "/logout";
}