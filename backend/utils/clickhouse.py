import os
import time

from clickhouse_driver import Client
from datetime import datetime
from demo import meters_demo, consumptions_demo, buildings_demo

CLICKHOUSE_HOST = os.getenv("CLICKHOUSE_HOST", "clickhouse")
CLICKHOUSE_USER = os.getenv("CLICKHOUSE_USER", "default")
CLICKHOUSE_PASSWORD = os.getenv("CLICKHOUSE_PASSWORD", "")


def get_ch_client():
    return Client(
        host=CLICKHOUSE_HOST,
        port=9000,
        user=CLICKHOUSE_USER,
        password=CLICKHOUSE_PASSWORD,
    )


def initialize_demo_data():
    client = get_ch_client()
    existing_count = client.execute("SELECT count() FROM enersee.meters")[0][0]
    if existing_count == 0:
        print("Loading demo data into enersee.meters...")
        buildings_to_insert = []
        meters_to_insert = []
        consumptions_to_insert = []

        for item in meters_demo.METERS_DATA:
            row = {
                "id": item["id"],
                "name": item["name"],
                "utility_type": item["utility_type"],
                "category": item["category"],
                # Convert boolean to Int (0 or 1) for ClickHouse UInt8
                "is_virtual": 1 if item["is_virtual"] else 0,
                "meter_add": item["meter_add"],
                "meter_sub": item["meter_sub"],
                "main_building_id": item["main_building_id"],
            }
            meters_to_insert.append(row)

        for item in consumptions_demo.CONSUMPTIONS_DATA:
            ts_str = item["timestamp"].replace("Z", "+00:00")
            ts_obj = datetime.fromisoformat(ts_str)
            row = {
                "meter_id": item["meter_id"],
                "timestamp": ts_obj,
                "energy_use": item["energy_use"],
            }
            consumptions_to_insert.append(row)

        for item in buildings_demo.BUILDINGS_DATA:
            row = {
                "id": item["id"],
                "name": item["name"],
                "address": item["address"],
            }
            buildings_to_insert.append(row)

        try:
            client.execute(
                """
                INSERT INTO enersee.meters
                (id, name, utility_type, category, is_virtual, meter_add, meter_sub, main_building_id)
                VALUES
                """,
                meters_to_insert,
            )
            client.execute(
                """
                INSERT INTO enersee.consumption
                (meter_id, timestamp, energy_use) 
                VALUES
                """,
                consumptions_to_insert,
            )
            client.execute(
                """
                INSERT INTO enersee.buildings
                (id, name, address) 
                VALUES
                """,
                buildings_to_insert,
            )
            print(
                f"Successfully inserted {len(meters_to_insert)} meters and {len(consumptions_to_insert)} consumption records."
            )
        except Exception as e:
            print(f"Failed to insert demo data: {e}")
    else:
        print("Data already exists in enersee.meters. Skipping demo load.")


def wait_for_clickhouse():
    """Retries connection to ClickHouse until it is ready."""
    retries = 30
    print("Waiting for ClickHouse to be ready")
    while retries > 0:
        try:
            client = get_ch_client()
            # Run a simple query to check connectivity
            client.execute("SELECT 1")
            print("ClickHouse is ready!")
            return client
        except Exception as e:
            print(f"Waiting for ClickHouse... ({e})")
            time.sleep(1)
            retries -= 1
    raise Exception("Could not connect to ClickHouse after 30 seconds")


def initialize_clickhouse():
    wait_for_clickhouse()
    client = get_ch_client()
    client.execute("CREATE DATABASE IF NOT EXISTS enersee")
    client.execute(
        """
        CREATE TABLE IF NOT EXISTS enersee.buildings (
            id UInt64,
            name String,
            address String
        ) ENGINE = ReplacingMergeTree()
        ORDER BY id;
    """
    )
    client.execute(
        """
        CREATE TABLE IF NOT EXISTS enersee.meters (
            id UInt64,
            name String,
            utility_type String,
            category String,
            is_virtual UInt8,
            meter_add Array(UInt64),
            meter_sub Array(UInt64),
            main_building_id UInt64
        ) ENGINE = ReplacingMergeTree()
        ORDER BY id;
    """
    )
    client.execute(
        """
        CREATE TABLE IF NOT EXISTS enersee.consumption (
            meter_id UInt64,
            timestamp DateTime,
            energy_use Float32
        ) ENGINE = ReplacingMergeTree()
        ORDER BY (meter_id, timestamp);
    """
    )

    initialize_demo_data()
