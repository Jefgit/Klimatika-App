import axios from "axios";
import { API_BASE_URL_GEOCODING } from "../constants";

const getGeoLocation = async (location: string) => {
    const data = await axios.get(`${API_BASE_URL_GEOCODING}?name=${location}`);
    return data;
}

export default getGeoLocation;