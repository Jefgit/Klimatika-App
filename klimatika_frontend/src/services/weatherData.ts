import { fetchWeatherApi } from "openmeteo";
import type { SearchParams } from "../types";
import { API_BASE_URL } from "../constants";

const getWeatherData = async (searchParams: SearchParams | null) => {
    if (!searchParams) {
        throw new Error("Invalid search parameters");
    }
    const data = await fetchWeatherApi(API_BASE_URL, searchParams);
    return data;
}

export default getWeatherData;
