import pandas as pd
import joblib
import os
from fastapi import HTTPException
from sqlalchemy.orm import Session
import models
from datetime import datetime

# Constants & Paths
CURRENT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if os.path.exists(os.path.join(CURRENT_DIR, 'data')):
    PROJECT_ROOT = CURRENT_DIR
else:
    PROJECT_ROOT = os.path.dirname(CURRENT_DIR)

DATA_PATH = os.path.join(PROJECT_ROOT, 'data', 'sales_data.csv')
MODEL_PATH = os.path.join(PROJECT_ROOT, 'ml', 'model.joblib')
LE_PATH = os.path.join(PROJECT_ROOT, 'ml', 'label_encoder.joblib')

# Load ML Model
try:
    model = joblib.load(MODEL_PATH)
    le = joblib.load(LE_PATH)
except Exception as e:
    print(f"Error loading model artifacts: {e}")
    model, le = None, None

def get_sales_data_service(page: int, size: int, search: str, sort_by: str, order: str):
    try:
        df = pd.read_csv(DATA_PATH)
        if search:
            df = df[df['product_name'].str.contains(search, case=False, na=False)]
        
        stats = {
            "total_products": len(df),
            "laris_count": int(len(df[df['status'] == 'Laris'])),
            "tidak_laris_count": int(len(df[df['status'] == 'Tidak'])),
            "avg_discount": round(float(df['diskon'].mean()), 1) if not df.empty else 0
        }

        if sort_by in df.columns:
            df = df.sort_values(by=sort_by, ascending=(order == "asc"))

        total = len(df)
        start = (page - 1) * size
        end = start + size
        paged_df = df.iloc[start:end]

        return {
            "data": paged_df.to_dict(orient="records"),
            "total": total,
            "page": page,
            "total_pages": (total // size) + (1 if total % size > 0 else 0),
            "stats": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def get_trend_service():
    return [
        {"name": "Mon", "sales": 40}, {"name": "Tue", "sales": 30},
        {"name": "Wed", "sales": 65}, {"name": "Thu", "sales": 45},
        {"name": "Fri", "sales": 90}, {"name": "Sat", "sales": 70},
        {"name": "Sun", "sales": 85}
    ]

def predict_service(input_data, username: str, db: Session):
    if not model or not le:
        raise HTTPException(status_code=500, detail="ML Model not loaded")
    
    try:
        features = [[input_data.jumlah_penjualan, input_data.harga, input_data.diskon]]
        prediction_encoded = model.predict(features)
        prediction_label = le.inverse_transform(prediction_encoded)[0]
        
        # SIMPAN KE DATABASE
        db_history = models.PredictionHistory(
            username=username,
            jumlah_penjualan=input_data.jumlah_penjualan,
            harga=input_data.harga,
            diskon=input_data.diskon,
            prediction_result=prediction_label
        )
        db.add(db_history)
        db.commit()
        db.refresh(db_history)
        
        return {"prediction": prediction_label}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

def get_prediction_history_service(db: Session, username: str):
    # Mengambil 10 riwayat terakhir
    history = db.query(models.PredictionHistory).order_by(models.PredictionHistory.created_at.desc()).limit(10).all()
    return history
