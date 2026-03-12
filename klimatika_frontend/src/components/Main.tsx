import React, { useState } from "react";
import type { Results } from "../types";
interface MainProps {
    handleSubmit: (city: string) => void;
    results?: Results;
    loading?: boolean;
}

export const Main = ({ handleSubmit, results, loading }: MainProps) => {
    const [city, setCity] = useState<string>("");

    const onSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        handleSubmit(city);
        // setCity("");
    }
  return (
    <main className=" bg-secondary-violet h-screen flex-col items-center justify-center">
        <div className="flex flex-col items-center justify-center h-1/2">
            <form className=" bg-secondary-blue flex gap-4 items-center justify-center p-4 rounded-lg shadow-md"
                onSubmit={onSubmit} 
            >
                <input className="h-18 text-4xl p-2 bg-white rounded-md" type="text" placeholder="Enter location" 
                    name="city" value={city} onChange={(e) => setCity(e.target.value)}
                />
                <button 
                    type="submit" 
                    className="flex items-center justify-center gap-3 w-55 bg-primary-violet rounded-md text-white p-4 text-4xl"
                >
                    {loading && <div className="rounded-full w-5 h-5 border-3 border-t-transparent
                     border-blue-200 animate-spin"></div>}
                    {loading ? "Loading..." : "Search"}
                </button>
            </form>
        </div>
        <div className="mt-2 flex flex-col items-center justify-center gap-4">
            <p className="text-2xl text-white">Climate Type : {results?.climateType}</p>
            <p className="text-2xl text-white">
                Temperature Range : { 
                    results?.tempLow != "" && results?.tempMax !="" 
                    ? `${results?.tempLow} to ${results?.tempMax} °C` 
                    : "" 
                }
            </p>
        </div>      
    </main>
  )
}
