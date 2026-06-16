/* =========================
SAVE CARD (DIRECT TO DATABASE)
========================= */
function saveCard(){
    let holder = document.getElementById("holder").value;
    let number = document.getElementById("number").value;
    let expiry = document.getElementById("expiry").value;
    let cvv = document.getElementById("cvv").value;

    /* EMPTY CHECK */
    if(holder == "" || number == "" || expiry == "" || cvv == ""){
        alert("Please Fill All Fields");
        return;
    }

    /* CARD TYPE DETECTION */
    let cardType = "Unknown";
    if(number.startsWith("4")) { cardType = "Visa"; }
    else if(number.startsWith("5")) { cardType = "MasterCard"; }
    else if(number.startsWith("34") || number.startsWith("37")) { cardType = "American Express"; }
    else if(number.startsWith("6")) { cardType = "Discover"; }

    /* SAVE TO BACKEND DATABASE */
    fetch("/save_card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            holder: holder,
            number: number,
            expiry: expiry,
            cvv: cvv
        })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        
        /* FIELDS CLEAR */
        document.getElementById("holder").value = "";
        document.getElementById("number").value = "";
        document.getElementById("expiry").value = "";
        document.getElementById("cvv").value = "";

        /* RE-RENDER FROM DATABASE */
        showSavedCards();
    })
    .catch(err => console.error("Error saving card:", err));
}

/* =========================
SHOW CARDS (LOAD FROM DATABASE)
========================= */
function showSavedCards(){
    fetch("/get_user_cards") 
    .then(response => response.json())
    .then(data => {
        let output = "";

        if (!data || data.length === 0) {
            output = `<p style="text-align:center; color: gray;">No Card Saved</p>`;
        } else {
            data.forEach(card => {
                // Ensure card_number is a string and remove any non-digit characters if present
                let rawNum = card.card_number ? String(card.card_number).replace(/\D/g, '') : "";
                
                /* CARD TYPE DETECTION */
                let displayType = "Unknown";
                if(rawNum.startsWith("4")) displayType = "Visa";
                else if(rawNum.startsWith("5")) displayType = "MasterCard";
                else if(rawNum.startsWith("34") || rawNum.startsWith("37")) displayType = "American Express";
                else if(rawNum.startsWith("6")) displayType = "Discover";

                // Secure Masking: Only last 4 digits
                let maskedNum = rawNum.length >= 4 ? "**** **** **** " + rawNum.slice(-4) : rawNum;

                let displayLimit = displayType === "Visa" ? 50000 : 100000;

                output += `
                <div class="card-item">
                    <p><b>Card Holder:</b> ${card.card_holder || "N/A"}</p>
                    <p><b>Card Number:</b> ${maskedNum}</p>
                    <p><b>Card Type:</b> ${displayType}</p>
                    <p><b>Spending Limit:</b> Rs. ${displayLimit}</p>
                    <p><b>Expiry:</b> ${card.expiry_month || "N/A"}</p>
                    <button onclick="deleteCard(${card.id})" class="delete-btn">Delete</button>
                </div>
                `;
            });
        }
        document.getElementById("savedCardsList").innerHTML = output;
    })
    .catch(err => {
        console.error("Error fetching cards:", err);
        document.getElementById("savedCardsList").innerHTML = "<p>Error loading cards.</p>";
    });
}

/* =========================
DELETE CARD FROM DATABASE
========================= */
function deleteCard(cardId){
    if(confirm("Are you sure you want to delete this card?")) {
        fetch(`/delete_card/${cardId}`, { method: "POST" })
        .then(response => response.json())
        .then(data => {
            alert(data.message);
            showSavedCards(); // Refresh UI
        })
        .catch(err => console.error("Error deleting card:", err));
    }
}

/* =========================
CLEAR BUTTON (WIPE ALL CARD DATA)
========================= */
function clearCard(){
    if(confirm("Wipe all cards from the database?")) {
        fetch("/clear_dashboard_transactions", { method: "POST" })
        .then(response => response.json())
        .then(data => {
            alert("Cards and logs wiped out successfully!");
            showSavedCards();
        });
    }
}

/* INITIAL RUN */
showSavedCards();

/* =========================
ADD NEW CARD FORM RESET
========================= */
function focusForm(event){
    event.preventDefault();
    document.getElementById("holder").value = "";
    document.getElementById("number").value = "";
    document.getElementById("expiry").value = "";
    document.getElementById("cvv").value = "";
    document.getElementById("holder").focus();
    
    window.scrollTo({ top: 0, behavior: "smooth" });
}