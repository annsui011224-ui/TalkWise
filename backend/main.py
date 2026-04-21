# TalkWise FastAPI 主應用
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models
from seed import init_db
import os
from routers import auth, cards, sessions, reports

# 嘗試初始化資料庫與種子資料
try:
    models.Base.metadata.create_all(bind=engine)
    init_db()
except Exception as e:
    print(f"資料庫初始化跳過或發生錯誤: {e}")

app = FastAPI(
    title="TalkWise API",
    description="TalkWise 對話錦囊後端 API",
    version="1.0.0",
)

# CORS 設定：生產環境需允許前端 Vercel 網址
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 掛載路由
app.include_router(auth.router)
app.include_router(cards.router)
app.include_router(sessions.router)
app.include_router(reports.router)


@app.get("/")
def root():
    return {"message": "TalkWise API 已啟動 🚀", "docs": "/docs"}
