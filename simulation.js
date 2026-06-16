/* =========================
CURRENT TRANSACTION
========================= */

window.currentTransaction = null;

/* =========================
GENERATE TRANSACTION (FIXED)
========================= */
async function generateTransaction(){
    // API Call: Make sure endpoint matches your Flask route
    let response = await fetch("/get_user_cards"); 
    let cards = await response.json();

    // Check if cards array exists and has data
    if(!cards || cards.length === 0){
        document.getElementById("transaction-result").innerHTML = `
            <div class="result-box"><h2>No Card Saved</h2><p>Please Save Card Details First</p></div>`;
        return;
    }

    // Select the first card from the list
    let savedCard = cards[0]; 

    let userName = savedCard.card_holder || "N/A";
    let rawNumber = String(savedCard.card_number || "");
    
    // Cleanup: Remove any non-digit characters (fixes the "mber" issue)
    let digitsOnly = rawNumber.replace(/\D/g, ''); 

    /* CARD TYPE DETECTION */
    let cardType = "Unknown";
    if(digitsOnly.startsWith("4")) cardType = "Visa";
    else if(digitsOnly.startsWith("5")) cardType = "MasterCard";
    else if(digitsOnly.startsWith("34") || digitsOnly.startsWith("37")) cardType = "American Express";
    else if(digitsOnly.startsWith("6")) cardType = "Discover";

    /* MASKING */
    let last4 = digitsOnly.length >= 4 ? digitsOnly.slice(-4) : digitsOnly;

    /* RANDOM DATA */
    let randomAmount = Math.floor(Math.random() * 70000) + 5000;
    let locations = ["Karachi", "Lahore", "Islamabad", "Faisalabad", "Multan", "Dubai", "USA", "Turkey"];
    let randomLocation = locations[Math.floor(Math.random() * locations.length)];
    let transactionID = "TXN" + Math.floor(Math.random() * 1000000);

    /* CREATE TRANSACTION OBJECT */
    window.currentTransaction = {
        transactionId: transactionID,
        name: userName,
        card: last4,
        fullCard: rawNumber,
        cardType: cardType,
        amount: randomAmount,
        location: randomLocation,
        time: new Date().toLocaleString()
    };

    /* SHOW RESULT */
    document.getElementById("transaction-result").innerHTML = `
        <div class="result-box">
            <h2>Transaction Generated</h2>
            <p><b>Transaction ID:</b> ${transactionID}</p>
            <p><b>Card Holder:</b> ${userName}</p>
            <p><b>Card:</b> **** **** **** ${last4}</p>
            <p><b>Card Type:</b> ${cardType}</p>
            <p><b>Amount:</b> Rs. ${randomAmount}</p>
            <p><b>Location:</b> ${randomLocation}</p>
            <p><b>Transaction Time:</b> ${new Date().toLocaleTimeString()}</p>
            <button onclick="saveTransaction()" class="save-btn">Save Transaction</button>
        </div>
    `;
}

async function saveTransaction(){
    if(!window.currentTransaction){
        alert("Generate Transaction First");
        return;
    }

    let response = await fetch("/save_transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(window.currentTransaction)
    });

    // ✅ Yeh add kiya
    localStorage.setItem("lastTransaction", JSON.stringify({
        transactionId: window.currentTransaction.transactionId,
        card: window.currentTransaction.card,
        cardType: window.currentTransaction.cardType,
        amount: window.currentTransaction.amount,
        location: window.currentTransaction.location,
        time: window.currentTransaction.time
    }));

let result = await response.json();
if(result.message === "Success"){
    document.getElementById("transaction-result").innerHTML += `
        <div style="margin-top:15px;">
            <button onclick="goToAI()" class="save-btn" style="background:cyan; color:black; margin:5px;">
                🤖 Analyze with AI
            </button>
            <button onclick="generateTransaction()" class="save-btn" style="background:#444; color:white; margin:5px;">
                🔄 New Transaction
            </button>
        </div>
    `;
    alert("Transaction Saved Successfully!");
} else {
    alert(result.message);
}
}

// ... baaki clearTransaction, logoutUser, etc. waisa hi rahega ...

/* =========================
CLEAR TRANSACTION
========================= */

function clearTransaction(){

localStorage.removeItem(
"transactions"
);

localStorage.removeItem(
"lastTransaction"
);

localStorage.removeItem(
"allTransactions"
);

localStorage.removeItem(
"fraudPrediction"
);

localStorage.removeItem(
"finalFraudReport"
);

/* RESET */

document.getElementById(
"transaction-result"
).innerHTML = `

<div class="result-box">

<h2>
Waiting For Transaction
</h2>

<p>
Click Generate Transaction
</p>

</div>

`;

alert(
"Transaction Cleared Successfully"
);

}

/* =========================
BACK TO HOME
========================= */

function goBack(){

window.location.href =
"/home";

}

/* =========================
BACK TO HOME
========================= */

function goBack(){

window.location.href =
"/home";

}

/* =========================
LOGOUT
========================= */

function logoutUser(){

alert(
"Logout Successfully"
);

window.location.href =
"/";

}
