import pandas as pd
import random

print("Loading Original Dataset...")

df = pd.read_csv("dataset/creditcard.csv")

print("Dataset Loaded")

locations = [
    "Lahore",
    "Karachi",
    "Islamabad",
    "Multan",
    "Dubai",
    "Turkey",
    "Canada"
    "USA",
    "London"
]

card_types = [
    "Visa",
    "MasterCard"
]

print("Creating Project Fields...")

# Random Location
df["Location"] = [
    random.choice(locations)
    for _ in range(len(df))
]

# Random Card Type
df["CardType"] = [
    random.choice(card_types)
    for _ in range(len(df))
]

# Convert Time into Hour (0-23)
df["Hour"] = (
    (df["Time"] / 3600) % 24
).astype(int)

# Final Project Dataset
project_df = df[
    [
        "CardType",
        "Location",
        "Amount",
        "Hour",
        "Class"
    ]
]

project_df.to_csv(
    "dataset/project_dataset.csv",
    index=False
)

print("Project Dataset Created Successfully")
print(project_df.head())
print(project_df.shape)