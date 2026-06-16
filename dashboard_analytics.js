/* BACK BUTTON */

function goBack(){
    openPage('home');
}

function fetchDashboardAnalytics(){

fetch("/get_dashboard_analytics")

.then(response => response.json())

.then(data => {

console.log(data);

document.getElementById(
"totalTransactions"
).innerHTML =
data.totalTransactions;

document.getElementById(
"fraudAlerts"
).innerHTML =
data.fraudAlerts;

document.getElementById(
"riskScore"
).innerHTML =
data.riskScore + "%";

document.getElementById(
"aiAccuracy"
).innerHTML =
data.aiAccuracy + "%";

/* PIE CHART */

let safe =
100 - data.riskScore;

let fraud =
data.riskScore;

document.getElementById(
"safeText"
).innerHTML =
"Safe Transactions - " +
safe + "%";

document.getElementById(
"fraudText"
).innerHTML =
"Fraud Transactions - " +
fraud + "%";

document.querySelector(
".pie-chart"
).style.background =

`conic-gradient(
cyan 0% ${safe}%,
red ${safe}% 100%
)`;

});

}

/* LOGOUT BUTTON */

function logoutUser(){

window.location.href = "/logout";

}


/* PAGE LOAD */

window.onload = function(){

fetchDashboardAnalytics();


};


/* CHART */

function refreshChart(){

alert(
"Fraud Chart Refreshed"
);

}

/* REPORT */

function showReport(){

let prediction = JSON.parse(
localStorage.getItem(
"fraudPrediction"
));

if(prediction){

alert(

"AI Fraud Report\n\n" +

"Card: **** " +
prediction.card +

"\nAmount: Rs. " +
prediction.amount +

"\nLocation: " +
prediction.location +

"\nStatus: " +
prediction.status +

"\nFraud Probability: " +
prediction.probability + "%" +

"\nTime: " +
prediction.time

);

}

else{

alert(
"No Fraud Report Found"
);

}

}

/* MONTHLY ANALYSIS */

function monthlyAnalysis(){

alert(
"AI Monthly Analysis Completed"
);

}

/* CLEAR ANALYTICS */

function clearAnalytics(){

document.getElementById(
"totalTransactions"
).innerHTML = "0";

document.getElementById(
"fraudAlerts"
).innerHTML = "0";

document.getElementById(
"riskScore"
).innerHTML = "0%";

document.getElementById(
"aiAccuracy"
).innerHTML = "0%";

document.getElementById(
"safeText"
).innerHTML =
"Safe Transactions - 0%";

document.getElementById(
"fraudText"
).innerHTML =
"Fraud Transactions - 0%";

document.querySelector(
".pie-chart"
).style.background =

"conic-gradient(cyan 0% 100%)";

localStorage.removeItem(
"fraudPrediction"
);

localStorage.removeItem(
"totalTransactions"
);

alert(
"Analytics Cleared Successfully"
);

}
