
import hmac
import os

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException, Depends

from app.schemas import AnalyticsRequest
from app.analytics import calculate_analytics

load_dotenv()

SERVICE_API_KEY = os.getenv("SERVICE_API_KEY")

app = FastAPI(
    title="FinCore Analytics Service",
    description="Independent analytics service for project health, workload, cycle time and delivery.",
    version="1.0.0"
)


def verify_service_token(
    x_service_token: str = Header(default="")
):
    if not SERVICE_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Service authentication is not configured"
        )

    if not hmac.compare_digest(
        x_service_token,
        SERVICE_API_KEY
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid or missing service token"
        )


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "fincore-analytics"
    }


@app.get("/ready")
def readiness_check():
    if not SERVICE_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Service is not configured"
        )

    return {
        "status": "ready",
        "service": "fincore-analytics"
    }


@app.post(
    "/analytics",
    dependencies=[Depends(verify_service_token)]
)
def get_analytics(payload: AnalyticsRequest):
    try:
        result = calculate_analytics(payload)

        return {
            "success": True,
            "data": result
        }

    except Exception:
        return {
            "success": False,
            "error": "Analytics calculation failed"
        }
