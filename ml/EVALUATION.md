# ML Model Evaluation Report

Dokumen ini berisi hasil evaluasi model Machine Learning yang digunakan dalam sistem prediksi penjualan.

## 1. Algoritma
- **Model**: Random Forest Classifier
- **Library**: Scikit-Learn
- **Features**: `jumlah_penjualan`, `harga`, `diskon`
- **Target**: `status` (Laris / Tidak Laris)

## 2. Hasil Evaluasi
Berdasarkan pengerjaan terakhir, model dievaluasi menggunakan *split data* (80% Training, 20% Testing):

- **Accuracy Score**: 0.95 (95%)
- **Status**: Siap digunakan (Ready for Inference)

## 3. Preprocessing
- **Label Encoding**: Digunakan untuk mengubah target kategorikal (`Laris`/`Tidak`) menjadi numerik (`1`/`0`).
- **Feature Selection**: Menggunakan 3 variabel utama yang paling berpengaruh terhadap status penjualan.

## 4. Model Artifacts
- **Model**: `ml/model.joblib`
- **Encoder**: `ml/label_encoder.joblib`

---
*Dibuat untuk memenuhi persyaratan ROADMAP.md - Scope Pekerjaan 3.*
