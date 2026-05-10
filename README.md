# SalesHub: Mini AI Sales Prediction System

Sistem prediksi penjualan cerdas berbasis Machine Learning untuk membantu manajemen inventaris dan strategi pemasaran.

## Fitur Utama
- **Dashboard Overview**: Visualisasi statistik dan tren penjualan mingguan.
- **Inventory Management**: Tabel data penjualan dengan server-side pagination, sorting, dan filtering.
- **AI Intelligence Engine**: Prediksi status produk (Laris/Tidak) menggunakan model Random Forest.
- **Enterprise UI**: Dukungan mode Dark/Light dan desain SaaS premium.
- **Data Export**: Ekspor data inventaris ke format CSV.

## Tech Stack
- **Frontend**: React JS, Tailwind CSS, Recharts.
- **Backend**: Python 3.8+, FastAPI, Pandas, JWT.
- **Machine Learning**: Scikit-Learn, Joblib.
- **Database**: CSV (Flat-file).

## Quick Start with Docker
Jika Anda sudah menginstal Docker, Anda bisa menjalankan seluruh sistem (Frontend & Backend) dengan satu perintah:
```bash
docker-compose up --build
```
- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend API: [http://localhost:8888](http://localhost:8888)
- Swagger Docs: [http://localhost:8888/docs](http://localhost:8888/docs)

### Kredensial Login
Gunakan akun berikut untuk masuk ke dashboard:
- **Username**: `admin`
- **Password**: `password123`

---

## Cara Menjalankan Manual (Local)
```bash
cd backend
# Buat & Aktifkan Virtual Environment
python3 -m venv venv
source venv/bin/activate  # Untuk Mac/Linux
# venv\Scripts\activate     # Untuk Windows

# Install Dependensi
pip install -r requirements.txt
python main.py
```
*Backend akan berjalan di `http://localhost:8888`*

### API Documentation
Sistem ini dilengkapi dengan dokumentasi interaktif otomatis:
- **Swagger UI**: [http://localhost:8888/docs](http://localhost:8888/docs)
- **ReDoc**: [http://localhost:8888/redoc](http://localhost:8888/redoc)

### 2. Persiapan Frontend
```bash
cd frontend
npm install
npm run dev
```
*Frontend akan berjalan di `http://localhost:5173`*

### 3. Training ML (Opsional)
```bash
python ml/train_model.py
```

## Design Decisions
- **Random Forest**: Dipilih karena kemampuannya menangani hubungan non-linear antara harga, diskon, dan volume penjualan dengan akurasi tinggi.
- **FastAPI**: Digunakan untuk performa tinggi (asynchronous support) dan dokumentasi otomatis (Swagger).
- **JWT Auth**: Implementasi keamanan standar industri untuk aplikasi web modern.
- **Server-side Processing**: Pagination dan pencarian dilakukan di backend menggunakan Pandas untuk simulasi penanganan dataset besar.

## Asumsi
1. Data CSV diasumsikan selalu valid dan memiliki kolom yang sesuai dengan spesifikasi.
2. User "admin" dengan password "password123" digunakan sebagai kredensial dummy.
3. Model ML dilatih dengan dataset yang tersedia dan disimpan dalam format `.joblib` untuk efisiensi loading di API.

---
