from sqlalchemy import Column, Integer, String, Float, DateTime
from database import Base
from datetime import datetime

class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String)
    jumlah_penjualan = Column(Integer)
    harga = Column(Integer)
    diskon = Column(Integer)
    prediction_result = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
