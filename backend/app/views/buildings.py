from app.views import router
from domain import buildings


@router.get("/buildings")
def get_buildings():
    return buildings.get_buildings()


@router.get("/buildings/{building_id}/consumption")
def get_building_consumption(building_id: int):
    return buildings.get_building_consumption(building_id)
