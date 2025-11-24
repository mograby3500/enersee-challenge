import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from utils.clickhouse import initialize_clickhouse
from app.views import router

app = FastAPI(title="Enersee Challenge Backend", swagger_ui_parameters={"syntaxHighlight": False})
origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    initialize_clickhouse()


app.include_router(router)


@app.get("/health")
def health():
    return {"status": "ok"}
