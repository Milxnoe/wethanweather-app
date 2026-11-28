
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // 1. Get city name from the website
    const city = request.nextUrl.searchParams.get("city");

    if (!city || city.trim().length < 2) {
      return NextResponse.json(
        { error: "Please enter a valid city." },
        { status: 400 }
      );
    }

    // 2. Search for the city's coordinates
    const geoURL =
      "https://geocoding-api.open-meteo.com/v1/search" +
      "?name=" + encodeURIComponent(city.trim()) +
      "&count=1&language=en&format=json";

    const geoResponse = await fetch(geoURL, {
      cache: "no-store",
    });

    if (!geoResponse.ok) {
      throw new Error("Geocoding API failed");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results?.length) {
      return NextResponse.json(
        { error: "City not found." },
        { status: 404 }
      );
    }

    const location = geoData.results[0];

    // 3. Retrieve weather using coordinates
    const weatherURL =
      "https://api.open-meteo.com/v1/forecast" +
      "?latitude=" + location.latitude +
      "&longitude=" + location.longitude +
      "&current=temperature_2m,weather_code," +
"relative_humidity_2m,apparent_temperature," +
"wind_speed_10m,precipitation,is_day" +
"&hourly=temperature_2m,precipitation_probability" +
"&daily=temperature_2m_max,temperature_2m_min," +
"sunrise,sunset,uv_index_max" +
"&temperature_unit=fahrenheit" +
"&wind_speed_unit=mph" +
"&precipitation_unit=inch" +
"&timezone=auto";

    const weatherResponse = await fetch(weatherURL, {
      cache: "no-store",
    });

    if (!weatherResponse.ok) {
      throw new Error("Weather API failed");
    }

    const weatherData = await weatherResponse.json();

    // 4. Translate weather codes into words
    const code = weatherData.current.weather_code;

    let condition = "Cloudy";

    if (code === 0) condition = "Clear";
    else if (code <= 3) condition = "Partly cloudy";
    else if (code >= 51 && code <= 67) condition = "Rainy";
    else if (code >= 71 && code <= 77) condition = "Snowy";
    else if (code >= 95) condition = "Thunderstorm";

    // 5. Return information to our frontend
    return NextResponse.json({
  city: location.name,
  region: location.admin1 || "",
  country: location.country,

  temperature: weatherData.current.temperature_2m,
  condition,

  feelsLike: weatherData.current.apparent_temperature,
  humidity: weatherData.current.relative_humidity_2m,
  windSpeed: weatherData.current.wind_speed_10m,
  precipitation: weatherData.current.precipitation,

  hourly: weatherData.hourly,
  daily: weatherData.daily,
});

  } catch (error) {
    return NextResponse.json(
      { error: "Unable to retrieve weather." },
      { status: 500 }
    );
  }
}
