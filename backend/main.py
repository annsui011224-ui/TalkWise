# TalkWise FastAPI 主應用
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models
from seed import init_db
from routers import auth, cards, sessions, reports

# 初始化資料庫與種子資料
models.Base.metadata.create_all(bind=engine)
init_db()

app = FastAPI(
    title="TalkWise API",
    description="TalkWise 對話錦囊後端 API",
    version="1.0.0",
)

# CORS 設定（開發時允許 localhost:5173 前端）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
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
