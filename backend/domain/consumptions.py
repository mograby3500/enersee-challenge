from utils.clickhouse import get_ch_client
from domain import meters, exceptions


def get_consumption(meter_id: int):
    client = get_ch_client()

    try:
        meter_data = meters.get_meter(meter_id)
    except exceptions.RecordNotFoundError:
        return []

    if meter_data["is_virtual"]:
        meters_to_aggregate = (
            meter_data["meter_add"] + meter_data["meter_sub"]
        )
        consumption = {}
        for child_id in meters_to_aggregate:
            consumptions = get_consumption(child_id)
            for entry in consumptions:
                ts = entry["timestamp"]
                if ts not in consumption:
                    consumption[ts] = 0.0
                consumption[ts] += entry["energy_use"] * (
                    1 if child_id in meter_data["meter_add"] else -1
                )

        aggregated_consumption = [
            {"timestamp": ts, "energy_use": energy_use}
            for ts, energy_use in sorted(consumption.items())
        ]
        return aggregated_consumption

    result = client.execute(
        """
        SELECT timestamp, energy_use FROM enersee.consumption
        WHERE meter_id = %(meter_id)s
        ORDER BY timestamp
    """,
        {"meter_id": meter_id},
    )
    consumption = []
    for row in result:
        consumption.append({"timestamp": row[0].isoformat(), "energy_use": row[1]})

    return consumption
