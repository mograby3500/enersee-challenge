from fastapi import APIRouter
router = APIRouter()

from . import buildings, meters, consumptions
