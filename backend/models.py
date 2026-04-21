# TalkWise 資料模型
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class User(Base):
    """使用者資料表"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False, default="manager")  # manager | hrbp
    display_name = Column(String, nullable=False, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    sessions = relationship("Session", back_populates="user")


class Card(Base):
    """心法卡片資料表"""
    __tablename__ = "cards"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    tag1_dimension = Column(String)   # 例如：發展個人
    tag1_element = Column(String)     # 例如：回饋對話
    tag2_dimension = Column(String)
    tag2_element = Column(String)
    action_prompt = Column(Text)      # 行動指令（錦囊妙計）
    self_eval_question = Column(Text) # 自評反思題目

    sessions = relationship("Session", back_populates="card")


class Session(Base):
    """主管一次 1-1 對話的會話紀錄"""
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    card_id = Column(Integer, ForeignKey("cards.id"), nullable=True)  # None = 空白驚喜卡
    committed_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="sessions")
    card = relationship("Card", back_populates="sessions")
    reflection = relationship("Reflection", back_populates="session", uselist=False)


class Reflection(Base):
    """1-1 對話後的自評與反思紀錄"""
    __tablename__ = "reflections"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), unique=True, nullable=False)
    score = Column(Float, nullable=False)  # 1-5 分自評分數
    note = Column(Text, default="")        # 感性筆記 (今日亮點)
    created_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("Session", back_populates="reflection")


class DrawCounter(Base):
    """追蹤每位使用者的抽卡次數（用於觸發空白驚喜卡）"""
    __tablename__ = "draw_counters"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    total_draws = Column(Integer, default=0)  # 累計抽卡次數
