"""FastAPI application composition root for ChatPatrimoineAcadien."""

import logging

from dotenv import load_dotenv

from backend.core.app_factory import create_chat_app
from backend.domain.config import CLIENT_BUILD_DIR
from backend.domain.routes import router as patrimoine_router

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)

app = create_chat_app(
    title="Images patrimoniales",
    version="0.2.0",
    client_build_dir=CLIENT_BUILD_DIR,
    api_routers=(patrimoine_router,),
)
