from fastapi import FastAPI,UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from DB import  get_user , get_all_subjects
from ultralytics import YOLO
import numpy as np
import cv2
from PIL import Image
import io

app = FastAPI(title="Attendance API")

model = YOLO(r"..\model\best.pt")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True, 
    allow_methods=["*"],
    allow_headers=["*"],
)

class LoginData(BaseModel):
    email: str
    password: str


@app.post("/login")
def login(data: LoginData):
    
    user = get_user(data.email)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid email or password")
    else:
        return {
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "name": user["name"]
        }
    }
    

@app.get("/subjects")
def get_subjects():
    return {"subjects": get_all_subjects()}


@app.post("/verify-face")
async def verify_face(file: UploadFile = File(...)):
    img_bytes = await file.read()
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")

    results = model(img)[0]
    
    if len(results.boxes) == 0:
        return {"recognized": False, "reason": "No face detected"}

    cls = int(results.boxes[0].cls[0])

    if cls == 1:
        return {"recognized": True, "reason": "Real Face"}
    else:
        return {"recognized": False, "reason": "Fake Image"}

@app.get("/")
def home():
    return {"message": "Attendance API is running!"} 
