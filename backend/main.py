from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os

# Import Core
from auth import get_current_user
from schemas import Token, PredictionInput
from database import engine, get_db, Base
import models

# Import Services
from services.auth_service import login_user_service
from services.sales_service import get_sales_data_service, get_trend_service, predict_service, get_prediction_history_service

# Initialize Database
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="SalesHub AI - Enterprise Edition")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    return login_user_service(form_data)

@app.get("/sales")
async def get_sales(
    page: int = 1, 
    size: int = 10, 
    search: str = "", 
    sort_by: str = "product_id", 
    order: str = "asc",
    user: str = Depends(get_current_user)
):
    return get_sales_data_service(page, size, search, sort_by, order)

@app.get("/sales/trend")
async def get_trend(user: str = Depends(get_current_user)):
    return get_trend_service()

@app.post("/predict")
async def predict(
    input_data: PredictionInput, 
    user: str = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return predict_service(input_data, user, db)

@app.get("/predict/history")
async def get_history(
    user: str = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_prediction_history_service(db, user)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8888)
