/* PAGE LOAD */
window.onload = function(){
    loadProfile();
    checkSecurityLevel();
};

/* BACK BUTTON */
function goBack(){
    window.location.href = "/dashboard";
}

/* LOGOUT */
function logoutUser(){
    window.location.href = "/logout";
}

/* LOAD PROFILE */
function loadProfile(){
    fetch("/get_settings")
    .then(res => res.json())
    .then(data => {
        if(data && Object.keys(data).length > 0){
            if(document.getElementById("fullName")) document.getElementById("fullName").value = data.full_name || "";
            if(document.getElementById("email")) document.getElementById("email").value = data.email || "";
            if(document.getElementById("phone")) document.getElementById("phone").value = data.phone || "";
            if(document.getElementById("username")) document.getElementById("username").value = data.username || "";
            if(document.getElementById("emailAlerts")) document.getElementById("emailAlerts").checked = data.email_alerts;
            if(document.getElementById("smsAlerts")) document.getElementById("smsAlerts").checked = data.sms_alerts;
            if(document.getElementById("fraudAlerts")) document.getElementById("fraudAlerts").checked = data.fraud_alerts;
            if(document.getElementById("warnings")) document.getElementById("warnings").checked = data.warnings;
            if(document.getElementById("liveMonitoring")) document.getElementById("liveMonitoring").checked = data.live_monitoring;
            if(document.getElementById("autoScan")) document.getElementById("autoScan").checked = data.auto_scan;
            if(document.getElementById("aiNotifications")) document.getElementById("aiNotifications").checked = data.ai_notifications;
            if(document.getElementById("fraudTracking")) document.getElementById("fraudTracking").checked = data.fraud_tracking;
            if(document.getElementById("otpVerification")) document.getElementById("otpVerification").checked = data.otp_verification;
            if(document.getElementById("freezeCard")) document.getElementById("freezeCard").checked = data.freeze_card;
            if(document.getElementById("blockCard")) document.getElementById("blockCard").checked = data.block_card;
            if(document.getElementById("transactionLimit")) document.getElementById("transactionLimit").checked = data.transaction_limit;
            if(document.getElementById("twoStep")) document.getElementById("twoStep").checked = data.two_step;
            if(document.getElementById("loginProtection")) document.getElementById("loginProtection").checked = data.login_protection;
            if(document.getElementById("autoLogout")) document.getElementById("autoLogout").checked = data.auto_logout;
            if(document.getElementById("sessionTimeout")) document.getElementById("sessionTimeout").checked = data.session_timeout;
        }
    });
}

/* PROFILE */
function updateProfile(){
    let fullName = document.getElementById("fullName").value;
    let email = document.getElementById("email").value;
    let phone = document.getElementById("phone").value;
    let username = document.getElementById("username").value;

    localStorage.setItem("fullName", fullName);
    localStorage.setItem("email", email);
    localStorage.setItem("phone", phone);
    localStorage.setItem("username", username);

    fetch("/save_settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            full_name: fullName,
            email: email,
            phone: phone,
            username: username,
            theme: document.getElementById("themeSelect")?.value || "Dark Theme",
            email_alerts: false, sms_alerts: false,
            fraud_alerts: false, warnings: false,
            live_monitoring: false, auto_scan: false,
            ai_notifications: false, fraud_tracking: false,
            otp_verification: false, freeze_card: false,
            block_card: false, transaction_limit: false,
            two_step: false, login_protection: false,
            auto_logout: false, session_timeout: false
        })
    })
    .then(res => res.json())
    .then(data => alert("Profile Updated Successfully"))
    .catch(err => alert("Error saving profile"));
}

/* PASSWORD */
function savePassword(){
    let newPass = document.getElementById("newPassword").value;
    let confirmPass = document.getElementById("confirmPassword").value;

    if(newPass != confirmPass){
        alert("Passwords Do Not Match");
        return;
    }

    fetch("/change_password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ new_password: newPass })
    })
    .then(res => res.json())
    .then(data => alert(data.message))
    .catch(err => alert("Error saving password"));
}

function saveNotifications(){
    fetch("/save_settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            full_name: document.getElementById("fullName")?.value || "",
            email: document.getElementById("email")?.value || "",
            phone: document.getElementById("phone")?.value || "",
            username: document.getElementById("username")?.value || "",
            theme: document.getElementById("themeSelect")?.value || "Dark Theme",
            email_alerts: document.getElementById("emailAlerts")?.checked || false,
            sms_alerts: document.getElementById("smsAlerts")?.checked || false,
            fraud_alerts: document.getElementById("fraudAlerts")?.checked || false,
            warnings: document.getElementById("warnings")?.checked || false,
            live_monitoring: document.getElementById("liveMonitoring")?.checked || false,
            auto_scan: document.getElementById("autoScan")?.checked || false,
            ai_notifications: document.getElementById("aiNotifications")?.checked || false,
            fraud_tracking: document.getElementById("fraudTracking")?.checked || false,
            otp_verification: document.getElementById("otpVerification")?.checked || false,
            freeze_card: document.getElementById("freezeCard")?.checked || false,
            block_card: document.getElementById("blockCard")?.checked || false,
            transaction_limit: document.getElementById("transactionLimit")?.checked || false,
            two_step: document.getElementById("twoStep")?.checked || false,
            login_protection: document.getElementById("loginProtection")?.checked || false,
            auto_logout: document.getElementById("autoLogout")?.checked || false,
            session_timeout: document.getElementById("sessionTimeout")?.checked || false
        })
    })
    .then(res => res.json())
    .then(data => alert("Notifications Saved Successfully"))
    .catch(err => alert("Error saving"));
}


function saveMonitoring(){ saveNotifications(); }

function saveTheme(){
    let theme = document.getElementById("themeSelect").value;
    localStorage.setItem("theme", theme);
    saveNotifications();
}


function saveCardProtection(){ saveNotifications(); }

/* SECURITY */
function saveSecurity(){ saveNotifications(); }

/* SECURITY LEVEL */
function checkSecurityLevel(){
    let prediction = JSON.parse(localStorage.getItem("fraudPrediction"));
    let level = "Low Security";
    let color = "lime";

    if(prediction && prediction.probability >= 70){
        level = "High Security Risk";
        color = "red";
    } else if(prediction && prediction.probability >= 40){
        level = "Medium Security Risk";
        color = "orange";
    }

    let targetEl = document.getElementById("securityLevel");
    if(targetEl) {
        targetEl.innerHTML = level;
        targetEl.style.color = color;
    }
}

/* SAVE ALL SETTINGS */
function saveAllSettings(){
    fetch("/save_settings",{
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({
            full_name: document.getElementById("fullName").value,
            email: document.getElementById("email").value,
            phone: document.getElementById("phone").value,
            username: document.getElementById("username").value,
            theme: document.getElementById("themeSelect").value,
            email_alerts: document.getElementById("emailAlerts").checked,
            sms_alerts: document.getElementById("smsAlerts").checked,
            fraud_alerts: document.getElementById("fraudAlerts").checked,
            warnings: document.getElementById("warnings").checked,
            live_monitoring: document.getElementById("liveMonitoring").checked,
            auto_scan: document.getElementById("autoScan").checked,
            ai_notifications: document.getElementById("aiNotifications").checked,
            fraud_tracking: document.getElementById("fraudTracking").checked,
            otp_verification: document.getElementById("otpVerification").checked,
            freeze_card: document.getElementById("freezeCard").checked,
            block_card: document.getElementById("blockCard").checked,
            transaction_limit: document.getElementById("transactionLimit").checked,
            two_step: document.getElementById("twoStep").checked,
            login_protection: document.getElementById("loginProtection").checked,
            auto_logout: document.getElementById("autoLogout").checked,
            session_timeout: document.getElementById("sessionTimeout").checked
        })
    })
    .then(response => response.json())
    .then(data => { alert(data.message); })
    .catch(err => console.error("Error saving settings:", err));
}

/* RESET SETTINGS */
function resetSettings(){
    localStorage.removeItem("fullName");
    localStorage.removeItem("email");
    localStorage.removeItem("phone");
    localStorage.removeItem("username");
    localStorage.removeItem("theme");
    alert("Settings Reset Successfully");
    location.reload();
}

/* ==========================================
   WORKFLOW A: ACCOUNT DEACTIVATION 
   ========================================== */
function deactivateAccount() {
    if (confirm("Are you sure you want to deactivate your account? An OTP will be sent to your email.")) {
        fetch("/send_deactivate_otp")
            .then(response => response.json())
            .then(data => {
                alert(data.message); 
                const otpBox = document.getElementById("otpBox");
                if (otpBox) {
                    otpBox.style.setProperty("display", "flex", "important");
                }
            })
            .catch(err => console.error("Error sending OTP:", err));
    }
}

function closeOtpModal() {
    const otpBox = document.getElementById("otpBox");
    if (otpBox) {
        otpBox.style.setProperty("display", "none", "important");
        const otpInput = document.getElementById("deactivateOtp");
        if(otpInput) otpInput.value = "";
    }
}

function verifyDeactivateOTP() {
    const otpInput = document.getElementById("deactivateOtp");
    if (!otpInput) return;
    const otpValue = otpInput.value.trim();

    if (!otpValue) {
        alert("Please enter the OTP");
        return;
    }

    fetch("/verify_deactivate_otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: otpValue })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.status === "success") {
            window.location.href = "/logout"; 
        }
    })
    .catch(err => console.error("Error verifying OTP:", err));
}

/* ==========================================
   WORKFLOW B: PERMANENT ACCOUNT DELETION
   ========================================== */
function deleteAccount() {
    if (confirm("FINAL WARNING: Are you sure you want to PERMANENTLY DELETE your account? This will send a critical deletion OTP.")) {
        fetch("/send_delete_otp") // Backend ka OTP sending trigger route
            .then(response => response.json())
            .then(data => {
                alert(data.message);
                const deleteBox = document.getElementById("deleteBox");
                if (deleteBox) {
                    deleteBox.style.setProperty("display", "flex", "important"); // Opens Red Popup
                }
            })
            .catch(err => console.error("Error trigger deletion OTP:", err));
    }
}

function closeDeleteModal() {
    const deleteBox = document.getElementById("deleteBox");
    if (deleteBox) {
        deleteBox.style.setProperty("display", "none", "important");
        const deleteOtpInput = document.getElementById("deleteOtp");
        if(deleteOtpInput) deleteOtpInput.value = "";
    }
}

function verifyDeleteOTP() {
    const otpInput = document.getElementById("deleteOtp");
    if (!otpInput) return;
    const otpValue = otpInput.value.trim();

    if (!otpValue) {
        alert("Please enter the deletion OTP code.");
        return;
    }

    fetch("/verify_delete_otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: otpValue })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.status === "success") {
            // Success hone par direct clean route / or login standard standard landing
            window.location.href = "/"; 
        }
    })
    .catch(err => console.error("Error executing permanent wipe:", err));
}

/* MAP GLOBAL HOOKS */
window.deactivateAccount = deactivateAccount;
window.closeOtpModal = closeOtpModal;
window.verifyDeactivateOTP = verifyDeactivateOTP;
window.deleteAccount = deleteAccount;
window.closeDeleteModal = closeDeleteModal;
window.verifyDeleteOTP = verifyDeleteOTP;
window.goBack = goBack;
window.logoutUser = logoutUser;