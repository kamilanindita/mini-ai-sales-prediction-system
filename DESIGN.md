# System Design - SalesHub AI

Dokumen ini menjelaskan arsitektur sistem dan alur data untuk **Mini AI Sales Prediction System**.

## 1. Arsitektur Sistem

Sistem ini dibangun dengan arsitektur **Client-Server** yang memisahkan antara antarmuka pengguna, logika bisnis, dan modul Machine Learning.

```mermaid
graph TD
    subgraph Frontend
        A[React JS + Tailwind]
    end
    
    subgraph Backend
        B[FastAPI Python]
        C[Random Forest Model]
        D[JWT Auth]
    end
    
    subgraph Data_Storage
        E[(sales_data.csv)]
    end
    
    A -- REST API (JWT) --> B
    B -- Load Model --> C
    B -- Read/Process --> E
    C -- Prediction Results --> B
    B -- JSON Response --> A
```

## 2. Komponen Utama

- **Frontend (React JS)**: Mengelola state aplikasi, routing, dan visualisasi data menggunakan Recharts. Berkomunikasi dengan backend menggunakan Axios dengan header Bearer Token (JWT).
- **Backend (FastAPI)**: Bertindak sebagai middleware yang menangani otentikasi, pengolahan data CSV (Pandas), dan serving hasil prediksi ML.
- **Machine Learning (Scikit-Learn)**: Menggunakan algoritma **Random Forest Classifier** yang dilatih untuk mengklasifikasikan produk menjadi "Laris" atau "Tidak Laris" berdasarkan fitur `jumlah_penjualan`, `harga`, dan `diskon`.
- **Data Source**: Menggunakan file CSV lokal sebagai sumber data utama (Flat-file database).

## 3. Alur Data (Data Flow)

1. **Authentication**: User melakukan login -> Backend memvalidasi dummy user -> Mengembalikan JWT.
2. **Dashboard Data**: Frontend meminta data penjualan -> Backend membaca `sales_data.csv` -> Menghitung statistik global (Pandas) -> Mengirim JSON ke Frontend.
3. **AI Prediction**:
   - User memasukkan parameter produk di form.
   - Frontend mengirim POST request ke `/predict`.
   - Backend memuat `model.joblib` dan melakukan inferensi menggunakan input user.
   - Hasil prediksi dikembalikan ke user secara real-time.

---
*Dibuat untuk memenuhi persyaratan ROADMAP.md - Scope Pekerjaan 1.*
