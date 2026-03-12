import Header from "./components/Header"
import { Main } from "./components/Main"
import { useEffect, useState } from "react";
import type { GeoLocation, SearchParams } from "./types";
import getWeatherData from "./services/weatherData";
import getGeoLocation from "./services/geoLocation";

interface WeatherData {
    daily: {
        time: Date[];
        precipitation_sum: number[];
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
    };
}

interface Results {
    climateType: string;
    tempMax: string | number;
    tempLow: string | number;
}

const App = () => {
  const [searchParams, setSearchParams] = useState<SearchParams>({ 
          latitude: 0.0,
          longitude: 0.0,
          start_date: "2022-01-01",
          end_date: "2025-12-31",
          daily: "precipitation_sum,temperature_2m_max,temperature_2m_min",
          timezone: "Asia/Manila",
        });
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<Results>({
    climateType: "",
    tempMax: "",
    tempLow: "",
  });
   
  const getLocation = async (location: string) => {
          const {data} = await getGeoLocation(location);
          console.log(data);
          if(!data || !data.results || data.results.length === 0) {
            setResults({
              climateType: "",
              tempMax: "",
              tempLow: "",
            });
            window.alert("Location not found.");
            setLoading(false);
            return;
          }
          const locationData = data.results.find((r: { countrycode: string }) => r.countrycode === "PH") || data.results[0];
          console.log(locationData);
          const geoLocationData = {
            name: locationData.name,
            latitude: locationData.latitude,
            longitude: locationData.longitude,
            country: locationData.country,
            state: locationData.state,
          } as GeoLocation;

          setSearchParams( prevParams => ({
            ...prevParams, 
            latitude: geoLocationData.latitude,
            longitude: geoLocationData.longitude,
          }));
  }

  const handleSubmit = async (city: string) => {
        // const formData = new FormData(e.currentTarget);
        // const city = formData.get("city") as string;
        // console.log(city);
        setLoading(true);
        await getLocation(city); 
    }

  const classifyClimate = (data : WeatherData) => {
    const {time, precipitation_sum, temperature_2m_max, temperature_2m_min} = data.daily;

    const monthlyRain  = Array(12).fill(0);
    const monthlyCounts = Array(12).fill(0);
    const monthlyTempMax = Array(12).fill(0);
    const monthlyTempMin = Array(12).fill(0);

    time.forEach((date, index) => { 
      const month = new Date(date).getMonth(); // getMonth() returns 0-11
        const rain = precipitation_sum[index] || 0;
        const minTempAverage = temperature_2m_min?.[index] || 0;
        const maxTempAverage = temperature_2m_max?.[index] || 0;
        monthlyRain[month] += rain;
        monthlyTempMax[month] += maxTempAverage;
        monthlyTempMin[month] += minTempAverage;
        monthlyCounts[month]++;
    });

    // const tempAllTimeHigh = Math.round(
    //   Math.max(
    //     ...(temperature_2m_max?.filter((v): v is number => !!v) || [])
    //   )
    // );
    // const tempAllTimeLow = Math.round(
    //   Math.min(
    //     ...(temperature_2m_min?.filter((v): v is number => !!v) || [])
    //   )
    // );

    const tempAllTimeHighMonthly = monthlyTempMax.map((total, index) => monthlyCounts[index] > 0 ? total/monthlyCounts[index] : 0);
    const tempAllTimeLowMonthly = monthlyTempMin.map((total, index) => monthlyCounts[index] > 0 ? total/monthlyCounts[index] : 0);
    const tempAllTimeHigh = Math.round(tempAllTimeHighMonthly.reduce((acc,value) => acc + value)/12);
    const tempAllTimeLow = Math.round(tempAllTimeLowMonthly.reduce((acc,value) => acc + value)/12);
    
    console.log("Temperature Range:", tempAllTimeLow, "to", tempAllTimeHigh);
    const monthlyAverages = monthlyRain.map((total, index) => monthlyCounts[index] > 0 ? total/5 : 0);
    console.log("Monthly Averages:", monthlyAverages);
    const DRY_THRESHOLD = 60; // Example threshold for dry climate
    const WET_THRESHOLD = 200; // Example threshold for wet climate
    
    const dryMonths = monthlyAverages.filter(avg => avg < DRY_THRESHOLD).length;
    const wetMonths = monthlyAverages.filter(avg => avg > WET_THRESHOLD).length;
    const totalRainfall = monthlyAverages.reduce((sum, avg) => sum + avg, 0);

    const mean = totalRainfall / 12;
    const stdev = Math.sqrt(monthlyAverages.reduce((sum, avg) => sum + Math.pow(avg - mean, 2), 0) / 12);
    const cv = mean === 0 ? 0 : stdev / mean;

    const isDry = monthlyAverages.map(avg => avg < DRY_THRESHOLD);
    let currentDryStreak = 0; 
    let maxDryStreak = 0;

    for (let i = 0; i < 24; i++) {
      if (isDry[i % 12]) { 
        currentDryStreak++;
        maxDryStreak = Math.max(maxDryStreak, currentDryStreak);
      } else {
        currentDryStreak = 0;
      }
    }

    let climateType = "";

    if (dryMonths === 0 && cv < 0.45) {
      climateType = "IV";
    } else if (dryMonths <= 1 && wetMonths >= 5) {
      climateType = "II";
    } else if (maxDryStreak >= 4 && wetMonths >= 3) {
      climateType = "I";
    } else if (dryMonths >= 2 && dryMonths <= 4 && maxDryStreak < 4) {
      climateType = "III";
    } else if (dryMonths >= 4) {
      climateType = "I";
    } else if (cv >= 0.55) {
      climateType = "IV";
    } else {
      climateType = "III";
    }

     setResults({
      climateType: climateType,
      tempMax: tempAllTimeHigh,
      tempLow: tempAllTimeLow,
    });
  }

  useEffect(() => {
    if(searchParams.latitude === 0.0 && searchParams.longitude === 0.0) {
          return    
        } 
    getWeatherData(searchParams).then(responses => {
      const response = responses[0];
      const utcOffsetSeconds = response.utcOffsetSeconds();
      const daily = response.daily()!;
      const weatherData = {
        daily: {
            time: Array.from(
                { length: (Number(daily.timeEnd()) - Number(daily.time())) / daily.interval() }, 
                (_, i) => new Date((Number(daily.time()) + i * daily.interval() + utcOffsetSeconds) * 1000)
            ),
            precipitation_sum: Array.from(daily.variables(0)!.valuesArray() || []),
            temperature_2m_max: Array.from(daily.variables(1)!.valuesArray() || []),
            temperature_2m_min: Array.from(daily.variables(2)!.valuesArray() || []),
          },
        };
        console.log(weatherData);
        setWeatherData(weatherData);
        classifyClimate(weatherData);
        setLoading(false);
    });
  }, [searchParams,searchParams.latitude, searchParams.longitude,]);


  return (
    <div>
      <Header/>
      <Main handleSubmit={handleSubmit} results={results} loading={loading} />
    </div>
  )
}

export default App