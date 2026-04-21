FROM python:3.11-slim

WORKDIR /app

# 安裝 uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uv/bin

# 複製依賴文件
COPY pyproject.toml .

# 安裝依賴
RUN /uv/bin/uv pip install --system fastapi uvicorn sqlalchemy python-jose[cryptography] passlib[bcrypt] bcrypt==4.0.1 python-multipart

# 複製報原始碼
COPY . .

# 曝露埠
EXPOSE 8000

# 啟動命令
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
