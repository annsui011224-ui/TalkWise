# Sessions 路由：記錄承諾與反思
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from database import get_db
from models import Session, Reflection, Card, User
from routers.deps import get_current_user, require_manager

router = APIRouter(prefix="/sessions", tags=["sessions"])


class CommitRequest(BaseModel):
    card_id: Optional[int] = None  # None = 空白驚喜卡


class CommitResponse(BaseModel):
    session_id: int
    card_title: str
    message: str


class ReflectRequest(BaseModel):
    session_id: int
    score: float = Field(..., ge=1, le=5, description="自評分數 1-5")
    note: str = Field(default="", max_length=1000)


class ReflectResponse(BaseModel):
    reflection_id: int
    message: str


@router.post("/commit", response_model=CommitResponse)
def commit_card(
    req: CommitRequest,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(require_manager),
):
    """記錄主管承諾練習的心法（建立 Session）"""
    if req.card_id is not None:
        card = db.query(Card).filter(Card.id == req.card_id).first()
        if not card:
            raise HTTPException(status_code=404, detail="找不到這張心法卡")
        card_title = card.title
    else:
        card_title = "空白驚喜卡"

    new_session = Session(
        user_id=current_user.id,
        card_id=req.card_id,
        committed_at=datetime.utcnow(),
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    return CommitResponse(
        session_id=new_session.id,
        card_title=card_title,
        message=f"太棒了！今天的目標是練習「{card_title}」。祝你 1-1 順利！",
    )


@router.post("/reflect", response_model=ReflectResponse)
def submit_reflection(
    req: ReflectRequest,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(require_manager),
):
    """提交對話後的自評分數與反思筆記"""
    session = db.query(Session).filter(
        Session.id == req.session_id,
        Session.user_id == current_user.id,  # 確保只能反思自己的 Session
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="找不到對應的對話紀錄，或不屬於您的紀錄")

    # 檢查是否已提交過反思
    existing = db.query(Reflection).filter(Reflection.session_id == req.session_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="此次對話已提交過反思")

    reflection = Reflection(
        session_id=req.session_id,
        score=req.score,
        note=req.note,
    )
    db.add(reflection)
    db.commit()
    db.refresh(reflection)

    return ReflectResponse(
        reflection_id=reflection.id,
        message="反思紀錄已儲存！每一次的反思都是最好的成長。✨",
    )
