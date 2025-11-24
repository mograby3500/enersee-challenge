from utils.clickhouse import get_ch_client
from domain.meters import get_meter
from domain.consumptions import get_consumption


def get_buildings():
    client = get_ch_client()
    result = client.execute("SELECT id, name, address FROM enersee.buildings")
    buildings = [{"id": row[0], "name": row[1], "address": row[2]} for row in result]
    return {"buildings": buildings}


def get_building_consumption(building_id: int):
    client = get_ch_client()
    result = client.execute(
        """
        SELECT m.id
        FROM enersee.meters m
        WHERE m.main_building_id = %(building_id)s
        AND m.is_virtual = 0
    """,
        {"building_id": building_id},
    )
    meter_ids = [row[0] for row in result]

    total_consumption = {}
    grid_consumption = {}
    solar_consumption = {}
    injection_consumption = {}
    totals = {"total": 0.0, "grid": 0.0, "solar": 0.0, "injection": 0.0}
    for mid in meter_ids:
        meter = get_meter(mid)
        consumptions = get_consumption(mid)
        sign = 1
        if meter["category"] == "GRID":
            target_dict = grid_consumption
        elif meter["category"] == "SOLAR":
            target_dict = solar_consumption
        elif meter["category"] == "INJECTION":
            target_dict = injection_consumption
            sign = -1
        else:
            continue

        for entry in consumptions:
            ts = entry["timestamp"]
            energy_use = entry["energy_use"] * sign
            if ts not in total_consumption:
                total_consumption[ts] = 0.0
            total_consumption[ts] += energy_use
            totals["total"] += energy_use

            if ts not in target_dict:
                target_dict[ts] = 0.0
            target_dict[ts] += energy_use
            totals[meter["category"].lower()] += energy_use

    def dict_to_sorted_list(consumption_dict):
        return [
            {"timestamp": ts, "energy_use": energy_use}
            for ts, energy_use in sorted(consumption_dict.items())
        ]

    return {
        "building_id": building_id,
        "totals": totals,
        "total_consumption": dict_to_sorted_list(total_consumption),
        "grid_consumption": dict_to_sorted_list(grid_consumption),
        "solar_consumption": dict_to_sorted_list(solar_consumption),
        "injection_consumption": dict_to_sorted_list(injection_consumption),
    }
