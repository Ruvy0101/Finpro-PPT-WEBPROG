import os
import pickle
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

# Ini trik biar Python pinter nyari file di foldernya sendiri
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(BASE_DIR, "model_kurir_bali_kecamatan.pkl")
vectorizer_path = os.path.join(BASE_DIR, "vectorizer_bali_kecamatan.pkl")

# Load model & vectorizer
try:
    with open(model_path, "rb") as f:
        model = pickle.load(f)
    with open(vectorizer_path, "rb") as f:
        vectorizer = pickle.load(f)
    print("AI Model berhasil di-load!")
except FileNotFoundError as e:
    print(f"ERROR: File gak ketemu! Cek lagi di folder ml_service: {e}")

class DataAlamat(BaseModel):
    address: str

@app.post("/predict")
def get_zone(data: DataAlamat):
    vec = vectorizer.transform([data.address])
    zone = model.predict(vec)[0]
    return {"zone": zone}