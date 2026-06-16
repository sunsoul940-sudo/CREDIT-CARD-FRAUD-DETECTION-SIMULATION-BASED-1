function initializeFraudAlert() {

loadFraudAlert();

loadNotificationTable();

}

function loadNotificationTable() {

fetch("/get_notifications")

.then(response => response.json())

.then(data => {

    let tableBody =
    document.getElementById(
    "notificationTable"
    );

    if(!tableBody) return;

    tableBody.innerHTML = "";

    let highRiskCount = 0;

    data.forEach(item => {

        if(
            item.message &&
            item.message.includes("High Risk")
        ){
            highRiskCount++;
        }

        tableBody.innerHTML += `

        <tr>

            <td>
            ${item.transaction_id}
            </td>

            <td>
            ${item.title}
            </td>

            <td>
            ${item.message}
            </td>

            <td>
            ${item.status}
            </td>

        </tr>

        `;

    });

    document.getElementById(
    "totalAlerts"
    ).innerHTML = data.length;

    document.getElementById(
    "highRiskCount"
    ).innerHTML = highRiskCount;

})

.catch(error => {

    console.log(
    "Notification Error:",
    error
    );

});


}



/* LOAD ALERT (DATABASE DATA) */
function loadFraudAlert() {

    fetch("/get_latest_fraud_alert")
    .then(response => response.json())
    .then(alertData => {

        console.log("Latest Alert:", alertData);

        if (!alertData || Object.keys(alertData).length === 0) {

            document.getElementById("alertHeading").innerHTML =
            "No Fraud Alert Found";

            document.getElementById("alertMessage").innerHTML =
            "AI Monitoring Transactions";

            return;
        }

        document.getElementById("txnID").innerHTML =
        alertData.transaction_id || "-";

        document.getElementById("cardNumber").innerHTML =
        alertData.card_number || "-";

        document.getElementById("cardType").innerHTML =
        alertData.card_type || "-";

        document.getElementById("amount").innerHTML =
        "Rs. " + alertData.amount;

        document.getElementById("location").innerHTML =
        alertData.location || "-";

        document.getElementById("time").innerHTML =
        alertData.alert_time || "-";

        document.getElementById("probability").innerHTML =
        alertData.fraud_probability + "%";

        document.getElementById("riskLevel").innerHTML =
        alertData.risk_level || "-";

        document.getElementById("status").innerHTML =
        alertData.status || "-";

        document.getElementById("recommendation").innerHTML =
        alertData.recommendation || "-";

    })
    .catch(error => {
        console.error("Fraud Alert Error:", error);
    });

}

function loadNotificationTable() {

    fetch("/get_notifications")

    .then(response => response.json())

    .then(data => {

        let tableBody =
        document.getElementById(
        "notificationTable"
        );

        if(!tableBody) return;

        tableBody.innerHTML = "";

        data.forEach(item => {

            tableBody.innerHTML += `

            <tr>

                <td>
                ${item.transaction_id}
                </td>

                <td>
                ${item.title}
                </td>

                <td>
                ${item.message}
                </td>

                <td>
                ${item.status}
                </td>

            </tr>

            `;

        });

    });

}

/* SMS / EMAIL / ACTIONS (KEEPING LOGIC SAME) */
function autoSMS() {
    let count = parseInt(localStorage.getItem("smsCounter")) || 0;
    count++;
    localStorage.setItem("smsCounter", count);
    document.getElementById("smsCount").innerHTML = count;
    document.getElementById("smsStatus").innerHTML = "SMS Alert Sent";
}

function autoEmail() {
    document.getElementById("emailStatus").innerHTML = "Email Alert Sent";
}

function sendSMS() { autoSMS(); alert("SMS Sent"); }
function sendEmail() {
    let txnId = document.getElementById("txnID").innerHTML;
    let amount = document.getElementById("amount").innerHTML.replace("Rs. ", "");
    let location = document.getElementById("location").innerHTML;
    let status = document.getElementById("status").innerHTML;
    let risk = document.getElementById("riskLevel").innerHTML;
    let probability = document.getElementById("probability").innerHTML.replace("%", "");

    fetch("/send_fraud_email_alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            transactionId: txnId,
            amount: amount,
            location: location,
            status: status,
            risk: risk,
            probability: probability
        })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        document.getElementById("emailStatus").innerHTML = "Email Alert Sent";
    })
    .catch(err => alert("Email send error"));
}
function blockCard() { document.getElementById("status").innerHTML = "Card Blocked"; alert("Card Blocked"); }
function markSafe() { document.getElementById("status").innerHTML = "Safe Transaction"; alert("Marked Safe"); }
function printAlert() { window.print(); }
function openDashboard() { window.location.href = "/home"; }
function logoutUser() {
    window.location.href = "/logout";
}

function clearAlerts() {
    localStorage.removeItem("fraudPrediction");
    location.reload();
}
initializeFraudAlert();