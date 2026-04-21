# JWT 驗證依賴注入
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from database import get_db
from models import User

SECRET_KEY = "talkwise-secret-key-2024-change-in-production"
ALGORITHM = "HS256"

bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """從 JWT Token 中取得目前登入使用者"""
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token 無效")
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token 驗證失敗")

    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="使用者不存在")
    return user


def require_manager(current_user: User = Depends(get_current_user)) -> User:
    """確保只有 manager 角色可以存取"""
    if current_user.role != "manager":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="僅主管可使用此功能")
    return current_user


def require_hrbp(current_user: User = Depends(get_current_user)) -> User:
    """確保只有 hrbp 角色可以存取"""
    if current_user.role != "hrbp":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="僅 HRBP 可使用此功能")
    return current_user
