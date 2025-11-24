from fastapi import Query, HTTPException
from domain.models.tables import Meter
from app.views import router
from domain import meters, exceptions

@router.post("/meters")
def create_meters(req: list[Meter]):
    return meters.create_meters(req)


@router.get("/meters")
def list_meters(
    limit: int = Query(default=10, ge=1, le=20, description="Number of items to return"),
    offset: int = Query(default=0, ge=0, description="Number of items to skip (start position)"),
):
    return meters.get_meters(limit=limit, offset=offset)


@router.get("/meters/{meter_id}")
def read_meter(meter_id: int):
    try:
        meter_data = meters.get_meter(meter_id)
        return {"meter": meter_data}
    except exceptions.RecordNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception:
        raise HTTPException(status_code=500, detail="An internal server error occurred.")
