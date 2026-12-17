from fastapi import FastAPI

from app.routers.health import router as health_router

app = FastAPI(title="LedgerFlow API")
app.include_router(health_router, prefix="/api/v1")
