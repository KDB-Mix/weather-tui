#!/usr/bin/env bun
import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot, useRenderer, useKeyboard } from "@opentui/react";
import { useState } from "react";

let temp: string = ""
let temp_num = 0.0
let windSpeed: string = ""
let countryCode = ""
let city = ""
let wind_direction = ""
let humidity = ""
let visibility = ""
let humidity_num = 0
let selected_stat = 0

function App() {
  const [tempState, setTemp] = useState(temp)
  const [windSpeedState, setWindSpeed] = useState(windSpeed)
  const [windDirection, setWindDirection] = useState(wind_direction)
  const renderer = useRenderer();
  const [debugText, setDebugText] = useState("")
  const [humidityState, setHumidity] = useState(humidity)
  const [visibilityState, setVisibility] = useState(visibility)
  const [selectedStat, setSelectedStat] = useState(selected_stat)

  function renderProgressBar(progress: number, width: number, color: string){
    const repeat_times = Math.floor(width*progress)
    return(
      <text fg={color}>{"█".repeat(repeat_times)+"-".repeat(width-repeat_times)}</text>
    )
  }

  useKeyboard((key) => {
    if (key.name === "escape") {
      renderer.destroy();
    }
  });

  function nullifyData(){
    temp = ""
    windSpeed = ""
    wind_direction = ""
    humidity = ""
    visibility = ""
    setWindSpeed(visibility)
    setWindSpeed(humidity)
    setWindSpeed(wind_direction)
    setWindSpeed(windSpeed)
    setTemp(temp)
  }

  function render_data(data: Record<string,any>){
    temp = data["current"]["temperature_2m"] + data["current_units"]["temperature_2m"]
    windSpeed = data["current"]["wind_speed_10m"] + " " + data["current_units"]["wind_speed_10m"]
    wind_direction = data["current"]["wind_direction_10m"] + data["current_units"]["wind_direction_10m"]
    humidity = data["current"]["relative_humidity_2m"] + data["current_units"]["relative_humidity_2m"]
    humidity_num = data["current"]["relative_humidity_2m"]
    temp_num = data["current"]["temperature_2m"]
    visibility = data["current"]["visibility"] + " " + data["current_units"]["visibility"]
    setVisibility(visibility)
    setHumidity(humidity)
    setWindDirection(wind_direction)
    setWindSpeed(windSpeed)
    setTemp(temp)
  }

  function handle_stats_rendering(){
    if (!temp) return (<text></text>)
    switch (selected_stat){
      case 0:
        return(
          <box marginTop={1}>
            <box borderStyle="rounded" padding={1}>
              <text>{"Temperature: " + temp}</text>
            </box>
          </box>
        )
      default:
        return(<text></text>)
    }
  }

  return (
    <box alignItems="center" justifyContent="center" flexGrow={1}>
      <box width={20} borderStyle="rounded" padding={1}>
        <input placeholder="Your city*" focused onChange={(new_value) => {
          city = new_value
          if(city == "") return nullifyData()
          fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}${countryCode == ""? "":`&countryCode=${countryCode}`}`)
          .then((response) => response.json())
          .then((data) => {
            if (!data["results"]) return nullifyData()
              
            const latitude = data["results"][0]["latitude"]
            const longitude = data["results"][0]["longitude"]
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m,wind_direction_10m,visibility,cloud_cover,uv_index&hourly=temperature_2m,wind_speed_10m,relative_humidity_2m,wind_direction_10m,visibility,cloud_cover,uv_index`)
            .then ((response) => response.json())
            .then ((data) => {
              render_data(data)
            })
          })
        }}/>
        <input placeholder="Country code" onChange={(new_value) => {
          countryCode = new_value
          if(city == "") return nullifyData()

          fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}${countryCode == ""? "":`&countryCode=${countryCode}`}`)
          .then((response) => response.json())
          .then((data) => {
            if (!data["results"]) return nullifyData()

            const latitude = data["results"][0]["latitude"]
            const longitude = data["results"][0]["longitude"]
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}1&current=temperature_2m,wind_speed_10m,relative_humidity_2m,wind_direction_10m,visibility,cloud_cover,uv_index`)
            .then ((response) => response.json())
            .then ((data) => {
              render_data(data)
            })
          })
        }}/>
      </box>
      <box position="absolute" left={0} top={0}>
        <select width={15} height={100} options={[
          {name: "Temperature", description: ""},
          {name: "Wind speed", description: ""}
        ]} onChange={(new_value) => {
          selected_stat = new_value
          setSelectedStat(selected_stat)
        }}></select>
      </box>
      {handle_stats_rendering()}
    </box>
  );
}

const renderer = await createCliRenderer();
createRoot(renderer).render(<App />);
