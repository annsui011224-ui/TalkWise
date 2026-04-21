# Reports 路由：月報統計 API（主管個人化 + HRBP 組織總覽）
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DBSession
from sqlalchemy import func, extract
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime, date
from database import get_db
from models import Session, Reflection, Card, User
from routers.deps import get_current_user, require_hrbp

router = APIRouter(prefix="/reports", tags=["reports"])

# 雷達圖維度定義（對應 Excel 第二分頁）
RADAR_DIMENSIONS = {
    "帶領團隊": ["組建團隊", "目標衡量", "團隊文化", "部門合作"],
    "發展個人": ["以身作則", "理解支持", "發展連結", "回饋對話"],
    "完成任務": ["任務目標", "資源整合", "進度衡量", "風險管理", "回顧優化"],
}


class RadarData(BaseModel):
    labels: List[str]           # 13 個 Element 名稱
    dimensions: List[str]       # 對應的 Dimension 名稱
    values: List[int]           # 練習次數


class ManagerMonthlyReport(BaseModel):
    year: int
    month: int
    display_name: str
    total_sessions: int         # 當月對話總次數
    total_reflections: int      # 當月完成反思次數
    avg_score: Optional[float]  # 當月自評平均分
    radar: RadarData


class OrgReport(BaseModel):
    year: int
    month: int
    total_managers: int         # 使用系統的主管人數
    total_sessions: int         # 全組織對話次數
    total_reflections: int
    avg_score: Optional[float]
    radar: RadarData


def _build_radar(sessions: list) -> RadarData:
    """依據 Sessions 的心法卡片標籤，統計各 Element 練習次數"""
    counts: Dict[str, int] = {}
    for dim, elements in RADAR_DIMENSIONS.items():
        for el in elements:
            counts[el] = 0

    for s in sessions:
        if s.card:
            for el in [s.card.tag1_element, s.card.tag2_element]:
                if el and el in counts:
                    counts[el] += 1

    labels = []
    dimensions = []
    values = []
    for dim, elements in RADAR_DIMENSIONS.items():
        for el in elements:
            labels.append(el)
            dimensions.append(dim)
            values.append(counts.get(el, 0))

    return RadarData(labels=labels, dimensions=dimensions, values=values)


@router.get("/monthly", response_model=ManagerMonthlyReport)
def get_manager_monthly_report(
    year: Optional[int] = None,
    month: Optional[int] = None,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """取得主管當月個人化成長報告"""
    now = datetime.utcnow()
    year = year or now.year
    month = month or now.month

    sessions = db.query(Session).filter(
        Session.user_id == current_user.id,
        extract("year", Session.committed_at) == year,
        extract("month", Session.committed_at) == month,
    ).all()

    reflections = [s.reflection for s in sessions if s.reflection]
    avg_score = None
    if reflections:
        avg_score = round(sum(r.score for r in reflections) / len(reflections), 2)

    return ManagerMonthlyReport(
        year=year,
        month=month,
        display_name=current_user.display_name,
        total_sessions=len(sessions),
        total_reflections=len(reflections),
        avg_score=avg_score,
        radar=_build_radar(sessions),
    )


@router.get("/org", response_model=OrgReport)
def get_org_report(
    year: Optional[int] = None,
    month: Optional[int] = None,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(require_hrbp),  # 僅 HRBP 可存取
):
    """取得組織去識別化月報（僅 HRBP 角色可用）"""
    now = datetime.utcnow()
    year = year or now.year
    month = month or now.month

    # 只統計 manager 角色的對話
    manager_ids = [u.id for u in db.query(User).filter(User.role == "manager").all()]
    sessions = db.query(Session).filter(
        Session.user_id.in_(manager_ids),
        extract("year", Session.committed_at) == year,
        extract("month", Session.committed_at) == month,
    ).all()

    reflections = [s.reflection for s in sessions if s.reflection]
    avg_score = None
    if reflections:
        avg_score = round(sum(r.score for r in reflections) / len(reflections), 2)

    # 計算使用的主管人數（去識別化）
    active_managers = len(set(s.user_id for s in sessions))

    return OrgReport(
        year=year,
        month=month,
        total_managers=active_managers,
        total_sessions=len(sessions),
        total_reflections=len(reflections),
        avg_score=avg_score,
        radar=_build_radar(sessions),
    )
