import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.ai.provider import AssistantProvider, MockAssistant
from app.api.routes import router
from app.api.phase_two import router as phase_two_router
from app.core.config import Settings
from app.database.session import Base, create_database


def create_app(settings: Settings | None = None, assistant: AssistantProvider | None = None) -> FastAPI:
    settings = settings or Settings.from_env()
    engine, sessions = create_database(settings.database_url)

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        try:
            Base.metadata.create_all(engine)
            yield
        finally:
            engine.dispose()

    app = FastAPI(title="RedPath AI", version="0.1.0", lifespan=lifespan)
    app.state.sessions = sessions
    app.state.assistant = assistant if assistant is not None else MockAssistant()
    app.add_middleware(
        CORSMiddleware, allow_origins=list(settings.cors_origins),
        allow_methods=["GET", "POST", "PUT", "DELETE"], allow_headers=["Content-Type"],
    )
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=list(settings.trusted_hosts))

    @app.exception_handler(SQLAlchemyError)
    async def database_error(request: Request, exc: SQLAlchemyError):
        logging.getLogger(__name__).error("Database operation failed: %s", type(exc).__name__)
        return JSONResponse(status_code=503, content={"detail": "Veritabanına erişilemedi. Lütfen tekrar deneyin."})

    app.include_router(router)
    app.include_router(phase_two_router)
    return app


app = create_app()
