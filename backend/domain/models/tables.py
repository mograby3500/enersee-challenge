from pydantic import BaseModel


class Meter(BaseModel):
    id: int
    name: str
    utility_type: str
    category: str
    is_virtual: bool
    meter_add: list[int] = []
    meter_sub: list[int] = []
    main_building_id: int
