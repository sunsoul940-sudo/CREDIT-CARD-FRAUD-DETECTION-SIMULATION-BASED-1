/* PAGE LOAD */

window.onload = function(){

loadMoreData();

};

/* LOAD DATA */

function loadMoreData(){

fetch("/get_more_data")

.then(response => response.json())

.then(data => {

document.getElementById(
"aiStatus"
).innerHTML =
data.ai_status;

document.getElementById(
"fraudCount"
).innerHTML =
data.fraud_count;

document.getElementById(
"riskScore"
).innerHTML =
data.risk_score + "%";

document.getElementById(
"activityText"
).innerHTML =
data.activity_text;

document.getElementById(
"securityStatus"
).innerHTML =
data.security_status;

});

}

/* BACK */

function goBack(){

window.location.href = "/home";

}

/* LOGOUT */

function logoutUser(){

alert("Logout Successfully");

window.location.href = "/";

}
/* DOCUMENTATION */

function showDocumentation(){
    alert(
"📋 SYSTEM DOCUMENTATION\n\n" +
"1. Add Card — Save your credit card\n" +
"2. Transaction — Generate & save transactions\n" +
"3. AI Detection — AI analyzes fraud automatically\n" +
"4. Fraud Prediction — Final fraud report\n" +
"5. Risk Score — Transaction risk level\n" +
"6. Fraud Alert — View & manage alerts\n" +
"7. Analytics — View fraud statistics\n" +
"8. Settings — Manage account & notifications\n\n" +
"For support: frauddetectionfyp@gmail.com"
    );
}

/* CONTACT */
function contactSupport(){
    alert("Contact Support:\nEmail: frauddetectionfyp@gmail.com\nFor fraud related issues contact immediately.");
}

/* LOGS */

function viewLogs(){
    fetch("/get_fraud_alerts")
    .then(res => res.json())
    .then(data => {
        if(data && data.length > 0){
            let log = "System Logs\n\n";
            data.slice(0,3).forEach(item => {
                log += `Transaction: ${item.transactionId}\nAmount: Rs. ${item.amount}\nLocation: ${item.location}\nStatus: ${item.status}\n\n`;
            });
            alert(log);
        } else {
            alert("No System Logs Found");
        }
    });
}

/* SECURITY */
function checkSecurity(){
    fetch("/get_more_data")
    .then(res => res.json())
    .then(data => {
        alert("Security Status: " + data.security_status + "\nFraud Alerts: " + data.fraud_count + "\nRisk Score: " + data.risk_score + "%");
    });
}

/* VERSION */

function showVersionInfo(){

alert(
"AI Fraud Detection System\nVersion 1.0.0"
);

}

/* ACTIVITY */

function openActivity(){
    window.location.href = "/dashboard/fraud_alert";
}

/* CALCULATOR */

function openCalculator(){

alert(
"Calculator Opened"
);

}

/* REPORTS */

function openReports(){
    window.location.href = "/dashboard/dashboard_analytics";
}

/* GUIDE */

function openFraudGuide(){

alert(
"Fraud Prevention Guide Opened"
);

}

/* PRINT */

function printSystemReport(){

window.print();

}