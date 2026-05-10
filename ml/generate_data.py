import pandas as pd
import numpy as np

# Set seed for reproducibility
np.random.seed(42)

# Generate synthetic data
n_samples = 100
product_names = [f"Product {chr(65+i)}" for i in range(26)] * 4
product_names = product_names[:n_samples]

data = {
    'product_id': range(1, n_samples + 1),
    'product_name': product_names,
    'jumlah_penjualan': np.random.randint(5, 100, n_samples),
    'harga': np.random.randint(10000, 500000, n_samples),
    'diskon': np.random.randint(0, 50, n_samples),
}

# Define status based on sales volume (simplified logic for training)
# status = 'Laris' if jumlah_penjualan > 50 else 'Tidak'
# Adding some noise to make it interesting
df = pd.DataFrame(data)
df['status'] = df.apply(lambda row: 'Laris' if row['jumlah_penjualan'] > 50 + np.random.randint(-10, 10) else 'Tidak', axis=1)

# Save to CSV
df.to_csv('data/sales_data.csv', index=False)
print("Created data/sales_data.csv with 100 samples.")
