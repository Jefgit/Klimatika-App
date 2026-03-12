export interface SearchParams {
    latitude: string | number;
    longitude: string | number;
    start_date: string;
    end_date: string;
    daily: string;
    timezone: string;
}

export interface GeoLocation {
    name: string;
    latitude: string | number;
    longitude: string | number;
    country: string;
    state?: string;
}

export interface Results {
    climateType: string;
    tempMax: string | number;
    tempLow: string | number;
}