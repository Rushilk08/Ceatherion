from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from middleware.error_handler import register_exception_handlers
from routes.complaint_routes import router


app = FastAPI(
    title="CivicAI AI Intelligence & Verification Service",
    version="1.0.0",
    description="Independent complaint image analysis, verification, and routing service.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
register_exception_handlers(app)
app.include_router(router)
