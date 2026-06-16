/* =========================
GLOBAL VARIABLES
========================= */
console.log("AI JS LOADED SUCCESSFULLY");
let seconds = 30;

let autoAnalyze;

/* =========================
PAGE LOAD
========================= */

window.onload = function(){

document.getElementById(
"ai-result"
).innerHTML = `

<div class="result-box">

<h2>
Waiting For Analysis
</h2>

<p>
Click Analyze Fraud To View
Transaction Risk Assessment
</p>

</div>

`;

startTimer();

};

/* =========================
GO DASHBOARD
========================= */

function goDashboard(){

window.location.href =
"/home";

}

/* =========================
LOGOUT
========================= */

function logoutUser(){

alert("Logout Successfully");

window.location.href = "/";

}

/* =========================
SHOW LAST TRANSACTION
========================= */

function showLastTransaction(){

let transaction = JSON.parse(
localStorage.getItem(
"lastTransaction"
)
);

/* NO TRANSACTION */

if(!transaction){

document.getElementById(
"ai-result"
).innerHTML = `

<div class="result-box">

<h2>
No Transaction Found
</h2>

<p>
Generate Transaction First
</p>

</div>

`;




return;

}

/* =========================
STATUS CLASS
========================= */

let status =
transaction.status;

let fraudProbability =
transaction.fraudProbability;

let riskLevel =
transaction.riskLevel;

/* IF NOT ANALYZED YET */

if(!status){

if(transaction.amount >= 50000){

status = "Fraud Detected";

fraudProbability = 90;

riskLevel = "High Risk";

}

else if(transaction.amount >= 25000){

status = "Suspicious Transaction";

fraudProbability = 55;

riskLevel = "Medium Risk";

}

else{

status = "Legit Transaction";

fraudProbability = 10;

riskLevel = "Low Risk";

}

}

let statusClass = "safe";

if(
status ==
"Fraud Detected"
)
{

statusClass = "high";

}

else if(
status ==
"Suspicious Transaction"
)

{

statusClass = "medium";

}

/* =========================
SHOW SAVED TRANSACTION
========================= */

document.getElementById(
"ai-result"
).innerHTML = `

<div class="result-box">

<h2>
Last Saved Transaction
</h2>

<p>
<b>Transaction ID:</b>
${transaction.transactionId}
</p>

<p>
<b>Card:</b>
**** **** **** ${transaction.card}
</p>

<p>
<b>Card Type:</b>
${transaction.cardType}
</p>

<p>
<b>Amount:</b>
Rs. ${transaction.amount}
</p>

<p>
<b>Location:</b>
${transaction.location}
</p>

<p class="${statusClass}">

${status}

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
<b>Transaction Time:</b>
${transaction.time}
</p>

</div>

`;

}

/* =========================
START TIMER
========================= */

function startTimer(){

clearInterval(autoAnalyze);

seconds = 30;

autoAnalyze = setInterval(function(){

seconds--;

let timerEl = document.getElementById("timer");
if(!timerEl) { clearInterval(autoAnalyze); return; }

timerEl.innerHTML = "AI Monitoring Starts In " + seconds + " Seconds";

if(seconds <= 0){

timerEl.innerHTML = "AI Monitoring Active";

/* ANALYZE */

analyzeFraud();

/* RESTART TIMER */

startTimer();

}

},1000);

}

/* =========================
MANUAL ANALYSIS
========================= */

function startAnalysis(){

let timerEl = document.getElementById("timer");
if(timerEl) timerEl.innerHTML = "Manual AI Analysis Running";

/* ANALYZE */

analyzeFraud();

/* RESTART TIMER */

startTimer();

}

/* =========================
AI FRAUD ANALYSIS
========================= */

function analyzeFraud(){

/* GET LAST SAVED TRANSACTION */

let transaction = JSON.parse(
localStorage.getItem(
"lastTransaction"
)
);

/* NO TRANSACTION */

if(!transaction){

return;

}

/* =========================
AI LOADING
========================= */

document.getElementById(
"ai-result"
).innerHTML = `

<div class="loading-box">

<div class="loader"></div>

<p>
AI Monitoring Transaction...
</p>

</div>

`;

/* =========================
AI DELAY
========================= */

setTimeout(function(){

/* =========================
AUTO GENERATE NEW TRANSACTION
AFTER FIRST ANALYSIS
========================= */

if(transaction.status){

transaction.transactionId =
"TXN" + Math.floor(Math.random()*999999);

transaction.amount =
Math.floor(Math.random()*70000)+5000;

let randomLocations = [

"Multan",
"Lahore",
"Karachi",
"Islamabad",
"Dubai",
"USA",
"Turkey",
"Canada",
"London"

];

transaction.location =

randomLocations[
Math.floor(
Math.random()*randomLocations.length
)
];

}

fetch("/analyze_fraud", {

method: "POST",

headers: {
"Content-Type": "application/json"
},

body: JSON.stringify({

transactionId:
transaction.transactionId,

cardNumber:
transaction.card,

cardType:
transaction.cardType,

amount:
transaction.amount,

location:
transaction.location

})

})

.then(response => response.json())

.then(result => {

let fraudPercent =
result.fraudProbability;

let risk =
result.riskLevel;

let prediction =
result.status;

let alertMsg =
result.recommendation;

let statusClass = "safe";

if(prediction == "Fraud"){

prediction =
"Fraud Detected";

statusClass = "high";

}
else if(prediction == "Suspicious"){

prediction =
"Suspicious Transaction";

statusClass = "medium";

}

else{

prediction =
"Legit Transaction";

statusClass = "safe";

}


/* =========================
UPDATE TRANSACTION
========================= */

transaction.status =
prediction;

transaction.fraudProbability =
fraudPercent;

transaction.riskLevel =
risk;

transaction.time =
new Date().toLocaleString();

/* =========================
SAVE UPDATED TRANSACTION
========================= */

localStorage.setItem(

"lastTransaction",

JSON.stringify(
transaction
)

);

/* =========================
SAVE FRAUD PREDICTION
========================= */

let fraudPrediction = {

transactionId:
transaction.transactionId,

card:
transaction.card,

cardType:
transaction.cardType,

amount:
transaction.amount,

location:
transaction.location,

status:
prediction,

probability:
fraudPercent,

risk:
risk,

message:
alertMsg,

time:
new Date().toLocaleString()

};

localStorage.setItem(

"fraudPrediction",

JSON.stringify(
fraudPrediction
)

);

/* =========================
SHOW AI RESULT
========================= */

document.getElementById(
"ai-result"
).innerHTML = `

<div class="result-box">

<h2>
AI Fraud Analysis
</h2>

<p>
<b>Transaction ID:</b>
${transaction.transactionId}
</p>

<p>
<b>Card:</b>
**** **** **** ${transaction.card}
</p>

<p>
<b>Card Type:</b>
${transaction.cardType}
</p>

<p>
<b>Amount:</b>
Rs. ${transaction.amount}
</p>

<p>
<b>Location:</b>
${transaction.location}
</p>

<p class="${statusClass}">

${prediction}

</p>

<p>
<b>Fraud Probability:</b>
${fraudPercent}%
</p>

<p>
<b>Risk Level:</b>
${risk}
</p>

<p>
<b>AI Alert:</b>
${alertMsg}
</p>

<p>
<b>Analyzed Time:</b>
${new Date().toLocaleTimeString()}
</p>

</div>

`;

/* =========================
SAVE ALERT HISTORY
========================= */

let history = JSON.parse(
localStorage.getItem(
"fraudAlertHistory"
)
) || [];

/* SAVE ONLY FRAUD/SUSPICIOUS */
/* =========================
ALERT POPUP
========================= */

if(

prediction == "Fraud Detected" ||

prediction == "Suspicious Transaction"

){

setTimeout(function(){

alert(
"⚠ AI FRAUD ALERT ⚠\n\n" +
prediction +
" Detected!"
);

},500);

}
});

},2000);

}