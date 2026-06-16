from flask import Flask, render_template, request, redirect, url_for, session, jsonify
import mysql.connector
from werkzeug.security import generate_password_hash, check_password_hash
import random
import smtplib
import threading
import time
import joblib
import pandas as pd
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask_mail import Mail, Message
from flask import g

app = Flask(__name__)
app.secret_key = "fraud_detection_secret_key"


# =========================
# MAIL CONFIGURATION
# =========================

app.config["MAIL_SERVER"] = "smtp.gmail.com"
app.config["MAIL_PORT"] = 587
app.config["MAIL_USE_TLS"] = True

app.config["MAIL_USERNAME"] = "frauddetectionfyp@gmail.com"

app.config["MAIL_PASSWORD"] = "eyaojzxnqhdpotvv"

mail = Mail(app)

# =========================
# EMAIL ALERT FUNCTION
# =========================

def send_fraud_email(
    transaction_id,
    amount,
    location,
    status,
    risk,
    probability
):
    try:

        msg = Message(
            subject="Credit Card Fraud Alert",
            sender=app.config["MAIL_USERNAME"],
            recipients=[session["email"]]
        )

        msg.body = f"""
Fraud Alert Detected

Transaction ID: {transaction_id}
Amount: Rs. {amount}
Location: {location}
Status: {status}
Risk Level: {risk}
Fraud Probability: {probability}%
"""

        mail.send(msg)

        print("Email Sent Successfully")

    except Exception as e:
        print("Email Error:", e)

# =========================
# LOAD TRAINED ML MODELS
# =========================

lr_model = joblib.load(
    "models/logistic_regression.pkl"
)

rf_model = joblib.load(
    "models/random_forest.pkl"
)

iso_model = joblib.load(
    "models/isolation_forest.pkl"
)

card_encoder = joblib.load(
    "models/card_encoder.pkl"
)

location_encoder = joblib.load(
    "models/location_encoder.pkl"
)


print("CARD ENCODER CLASSES:")
print(card_encoder.classes_)

print("LOCATION ENCODER CLASSES:")
print(location_encoder.classes_)


# =========================
# DATABASE CONNECTION
# =========================

def get_db():
    return mysql.connector.connect(
        host="127.0.0.1",
        user="root",
        password="admin123",
        database="fraud_detection",
        autocommit=True
    )

db = get_db()

print(
    "Database Connected:",
    db.is_connected()
)

cursor = db.cursor(
    dictionary=True,
    buffered=True
)

# =========================
# AUTO RECONNECT
# =========================

def ensure_connection():

    global db, cursor

    try:

        if not db.is_connected():

            print(
                "Database Reconnected"
            )

            db = get_db()

            cursor = db.cursor(
                dictionary=True,
                buffered=True
            )

    except Exception as e:

        print(
            "Database Error:",
            e
        )

        db = get_db()

        cursor = db.cursor(
            dictionary=True,
            buffered=True
        )

# =========================
# BEFORE EVERY REQUEST
# =========================

@app.before_request
def before_request():

    ensure_connection()



# Helper function to send email via SMTP
def send_otp_email(receiver_email, message, subject="OTP Verification"):
    sender_email = "frauddetectionfyp@gmail.com"
    app_password = "eyao jzxn qhdp otvv"

    msg = MIMEText(message)
    msg["Subject"] = subject
    msg["From"] = sender_email
    msg["To"] = receiver_email

    try:
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(sender_email, app_password)
        server.send_message(msg)
        server.quit()
        return True
    except Exception as e:
        print(f"SMTP Error: {e}")
        return False

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        first_name = request.form.get("first_name")
        last_name = request.form.get("last_name")
        email = request.form.get("email")
        username = request.form.get("username")
        password = request.form.get("password")
        confirm_password = request.form.get("confirm_password")

        # Integrity Check
        if not session.get("email_verified") or session.get("register_email") != email:
            return render_template("register.html", error="Please verify your email authentication protocol first.")

        if password != confirm_password:
            return render_template("register.html", error="Passwords Do Not Match")

        # Double check safety inside database for username
        cursor.execute("SELECT * FROM users WHERE username=%s", (username,))
        if cursor.fetchone():
            return render_template("register.html", error="Username Already Taken")

        # Hashing and saving user data
        hashed_password = generate_password_hash(password)

        sql = """
        INSERT INTO users (first_name, last_name, email, username, password)
        VALUES (%s, %s, %s, %s, %s)
        """
        cursor.execute(sql, (first_name, last_name, email, username, hashed_password))
        db.commit()

        # Cleaning verification flags from session
        session.pop("email_verified", None)
        session.pop("register_otp", None)
        session.pop("register_email", None)

        return redirect("/login")


    return render_template("register.html")

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username")
        password = request.form.get("password")

        # ADMIN DEMO LOGIN
        if username == "admin" and password == "admin123":
            session["username"] = "admin"
            session["role"] = "admin"
            return redirect("/dashboard")

        # DATABASE USER LOGIN
        cursor.execute("SELECT * FROM users WHERE username=%s", (username,))
        user = cursor.fetchone()

        if user and check_password_hash(user["password"], password):
            # Check if account is deactivated
            if user.get("status") == "Deactivated" or user.get("is_active") == 0:
                 return render_template("login.html", error="Your Account Is Deactivated")

            session["username"] = user["username"]
            session["role"] = user["role"]
            session["email"] = user["email"]
            return redirect("/dashboard")

        return render_template("login.html", error="Invalid Username or Password")

    return render_template("login.html")

@app.route("/deactivate_account", methods=["POST"])
def deactivate_account():
    if "username" not in session:
        return jsonify({"status": "error", "message": "Login Required"}), 401

    username = session["username"]
    cursor.execute("UPDATE users SET is_active = 0 WHERE username=%s", (username,))
    db.commit()
    session.clear()

    return jsonify({"status": "success", "message": "Account Deactivated Successfully"})

@app.route("/forgot_password")
def forgot_password():
    return render_template("forgot_password.html")

@app.route("/send_otp", methods=["POST"])
def send_otp():
    email = request.form.get("email")
    session["reset_email"] = email
    otp = str(random.randint(100000, 999999))

    if send_otp_email(email, otp):
        cursor.execute("INSERT INTO password_reset_otp (email, otp) VALUES (%s,%s)", (email, otp))
        db.commit()
        return redirect("/verify_otp_page")
    else:
        return render_template("forgot_password.html", error="Failed to send OTP. Check SMTP settings.")

@app.route("/send_register_otp", methods=["POST"])
def send_register_otp():
    if request.is_json:
        data = request.get_json()
        email = data.get("email")
    else:
        email = request.form.get("email")

    if not email:
        return jsonify({"status": "error", "message": "Email is required field"}), 400

    cursor.execute("SELECT * FROM users WHERE email=%s", (email,))
    if cursor.fetchone():
        return jsonify({"status": "error", "message": "Email Already Registered"})

    otp = str(random.randint(100000, 999999))
    session["register_email"] = email
    session["register_otp"] = otp

    if send_otp_email(email, otp):
        return jsonify({
            "status": "success", 
            "message": "Verification code dispatched safely to your inbox."
        })
    else:
        return jsonify({"status": "error", "message": "Failed to send email. Check SMTP settings."}), 500

@app.route("/register_otp_page")
def register_otp_page():
    return render_template("register_otp.html")

@app.route("/verify_register_otp", methods=["POST"])
def verify_register_otp():
    if request.is_json:
        data = request.get_json()
        user_otp = data.get("otp")
    else:
        user_otp = request.form.get("otp")
        
    saved_otp = session.get("register_otp")

    if saved_otp and str(user_otp) == str(saved_otp):
        session["email_verified"] = True
        return jsonify({"status": "success", "message": "OTP Approved"})
    else:
        return jsonify({"status": "error", "message": "Invalid Verification Code. Access Denied."})

@app.route("/verify_otp_page")
def verify_otp_page():
    return render_template("verify_otp.html", email=session.get("reset_email"))
    
@app.route("/verify_otp", methods=["POST"])
def verify_otp():
    email = request.form.get("email")
    otp = request.form.get("otp")

    cursor.execute("""
        SELECT * FROM password_reset_otp 
        WHERE email=%s AND otp=%s 
        ORDER BY id DESC LIMIT 1
    """, (email, otp))
    result = cursor.fetchone()

    if result:
        return redirect("/reset_password_page")
    else:
        return render_template("verify_otp.html", email=session.get("reset_email"), error="Invalid OTP. Please try again.")
    
@app.route("/reset_password_page")
def reset_password_page():
    return render_template("reset_password.html")

@app.route("/reset_password", methods=["POST"])
def reset_password():
    email = session.get("reset_email")
    new_password = request.form.get("new_password")
    confirm_password = request.form.get("confirm_password")

    if new_password != confirm_password:
        return render_template("reset_password.html", error="Passwords Do Not Match")

    hashed_password = generate_password_hash(new_password)
    cursor.execute("UPDATE users SET password=%s WHERE email=%s", (hashed_password, email))
    db.commit()

    return render_template("reset_password.html", success=True)

@app.route("/otp_verify")
def otp_verify():
    return render_template("otp_verify.html")

@app.route("/dashboard")
def dashboard():

    ensure_connection()

    cursor.execute(
        "SELECT COUNT(*) AS total_transactions FROM transactions"
    )
    
    if "username" not in session:
        return redirect("/login")

    profile_name = session.get("username")
    role = session.get("role")

    cursor.execute("SELECT COUNT(*) AS total_transactions FROM transactions")
    total_transactions = cursor.fetchone()["total_transactions"]

    cursor.execute("SELECT COUNT(*) AS fraud_alerts FROM fraud_alerts")
    fraud_alerts = cursor.fetchone()["fraud_alerts"]

    cursor.execute("SELECT fraud_probability FROM fraud_predictions ORDER BY id DESC LIMIT 1")
    risk = cursor.fetchone()
    risk_score = risk["fraud_probability"] if risk else 0

    return render_template(
        "dashboard.html",
        profile_name=profile_name,
        role=role,
        total_transactions=total_transactions,
        fraud_alerts=fraud_alerts,
        risk_score=risk_score
    )

@app.route("/get_dashboard_transactions")
def get_dashboard_transactions():
    cursor.execute("SELECT name, card_number, card_type, amount, location FROM transactions ORDER BY id DESC")
    return jsonify(cursor.fetchall())

# ==========================================
# FIXED ROUTE: ADD DEMO TRANSACTION
# ==========================================
@app.route("/add_demo_transaction", methods=["POST"])
def add_demo_transaction():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401
    
    try:
        # Random realistic data generator for simulation
        names = ["Ahmad Ali", "Zainab Bibi", "Hamza Khan", "Sana Malik", "John Doe"]
        card_types = ["Visa", "MasterCard", "Maestro"]
        locations = ["Lahore", "Karachi", "Islamabad", "New York", "London"]
        amounts = [12000, 28000, 55000, 3500, 72000]

        rand_name = random.choice(names)
        rand_card = "**** **** **** " + str(random.randint(1000, 9999)) # Card mask standard format me banaya
        rand_type = random.choice(card_types)
        rand_amount = random.choice(amounts)
        rand_loc = random.choice(locations)
        tx_id = "TXN" + str(random.randint(100000, 999999))
        username = session["username"]

        # 1. Insert into transactions table
        # NOTE: Agar aapke table me 'name' ya 'card_type' ka column hai, to usko yahan query me zaroor include karein
        sql = """
        INSERT INTO transactions (username, transaction_id, card_number, card_type, amount, location, name, status)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """
        # Checking condition status for transaction
        status = "Fraud" if rand_amount >= 50000 else "Safe"
        cursor.execute(sql, (username, tx_id, rand_card, rand_type, rand_amount, rand_loc, rand_name, status))
        
        # 2. Agar amount badi hai toh fraud tables mein bhi dynamic duplicate manage karein
        if rand_amount >= 50000:
            sql_alert = """
            INSERT INTO fraud_alerts (transaction_id, card_number, card_type, amount, location, fraud_probability, risk_level, status, recommendation, alert_time)
            VALUES (%s, %s, %s, %s, %s, 95, 'High Risk', 'Pending', 'Block Card', NOW())
            """
            cursor.execute(sql_alert, (tx_id, rand_card, rand_type, rand_amount, rand_loc))
            
            sql_pred = """
            INSERT INTO fraud_predictions (username, transaction_id, amount, location, fraud_probability, prediction, risk_level, alert_message)
            VALUES (%s, %s, %s, %s, 95, 'Fraud Detected', 'High Risk', 'Critical Fraud Activity')
            """
            cursor.execute(sql_pred, (username, tx_id, rand_amount, rand_loc))

        db.commit()
        return jsonify({"message": "Demo Transaction Simulated & Recorded Successfully!"})

    except Exception as e:
        db.rollback()
        print(f"Simulation Error: {str(e)}") # Terminal me track karne k liye
        return jsonify({"message": f"Simulation Failed: {str(e)}"}), 500


# ==========================================
# FIXED ROUTE: CLEAR ALL DASHBOARD DATA AND CARDS
# ==========================================
@app.route("/clear_dashboard_transactions", methods=["POST"])
def clear_dashboard_transactions():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401
    try:
        # Saare tables ko clean slate karne k liye execution order sequence
        cursor.execute("DELETE FROM transactions")
        cursor.execute("DELETE FROM fraud_alerts")
        cursor.execute("DELETE FROM fraud_predictions") # <-- Yeh table reh gyi thi, isko bhi add kar diya!
        cursor.execute("DELETE FROM cards")
        
        db.commit()
        return jsonify({"message": "Database, Cards and Logs cleared successfully!"})
    except Exception as e:
        db.rollback()
        return jsonify({"message": f"Error: {str(e)}"}), 500
    
@app.route("/home")
def home():
    if "username" not in session:
        return redirect("/login")
    return render_template("home.html")

@app.route("/add_card")
def add_card_page():
    if "username" not in session:
        return redirect(url_for("login")) # Agar login nahi hai to redirect karein
    return render_template("add_card.html")

# --- YE DONO FUNCTIONS DELETE KAR KE YE PASTE KAREIN ---
@app.route("/save_card", methods=["POST"])
def save_card():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401
        
    data = request.get_json()
    username = session["username"]
    
    # ✅ Sirf digits save karo, koi masking nahi
    raw_number = ''.join(filter(str.isdigit, str(data["number"])))
    
    sql = """
    INSERT INTO cards (username, card_holder, card_number, expiry_month, cvv)
    VALUES (%s, %s, %s, %s, %s)
    """
    cursor.execute(sql, (username, data["holder"], raw_number, data["expiry"], data["cvv"]))
    db.commit()
    return jsonify({"message": "Card Saved Successfully"})


@app.route("/get_user_cards", methods=["GET"])
def get_user_cards():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401
        
    username = session["username"]
    try:
        # Aapki table 'cards' se data fetch ho raha hai
        cursor.execute(
            "SELECT id, card_holder, card_number, expiry_month, cvv FROM cards WHERE username = %s", 
            (username,)
        )
        # Kyunki cursor 'dictionary=True' hai, ye result list of dicts dega
        cards = cursor.fetchall()
        return jsonify(cards)
        
    except Exception as e:
        print("Database Error:", str(e))
        return jsonify([])
    

# app.py mein ye route update karein
@app.route("/transaction_simulation") # /dashboard/ add kiya
def transaction_simulation():
    return render_template("transaction_simulation.html")

# ==========================================
# SAFE & DYNAMIC ROUTE: GET LATEST CARD

# ==========================================
@app.route("/get_card")
def get_card():
    if "username" not in session:
        return jsonify([]) 
    
    username = session["username"]
    try:
        cursor.execute("SELECT * FROM cards WHERE username=%s ORDER BY id DESC LIMIT 1", (username,))
        card = cursor.fetchone()
        
        if card:
            columns = [col[0] for col in cursor.description]
            card_dict = dict(zip(columns, card))
            # Frontend ab ise array ki tarah access karega
            return jsonify([card_dict]) 
        
        return jsonify([])
        
    except Exception as e:
        print(f"Database Fetch Error: {str(e)}") 
        return jsonify({"error": str(e)}), 500

# 4. DELETE SPECIFIC CARD
@app.route("/delete_card/<int:id>", methods=["POST"])
def delete_card(id):
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401
    try:
        cursor.execute("DELETE FROM cards WHERE id=%s", (id,))
        db.commit()
        return jsonify({"message": "Card Deleted Successfully!"})
    except Exception as e:
        db.rollback()
        return jsonify({"message": f"Database Error: {str(e)}"}), 500
    
@app.route("/save_transaction", methods=["POST"])
def save_transaction():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401
    
    try:
        data = request.get_json()
        # Debugging ke liye print
        print("Data received:", data)
        
        amount = int(data["amount"])

        if amount >= 50000:
            status = "Fraud"

        elif amount >= 25000:
            status = "Suspicious"

        else:
            status = "Safe"

        sql = """
        INSERT INTO transactions
        (
            username,
            transaction_id,
            card_number,
            card_type,
            amount,
            location,
            time,
            status
        )
        VALUES
        (%s,%s,%s,%s,%s,%s,%s,%s)
        """

        cursor.execute(
            sql,
            (
                session["username"],
                data["transactionId"],
                data["fullCard"],
                data["cardType"],
                data["amount"],
                data["location"],
                data["time"],
                status
            )
        )
        if status in ["Fraud", "Suspicious"]:
            cursor.execute("""
            INSERT INTO fraud_alerts 
            (transaction_id, card_number, card_type, amount, location,
            fraud_probability, risk_level, status, recommendation, alert_time)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,NOW())
            """, (
                data["transactionId"],
                data["fullCard"],
                data["cardType"],
                data["amount"],
                data["location"],
                75 if status == "Fraud" else 50,
                "High Risk" if status == "Fraud" else "Medium Risk",
                status,
                "Block Card" if status == "Fraud" else "Monitor Transaction"
            ))
            db.commit()

        return jsonify({"message": "Success"})
    
    except Exception as e:
        print("Error:", e)
        return jsonify({"message": str(e)}), 500
    
@app.route("/ai_fraud_detection")
def ai_fraud_detection():
    return render_template("ai_fraud_detection.html")


@app.route("/analyze_fraud", methods=["POST"])
def analyze_fraud():

    print("ANALYZE FRAUD ROUTE HIT")
    print("HIT OCCURRED")

    if "username" not in session:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.get_json()

    amount = float(data.get("amount", 0))
    card_type = data.get("cardType")
    location = data.get("location")

    current_hour = int(time.strftime("%H"))

    print("Models Loaded Successfully")
    print(type(lr_model))
    print(type(rf_model))
    print(type(iso_model))

    # =========================
    # ENCODE DATA
    # =========================

# CARD ENCODING

    print("Card Type Received:", card_type)
    print("Available Cards:", card_encoder.classes_)

    if card_type not in card_encoder.classes_:
       card_type = card_encoder.classes_[0]

    card_encoded = card_encoder.transform(
       [card_type]
    )[0]


# LOCATION ENCODING

    print("Location Received:", location)
    print("Available Locations:", location_encoder.classes_)

    if location not in location_encoder.classes_:
       location = location_encoder.classes_[0]

    location_encoded = location_encoder.transform(
       [location]
    )[0]

    # =========================
    # CREATE SAMPLE
    # =========================

    sample = pd.DataFrame(
        [[
            card_encoded,
            location_encoded,
            amount,
            current_hour
        ]],
        columns=[
            "CardType",
            "Location",
            "Amount",
            "Hour"
        ]
    )

    # =========================
    # MODEL PREDICTIONS
    # =========================

    lr_result = lr_model.predict(sample)[0]
    rf_result = rf_model.predict(sample)[0]
    iso_result = iso_model.predict(sample)[0]

    print("LR:", lr_result)
    print("RF:", rf_result)
    print("ISO:", iso_result)

    # =========================
    # VOTING SYSTEM
    # =========================

    fraud_votes = 0

    if lr_result == 1:
        fraud_votes += 1

    if rf_result == 1:
        fraud_votes += 1

    if iso_result == -1:
        fraud_votes += 1

    fraud_prob = int(
        (fraud_votes / 3) * 100
    )

    # =========================
    # AMOUNT IMPACT
    # =========================

    if amount >= 50000:

        fraud_prob += 30

    elif amount >= 25000:

        fraud_prob += 15

    else:

        fraud_prob -= 10

    fraud_prob = max(
        0,
        fraud_prob
    )

    fraud_prob = min(
        100,
        fraud_prob
    )

    # =========================
    # FINAL DECISION
    # =========================

    if fraud_prob >= 70:

        risk_level = "High Risk"
        status = "Fraud"
        recommendation = \
        "Block Transaction Immediately"

    elif fraud_prob >= 40:

        risk_level = "Medium Risk"
        status = "Suspicious"
        recommendation = \
        "Verify Transaction"

    else:

        risk_level = "Low Risk"
        status = "Safe"
        recommendation = \
        "No Action Required"

    # =========================
    # SAVE ALERT
    # =========================

    if status != "Safe":

        cursor.execute(
        """
        INSERT INTO fraud_alerts
        (
            transaction_id,
            card_number,
            card_type,
            amount,
            location,
            fraud_probability,
            risk_level,
            status,
            recommendation,
            alert_time
        )
        VALUES
        (
            %s,%s,%s,%s,%s,%s,%s,%s,%s,NOW()
        )
        """,
        (
            data.get("transactionId"),
            data.get("cardNumber"),
            data.get("cardType"),
            amount,
            data.get("location"),
            fraud_prob,
            risk_level,
            status,
            recommendation
        ))

        db.commit()

        print("Fraud Alert Saved Successfully")

        # =========================
        # SAVE NOTIFICATION
        # =========================

        cursor.execute(
        """
        INSERT INTO notifications
        (
            username,
            transaction_id,
            notification_type,
            title,
            message,
            status
        )
        VALUES
        (
            %s,%s,%s,%s,%s,%s
        )
        """,
        (
            session["username"],
            data.get("transactionId"),
            "Fraud Alert",
            "Suspicious Transaction Detected",
            f"{status} detected at {location} with probability {fraud_prob}%",
            "Unread"
        ))

        db.commit()

        print("Notification Saved Successfully")

        send_fraud_email(
            data.get("transactionId"),
            amount,
            location,
            status,
            risk_level,
            fraud_prob
        )

    return jsonify({

        "riskLevel": risk_level,

        "fraudProbability": fraud_prob,

        "status": status,

        "recommendation": recommendation

    })

@app.route("/notification_center")
def notification_center():
    return render_template(
        "notification_center.html"
    )
@app.route("/get_notifications")
def get_notifications():

    username = session["username"]

    cursor.execute("""
    SELECT *
    FROM notifications
    WHERE username=%s
    ORDER BY id DESC
    """,
    (username,)
    )

    notifications = cursor.fetchall()

    return jsonify(notifications)

@app.route("/fraud_prediction")
def fraud_prediction():

    if "username" not in session:
        return redirect(url_for("login"))

    return render_template(
        "fraud_prediction.html"
    )

@app.route("/save_final_prediction", methods=["POST"])
def save_final_prediction():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401

    data = request.get_json()
    username = session["username"]

    sql = """
    INSERT INTO final_predictions (username, transaction_id, amount, location, fraud_probability, prediction, risk_level, recommendation)
    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
    """
    cursor.execute(sql, (username, data["transactionId"], data["amount"], data["location"], data["probability"], data["status"], data["risk"], data["recommendation"]))
    db.commit()
    return jsonify({"message": "Final Prediction Saved"})

@app.route("/risk_score")
def risk_score():
    return render_template("risk_score.html")

@app.route("/save_risk_score", methods=["POST"])
def save_risk_score():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401

    data = request.get_json()
    username = session["username"]

    sql = """
    INSERT INTO risk_scores (username, transaction_id, amount, location, fraud_probability, risk_score, risk_level, recommendation, security_status, card_status)
    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
    """
    cursor.execute(sql, (username, data["transactionId"], data["amount"], data["location"], data["probability"], data.get("riskScore", 0), data["risk"], data["recommendation"], data["security"], data["cardStatus"]))
    db.commit()
    return jsonify({"message": "Risk Score Saved Successfully"})

@app.route("/fraud_alert")
def fraud_alert():
    return render_template("fraud_alert.html")

@app.route("/save_fraud_alert", methods=["POST"])
def save_fraud_alert():

    data = request.get_json()

    cursor.execute("""
    INSERT INTO fraud_alerts
    (
        transaction_id,
        card_number,
        card_type,
        amount,
        location,
        fraud_probability,
        risk_level,
        status,
        recommendation,
        alert_time
    )
    VALUES
    (%s,%s,%s,%s,%s,%s,%s,%s,%s,NOW())
    """,
    (
        data.get("transactionId"),
        data.get("card"),
        data.get("cardType"),
        data.get("amount"),
        data.get("location"),
        data.get("probability"),
        data.get("risk"),
        data.get("status"),
        data.get("message")
    ))

    db.commit()

    return jsonify({
        "message":"Fraud Alert Saved Successfully"
    })

@app.route("/get_fraud_alerts")
def get_fraud_alerts():
    try:
        ensure_connection()
        role = session.get("role")
        username = session.get("username")

        local_db = get_db()
        local_cursor = local_db.cursor(dictionary=True, buffered=True)

        if role == "admin":
            local_cursor.execute("""
            SELECT transaction_id, amount, location, risk_level, status
            FROM fraud_alerts ORDER BY id DESC LIMIT 20
            """)
        else:
            local_cursor.execute("""
            SELECT transaction_id, amount, location, risk_level, status
            FROM fraud_alerts
            WHERE transaction_id IN (
                SELECT transaction_id FROM transactions
                WHERE username = %s
            )
            ORDER BY id DESC LIMIT 20
            """, (username,))

        alerts = local_cursor.fetchall()
        local_cursor.close()
        local_db.close()

        return jsonify([{
            "transactionId": row["transaction_id"],
            "amount": row["amount"],
            "location": row["location"],
            "risk": row["risk_level"],
            "status": row["status"]
        } for row in alerts])
    except Exception as e:
        print("Error:", e)
        return jsonify([])

@app.route("/get_latest_fraud_alert")
def get_latest_fraud_alert():
    try:
        ensure_connection()
        role = session.get("role")
        username = session.get("username")

        local_db = get_db()
        local_cursor = local_db.cursor(dictionary=True, buffered=True)

        if role == "admin":
            local_cursor.execute("""
            SELECT * FROM fraud_alerts 
            ORDER BY id DESC LIMIT 1
            """)
        else:
            local_cursor.execute("""
            SELECT * FROM fraud_alerts 
            WHERE transaction_id IN (
                SELECT transaction_id FROM transactions 
                WHERE username = %s
            )
            ORDER BY id DESC LIMIT 1
            """, (username,))

        alert = local_cursor.fetchone()
        local_cursor.close()
        local_db.close()

        if alert:
            return jsonify(alert)
        return jsonify({})
    except Exception as e:
        print("Error:", e)
        return jsonify({})

@app.route("/dashboard_analytics")
def dashboard_analytics():
    return render_template("dashboard_analytics.html")

@app.route("/get_dashboard_analytics")
def get_dashboard_analytics():

    cursor.execute(
        "SELECT COUNT(*) AS total FROM transactions"
    )
    total_transactions = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT COUNT(*) AS total FROM fraud_alerts"
    )
    fraud_alerts = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT AVG(fraud_probability) AS avg_risk FROM fraud_alerts"
    )
    result = cursor.fetchone()

    avg_risk = 0

    if result["avg_risk"] is not None:
        avg_risk = float(result["avg_risk"])

    return jsonify({

        "totalTransactions": total_transactions,

        "fraudAlerts": fraud_alerts,

        "riskScore": round(avg_risk, 2),

        "aiAccuracy": 98

    })

@app.route("/settings")
def settings():
    return render_template("settings.html")

@app.route("/save_settings", methods=["POST"])
def save_settings():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401
    data = request.get_json()
    username = session["username"]

    cursor.execute("SELECT id FROM settings WHERE username=%s", (username,))
    existing = cursor.fetchone()

    if existing:
        cursor.execute("""
        UPDATE settings SET full_name=%s, email=%s, phone=%s, theme=%s,
        email_alerts=%s, sms_alerts=%s, fraud_alerts=%s, warnings=%s,
        live_monitoring=%s, auto_scan=%s, ai_notifications=%s, fraud_tracking=%s,
        otp_verification=%s, freeze_card=%s, block_card=%s, transaction_limit=%s,
        two_step=%s, login_protection=%s, auto_logout=%s, session_timeout=%s
        WHERE username=%s
        """, (
            data["full_name"], data["email"], data["phone"], data["theme"],
            data["email_alerts"], data["sms_alerts"], data["fraud_alerts"], data["warnings"],
            data["live_monitoring"], data["auto_scan"], data["ai_notifications"], data["fraud_tracking"],
            data["otp_verification"], data["freeze_card"], data["block_card"], data["transaction_limit"],
            data["two_step"], data["login_protection"], data["auto_logout"], data["session_timeout"],
            username
        ))
    else:
        cursor.execute("""
        INSERT INTO settings(username, full_name, email, phone, theme, email_alerts, sms_alerts, 
        fraud_alerts, warnings, live_monitoring, auto_scan, ai_notifications, fraud_tracking, 
        otp_verification, freeze_card, block_card, transaction_limit, two_step, login_protection, 
        auto_logout, session_timeout)
        VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        """, (
            username, data["full_name"], data["email"], data["phone"], data["theme"],
            data["email_alerts"], data["sms_alerts"], data["fraud_alerts"], data["warnings"],
            data["live_monitoring"], data["auto_scan"], data["ai_notifications"], data["fraud_tracking"],
            data["otp_verification"], data["freeze_card"], data["block_card"], data["transaction_limit"],
            data["two_step"], data["login_protection"], data["auto_logout"], data["session_timeout"]
        ))
    db.commit()
    return jsonify({"message": "Settings Saved Successfully"})


@app.route("/get_settings")
def get_settings():
    if "username" not in session:
        return jsonify({})
    username = session["username"]
    cursor.execute("SELECT * FROM settings WHERE username=%s ORDER BY id DESC LIMIT 1", (username,))
    return jsonify(cursor.fetchone() or {})

@app.route("/send_deactivate_otp")
def send_deactivate_otp():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401

    username = session["username"]
    cursor.execute("SELECT email FROM users WHERE username=%s", (username,))
    user = cursor.fetchone()

    otp = str(random.randint(100000, 999999))
    session["deactivate_otp"] = otp
    send_otp_email(user["email"], otp)
    return jsonify({"message": "OTP Sent To Your Email"})

@app.route("/verify_deactivate_otp", methods=["POST"])
def verify_deactivate_otp():
    data = request.get_json()
    otp = data.get("otp")

    if otp == session.get("deactivate_otp"):
        username = session["username"]
        cursor.execute("UPDATE users SET is_active=0 WHERE username=%s", (username,))
        db.commit()
        session.clear()
        return jsonify({"status": "success", "message": "Account Deactivated Successfully"})
    return jsonify({"status": "error", "message": "Invalid OTP"})

@app.route("/send_delete_otp", methods=["GET"])
def send_delete_otp():
    if "username" not in session:
        return jsonify({"status": "error", "message": "Login Required"}), 401

    username = session["username"]
    cursor.execute("SELECT email FROM users WHERE username=%s", (username,))
    user = cursor.fetchone()

    if not user:
        return jsonify({"status": "error", "message": "User profile not found"}), 404

    otp = str(random.randint(100000, 999999))
    session["delete_otp_code"] = otp
    send_otp_email(user["email"], otp)
    return jsonify({"status": "success", "message": "Critical Deletion OTP has been sent to your email."})

@app.route("/verify_delete_otp", methods=["POST"])
def verify_delete_otp():
    if "username" not in session:
        return jsonify({"status": "error", "message": "Login Required"}), 401

    data = request.get_json()
    user_otp = data.get("otp")
    saved_otp = session.get("delete_otp_code")
    username = session["username"]

    if saved_otp and str(user_otp) == str(saved_otp):
        cursor.execute("DELETE FROM users WHERE username = %s", (username,))
        db.commit()
        session.clear()
        return jsonify({"status": "success", "message": "Account has been permanently destroyed from the database."})
    return jsonify({"status": "error", "message": "Invalid Deletion OTP. Access Denied."})

@app.route("/user_management")
def user_management():
    if session.get("role") != "admin":
        return redirect("/dashboard")
    cursor.execute("SELECT id, first_name, last_name, email, role FROM users")
    return render_template("user_management.html", users=cursor.fetchall())

@app.route("/get_users")
def get_users():

    ensure_connection()

    cursor.execute("""
        SELECT id,
               first_name,
               last_name,
               email,
               status,
               role
        FROM users
        ORDER BY id DESC
    """)

    users = cursor.fetchall()

    return jsonify(users)

@app.route("/get_user_stats")
def get_user_stats():

    ensure_connection()

    cursor.execute(
        "SELECT COUNT(*) AS total FROM users"
    )
    total_users = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT COUNT(*) AS total FROM users WHERE is_active=1"
    )
    active_users = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT COUNT(*) AS total FROM users WHERE is_active=0"
    )
    blocked_users = cursor.fetchone()["total"]

    return jsonify({

        "totalUsers": total_users,
        "activeUsers": active_users,
        "blockedUsers": blocked_users
    })

@app.route("/add_user", methods=["POST"])
def add_user():

    data = request.get_json()

    first_name = data.get("first_name")
    last_name = data.get("last_name")
    email = data.get("email")
    role = data.get("role")

    username = email.split("@")[0]

    password = generate_password_hash("temp123")

    cursor.execute("""
    INSERT INTO users
    (
        first_name,
        last_name,
        email,
        username,
        password,
        role,
        status
    )
    VALUES
    (%s,%s,%s,%s,%s,%s,%s)
    """,
    (
        first_name,
        last_name,
        email,
        username,
        password,
        role,
        "Active"
    ))

    db.commit()

    return jsonify({
        "message":"User Added Successfully"
    })

@app.route("/update_user/<int:id>", methods=["POST"])
def update_user(id):
    data = request.get_json()
    full_name = data["name"]
    names = full_name.split(" ", 1)
    first_name = names[0]
    last_name = names[1] if len(names) > 1 else ""
    email = data["email"]
    role = data["role"]

    cursor.execute("""
        UPDATE users SET first_name=%s, last_name=%s, email=%s, role=%s WHERE id=%s
    """, (first_name, last_name, email, role, id))
    db.commit()
    return jsonify({"message": "User Updated Successfully"})

@app.route("/delete_user/<int:id>", methods=["POST"])
def delete_user(id):
    cursor.execute("DELETE FROM users WHERE id=%s", (id,))
    db.commit()
    return jsonify({"message": "User Deleted Successfully"})

@app.route("/more")
def more():
    return render_template("more.html")

@app.route("/get_more_data")
def get_more_data():
    cursor.execute("SELECT COUNT(*) AS total_alerts FROM fraud_alerts")
    fraud_count = cursor.fetchone()["total_alerts"]

    cursor.execute("SELECT fraud_probability FROM fraud_predictions ORDER BY id DESC LIMIT 1")
    risk = cursor.fetchone()
    risk_score = risk["fraud_probability"] if risk else 0

    cursor.execute("SELECT amount, location FROM transactions ORDER BY id DESC LIMIT 1")
    activity = cursor.fetchone()
    activity_text = f"Last Transaction : Rs. {activity['amount']} | {activity['location']}" if activity else "No Activity Found"

    return jsonify({
        "ai_status": "ACTIVE",
        "fraud_count": fraud_count,
        "risk_score": risk_score,
        "activity_text": activity_text,
        "security_status": "Card Protection Enabled"
    })

# 1. Catch-all for dashboard sub-pages (fixes refresh error)
@app.route("/dashboard/<path:page>")
def dashboard_page(page):
    if "username" not in session:
        return redirect("/login")
    profile_name = session.get("username")
    role = session.get("role")
    return render_template("dashboard.html", profile_name=profile_name, role=role,
                           total_transactions=0, fraud_alerts=0, risk_score=0)

# 2. Graceful 404 handler
@app.errorhandler(404)
def page_not_found(e):
    if "username" in session:
        return redirect("/dashboard")
    return redirect("/login")

@app.route("/send_fraud_email_alert", methods=["POST"])
def send_fraud_email_alert():
    if "username" not in session:
        return jsonify({"message": "Login Required"}), 401
    username = session["username"]
    cursor.execute("SELECT email FROM users WHERE username=%s", (username,))
    user = cursor.fetchone()
    if not user or not user["email"]:
        return jsonify({"message": "Email not found"}), 404
    data = request.get_json()
    receiver_email = user["email"]
    body = f"""
Dear {username},

A suspicious transaction has been detected on your account.

Transaction ID: {data.get('transactionId', 'N/A')}
Amount: Rs. {data.get('amount', 'N/A')}
Location: {data.get('location', 'N/A')}
Status: {data.get('status', 'N/A')}
Risk Level: {data.get('risk', 'N/A')}
Fraud Probability: {data.get('probability', 'N/A')}%

If this was not you, please contact support immediately.

Fraud Detection System
    """
    success = send_otp_email(receiver_email, body, subject="⚠ Fraud Alert — Suspicious Transaction Detected")
    if success:
        return jsonify({"message": "Email Alert Sent Successfully"})
    else:
        return jsonify({"message": "Failed to send email"}), 500


@app.route("/logout")
def logout():
    session.clear()
    return redirect("/login")

if __name__ == "__main__":
    app.run(debug=True)