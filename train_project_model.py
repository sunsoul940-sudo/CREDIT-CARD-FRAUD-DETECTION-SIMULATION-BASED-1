import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.ensemble import IsolationForest

import joblib

print("Loading Dataset...")

df = pd.read_csv("dataset/project_dataset.csv")

print(df.head())

# Encode CardType
card_encoder = LabelEncoder()
df["CardType"] = card_encoder.fit_transform(df["CardType"])

# Encode Location
location_encoder = LabelEncoder()
df["Location"] = location_encoder.fit_transform(df["Location"])

# Features
X = df[
    [
        "CardType",
        "Location",
        "Amount",
        "Hour"
    ]
]

# Target
y = df["Class"]

print("Splitting Dataset...")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

print("Training Logistic Regression...")

lr_model = LogisticRegression(max_iter=1000)
lr_model.fit(X_train, y_train)

print("Training Random Forest...")

rf_model = RandomForestClassifier(
    n_estimators=100
)

rf_model.fit(X_train, y_train)

print("Training Isolation Forest...")

iso_model = IsolationForest(
    contamination=0.002
)

iso_model.fit(X_train)

print("Saving Models...")

joblib.dump(
    lr_model,
    "models/logistic_regression.pkl"
)

joblib.dump(
    rf_model,
    "models/random_forest.pkl"
)

joblib.dump(
    iso_model,
    "models/isolation_forest.pkl"
)

joblib.dump(
    card_encoder,
    "models/card_encoder.pkl"
)

joblib.dump(
    location_encoder,
    "models/location_encoder.pkl"
)

print("Models Saved Successfully")