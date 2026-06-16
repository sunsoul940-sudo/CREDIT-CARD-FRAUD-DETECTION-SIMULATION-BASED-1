/* =========================
BACK BUTTON
========================= */

function goBack(){

window.location.href = "/home";

}

/* =========================
LOGOUT
========================= */

function logoutUser(){

alert("Logout Successfully");

window.location.href = "/";

}

/* =========================
GENERATE RISK SCORE
========================= */

function generateRiskScore(){

let prediction = JSON.parse(

localStorage.getItem(
"fraudPrediction"
)

);

/* NO PREDICTION */

if(!prediction){

document.getElementById(
"risk-result"
).innerHTML = `

<h2>
No Prediction Found
</h2>

<p>
Run Fraud Prediction First
</p>

`;

return;

}

/* =========================
DEFAULT VALUES
========================= */

let riskScore = 20;

let riskLevel = "Low Risk";

let color = "lime";

let recommendation =
"Transaction Monitoring";

let security =
"Secure";

let cardStatus =
"Active";

/* =========================
HIGH RISK
========================= */

if(

prediction.probability >= 70 ||

prediction.risk == "High Risk"

){

riskScore = 90;

riskLevel = "High Risk";

color = "red";

recommendation =
"Block Transaction Immediately";

security =
"Critical Threat";

cardStatus =
"Temporary Block Recommended";

}

else if(

prediction.probability >= 40 ||

prediction.risk == "Medium Risk"

){

riskScore = 60;

riskLevel = "Medium Risk";

color = "orange";

recommendation =
"Verify Transaction Carefully";

security =
"Suspicious Activity";

cardStatus =
"Monitoring Required";

}

else{

riskScore = 25;

riskLevel = "Low Risk";

color = "lime";

recommendation =
"Transaction Looks Safe";

security =
"Protected";

cardStatus =
"Active";

}

/* =========================
SAVE RISK DATA
========================= */

let riskData = {

transactionId:
prediction.transactionId,

card:
prediction.card,

amount:
prediction.amount,

location:
prediction.location,

probability:
prediction.probability,

riskScore:riskScore,

risk:riskLevel,

recommendation:
recommendation,

security:security,

cardStatus:cardStatus,

time:prediction.time

};

localStorage.setItem(

"riskScore",

JSON.stringify(riskData)

);
fetch("/save_risk_score", {

method: "POST",

headers: {
"Content-Type": "application/json"
},

body: JSON.stringify(riskData)

})

.then(response => response.json())

.then(data => {

console.log(data.message);

});

/* =========================
SHOW RESULT
========================= */

document.getElementById(
"risk-result"
).innerHTML = `

<h2>
Risk Score Result
</h2>

<p>
<b>Transaction ID:</b>
${prediction.transactionId}
</p>

<p>
<b>Card:</b>
**** ${prediction.card}
</p>

<p>
<b>Amount:</b>
Rs. ${prediction.amount}
</p>

<p>
<b>Location:</b>
${prediction.location}
</p>

<p style="
color:${color};
font-size:46px;
font-weight:bold;
text-shadow:0 0 15px ${color};
">

${riskLevel}

</p>

<p>
<b>Risk Score:</b>
${riskScore}/100
</p>

<p>
<b>Fraud Probability:</b>
${prediction.probability}%
</p>

<p>
<b>Security Status:</b>
${security}
</p>

<p>
<b>Card Status:</b>
${cardStatus}
</p>

<p>
<b>AI Recommendation:</b>
${recommendation}
</p>

<p>
<b>Transaction Time:</b>
${prediction.time}
</p>

`;
/* =========================
RISK ALERTS
========================= */

if(riskLevel == "High Risk"){

    setTimeout(function(){

        alert(
        "⚠ HIGH RISK TRANSACTION ⚠\n\nFraud Detected\nRisk Score: "
        + riskScore + "/100"
        );

    },500);

}

else if(riskLevel == "Medium Risk"){

    setTimeout(function(){

        alert(
        "⚠ SUSPICIOUS TRANSACTION ⚠\n\nMedium Risk Detected\nRisk Score: "
        + riskScore + "/100"
        );

    },500);

}

} // generateRiskScore() END

/* =========================
PRINT REPORT
========================= */

function printRiskReport(){

    window.print();

}

/* =========================
CLEAR
========================= */

function clearRiskScore(){

    document.getElementById(
    "risk-result"
    ).innerHTML = `

    <h2>
    Risk Score Result
    </h2>

    <p>
    Data Cleared Successfully
    </p>

    `;

    localStorage.removeItem(
    "riskScore"
    );

    alert(
    "Risk Score Cleared"
    );

}