from domain.exceptions import RecordNotFoundError
from domain.models.tables import Meter
from utils.clickhouse import get_ch_client


def create_meters(meters: list[Meter]):
    client = get_ch_client()
    meters_data = [
        {
            "id": meter.id,
            "name": meter.name,
            "utility_type": meter.utility_type,
            "category": meter.category,
            "is_virtual": 1 if meter.is_virtual else 0,
            "meter_add": meter.meter_add,
            "meter_sub": meter.meter_sub,
            "main_building_id": meter.main_building_id,
        }
        for meter in meters
    ]
    client.execute(
        """
        INSERT INTO enersee.meters (id, name, utility_type, category, is_virtual, meter_add, meter_sub, main_building_id)
        VALUES
    """,
        meters_data,
    )


def get_meters(limit: int, offset: int):
    client = get_ch_client()
    sql_query = f"""
        SELECT
            id, name, utility_type, category, is_virtual, meter_add, meter_sub, main_building_id
        FROM enersee.meters
        ORDER BY id
        LIMIT {limit} OFFSET {offset}
    """
    result = client.execute(sql_query)
    count_result = client.execute("SELECT count() FROM enersee.meters")
    total_count = count_result[0][0] if count_result else 0
    meters = [
        {
            "id": row[0],
            "name": row[1],
            "utility_type": row[2],
            "category": row[3],
            "is_virtual": bool(row[4]),
            "meter_add": row[5],
            "meter_sub": row[6],
            "main_building_id": row[7],
        }
        for row in result
    ]
    return {
        "total_count": total_count,
        "meters": meters,
    }


def get_meter(meter_id: int):
    client = get_ch_client()
    result = client.execute(
        """
        SELECT
            id, name, utility_type, category, is_virtual, meter_add,
            meter_sub, main_building_id
        FROM enersee.meters 
        WHERE id = %(meter_id)s
    """,
        {"meter_id": meter_id},
    )
    if not result:
        raise RecordNotFoundError(f"Meter with ID {meter_id} not found.")

    row = result[0]
    meter = {
        "id": row[0],
        "name": row[1],
        "utility_type": row[2],
        "category": row[3],
        "is_virtual": bool(row[4]),
        "meter_add": row[5],
        "meter_sub": row[6],
        "main_building_id": row[7],
    }
    return meter
