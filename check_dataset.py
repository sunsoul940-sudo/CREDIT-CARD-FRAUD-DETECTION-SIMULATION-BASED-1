import pandas as pd

df = pd.read_csv("dataset/project_dataset.csv")

print(df.head())
print(df.info())
print(df["Class"].value_counts())