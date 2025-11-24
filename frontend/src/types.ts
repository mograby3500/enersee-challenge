export interface Meter {
  id: number;
  name: string;
  utility_type: string;
  category: string;
  is_virtual: boolean;
  meter_add: number[];
  meter_sub: number[];
  building_id: number;
}

export interface ConsumptionData {
  meter_id: number;
  timestamp: string;
  energy_use: number;
}

export interface BuildingTotal {
  name: string;
  total_consumption: number;
  unit: string;
}

export interface Building {
  id: number;
  name: string;
  address: string;
}

export interface ConsumptionPoint {
  timestamp: string;
  energy_use: number;
}

export interface BuildingDetails {
  building_id: number;
  totals: {
    total: number;
    grid: number;
    solar: number;
    injection: number;
  };
  total_consumption: ConsumptionPoint[];
  grid_consumption: ConsumptionPoint[];
  solar_consumption: ConsumptionPoint[];
  injection_consumption: ConsumptionPoint[];
}

export interface BuildingChartDataPoint {
  timestamp: string;
  total: number;
  grid: number;
  solar: number;
  injection: number;
}