# Cards 路由：抽卡 API
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import random
from database import get_db
from models import Card, DrawCounter
from routers.deps import get_current_user
from models import User

router = APIRouter(prefix="/cards", tags=["cards"])

SURPRISE_CARD_EVERY = 5  # 每 5 次出現 1 次空白驚喜卡


class CardResponse(BaseModel):
    id: Optional[int]
    title: str
    action_prompt: str
    self_eval_question: str
    tag1_dimension: Optional[str]
    tag1_element: Optional[str]
    tag2_dimension: Optional[str]
    tag2_element: Optional[str]
    is_surprise: bool

    class Config:
        from_attributes = True


@router.get("/draw", response_model=CardResponse)
def draw_card(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    隨機抽取一張心法卡片。
    每 5 次抽卡出現一次「空白驚喜卡」，讓主管自由決定練習方向。
    """
    counter = db.query(DrawCounter).filter(DrawCounter.user_id == current_user.id).first()
    if not counter:
        counter = DrawCounter(user_id=current_user.id, total_draws=0)
        db.add(counter)
        db.commit()
        db.refresh(counter)

    counter.total_draws += 1
    db.commit()

    # 每 5 次固定給空白驚喜卡
    if counter.total_draws % SURPRISE_CARD_EVERY == 0:
        return CardResponse(
            id=None,
            title="✨ 空白驚喜卡",
            action_prompt="這次的對話，由你來決定今天的重心。放下框架，跟隨直覺。",
            self_eval_question="今天你自己選擇了什麼練習方向？有什麼發現？",
            tag1_dimension=None, tag1_element=None,
            tag2_dimension=None, tag2_element=None,
            is_surprise=True,
        )

    # 一般隨機抽卡
    cards = db.query(Card).all()
    if not cards:
        raise HTTPException(status_code=404, detail="尚未建立任何心法卡片")
    card = random.choice(cards)
    return CardResponse(
        id=card.id,
        title=card.title,
        action_prompt=card.action_prompt,
        self_eval_question=card.self_eval_question,
        tag1_dimension=card.tag1_dimension,
        tag1_element=card.tag1_element,
        tag2_dimension=card.tag2_dimension,
        tag2_element=card.tag2_element,
        is_surprise=False,
    )
