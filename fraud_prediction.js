/* =========================
DASHBOARD
========================= */

function goDashboard(){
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
PREDICT FRAUD
========================= */

function predictFraud(){

/* GET AI FRAUD RESULT */

let predictionData = JSON.parse(

localStorage.getItem(
"fraudPrediction"
)

);

/* NO DATA */

if(!predictionData){

document.getElementById(
"prediction-result"
).innerHTML = `

<div class="result-box">

<h2>
No AI Prediction Found
</h2>

<p>
Run AI Fraud Detection First
</p>

</div>

`;

return;

}

/* =========================
LOADING
========================= */

document.getElementById(
"prediction-result"
).innerHTML = `

<div class="loading-box">

<div class="loader"></div>

<p>
Generating Final Prediction Report...
</p>

</div>

`;

/* =========================
AI PROCESSING
========================= */

setTimeout(function(){

/* =========================
USE SAME AI DATA
========================= */

let amount =
Number(predictionData.amount);

let location =
predictionData.location;

let fraudProbability =
predictionData.probability;

let riskLevel =
predictionData.risk;

let finalPrediction =
predictionData.status;

let alertMessage =
predictionData.message;

/* SAME CARD TYPE */

let cardType =
predictionData.cardType;

let recommendation =
"Transaction Approved";

let finalColor =
"lime";

/* =========================
HIGH RISK
========================= */

if(riskLevel == "High Risk"){

recommendation =
"Block Transaction Immediately";

finalColor =
"red";

}

/* =========================
MEDIUM RISK
========================= */

else if(
riskLevel == "Medium Risk"
){

recommendation =
"Verify Transaction Carefully";

finalColor =
"orange";

}

/* =========================
LOW RISK
========================= */

else{

recommendation =
"Transaction Approved";

finalColor =
"lime";

}

/* =========================
SAVE FINAL REPORT
========================= */

let finalReport = {

transactionId:
predictionData.transactionId,

card:
predictionData.card,

/* SAME CARD TYPE */

cardType:
cardType,

amount:
amount,

location:
location,

probability:
fraudProbability,

risk:
riskLevel,

status:
finalPrediction,

message:
alertMessage,

recommendation:
recommendation,

time:
predictionData.time

};

/* REMOVE OLD REPORT */

localStorage.removeItem(
"finalFraudReport"
);

/* SAVE NEW REPORT */

localStorage.setItem(
"finalFraudReport",
JSON.stringify(finalReport)
);
fetch("/save_final_prediction", {

method: "POST",

headers: {
"Content-Type": "application/json"
},

body: JSON.stringify(finalReport)

})

.then(response => response.json())

.then(data => {

console.log(data.message);

});

/* =========================
SHOW RESULT
========================= */

document.getElementById(
"prediction-result"
).innerHTML = `

<div class="result-box">

<h2>
Final Fraud Prediction
</h2>

<p>
<b>Transaction ID:</b>
${finalReport.transactionId}
</p>

<p>
<b>Card:</b>
**** **** **** ${finalReport.card}
</p>

<p>
<b>Card Type:</b>
${cardType}
</p>

<p>
<b>Transaction Amount:</b>
Rs. ${amount}
</p>

<p>
<b>Location:</b>
${location}
</p>

<p class="status-text"
style="
color:${finalColor};
text-shadow:0 0 15px ${finalColor};
">

${finalPrediction}

</p>

<p>
<b>Fraud Probability:</b>
${fraudProbability}%
</p>

<p>
<b>Risk Level:</b>
${riskLevel}
</p>

<p>
<b>AI Reason:</b>
${alertMessage}
</p>

<p>
<b>Recommended Action:</b>
${recommendation}
</p>

<p>
<b>Prediction Time:</b>
${predictionData.time}
</p>

</div>

`;

/* =========================
SAVE FRAUD ALERT
ONLY IF RISK FOUND
========================= */

if(

riskLevel == "High Risk" ||

riskLevel == "Medium Risk"

){

let alertHistory = JSON.parse(

localStorage.getItem(
"fraudAlertHistory"
)

) || [];

/* SAVE ALERT */

alertHistory.push(
finalReport
);

localStorage.setItem(

"fraudAlertHistory",

JSON.stringify(alertHistory)

);

}

/* =========================
HIGH RISK ALERT
========================= */

if(

riskLevel == "High Risk" ||

finalPrediction ==
"Fraud Detected"

){

setTimeout(function(){

alert("⚠ FRAUD PREDICTION ALERT ⚠\n\nFraud Detected\nFraud Probability: " + fraudProbability + "%");


},500);

}

/* =========================
MEDIUM ALERT
========================= */

else if(
riskLevel == "Medium Risk"
){

setTimeout(function(){

alert("⚠ Suspicious Transaction ⚠\n\nSuspicious Activity Detected\nFraud Probability: " + fraudProbability + "%");


},500);

}

},2000);

}

/* =========================
PRINT REPORT
========================= */

function printPrediction(){

let report = localStorage.getItem(
"finalFraudReport"
);

if(!report){

alert(
"Generate Prediction First"
);

return;

}

window.print();

}

/* =========================
CLEAR
========================= */

function clearPrediction(){

document.getElementById(
"prediction-result"
).innerHTML = `

<div class="result-box">

<h2>
Run AI Fraud Detection
</h2>

<p>
Analyze Transaction First
</p>

</div>

`;

/* REMOVE DATA */

localStorage.removeItem(
"finalFraudReport"
);

localStorage.removeItem(
"fraudPrediction"
);

/* OPTIONAL */

localStorage.removeItem(
"fraudAlertHistory"
);

alert(
"Prediction Cleared Successfully"
);

}