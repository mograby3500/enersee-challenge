from app.views import router
from domain import consumptions


@router.get("/consumption/{meter_id}")
def get_consumption(meter_id: int):
    """
    Returns a list of consumption records with timestamps and energy use.
    If meter is not found, returns an empty list.
    """
    res = consumptions.get_consumption(meter_id)
    return {"meter_id": meter_id, "consumption": res}
