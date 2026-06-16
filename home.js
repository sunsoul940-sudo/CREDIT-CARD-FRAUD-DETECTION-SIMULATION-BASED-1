function openHomePage(page){

window.location.href = "/" + page;

}

/* BACK */

function goBack(){

document.getElementById(
"dashboardContent"
).style.display = "block";

document.getElementById(
"pageContent"
).style.display = "none";

}

/* LOGOUT */

function logoutUser(){

alert("Logout Successfully");

window.location.href = "/";

}

/* LOAD HOME DATA */

window.onload = function(){

loadHomeData();

};

function loadHomeData(){

let prediction = JSON.parse(
localStorage.getItem(
"fraudPrediction"
));

let total = localStorage.getItem(
"totalTransactions"
);

/* TOTAL */

if(total == null){

total = 0;

}

document.getElementById(
"totalTransactions"
).innerHTML = total;

/* FRAUD ALERT */

if(
prediction &&
prediction.status ==
"Fraud Detected"
){

document.getElementById(
"fraudAlerts"
).innerHTML = "1";

}

else{

document.getElementById(
"fraudAlerts"
).innerHTML = "0";

}

/* RISK SCORE */

if(prediction){

document.getElementById(
"riskScore"
).innerHTML =

prediction.probability + "%";

}

else{

document.getElementById(
"riskScore"
).innerHTML = "0%";

}

}