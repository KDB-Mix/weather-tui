#!/usr/bin/env bun
import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot, useRenderer, useKeyboard } from "@opentui/react";
import { useState } from "react";

let countryCode = ""
let city = ""
let weather_data: Record<string, any> = {}
let weather_data_hourly: Record<string, any> = {}
let weather_data_hourly_units: Record<string, any> = {}
let humidity_num = 0
let selected_stat = 0

function App() {
  const [justToUpdate, setJustToUpdate] = useState(0)
  const renderer = useRenderer();
  const [debugText, setDebugText] = useState("")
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
    weather_data = {}
    weather_data_hourly = {}
    setJustToUpdate(1)
  }

  function render_data(data: Record<string,any>){
    weather_data["temp"] = data["current"]["temperature_2m"] + data["current_units"]["temperature_2m"]
    weather_data["windSpeed"] = data["current"]["wind_speed_10m"] + " " + data["current_units"]["wind_speed_10m"]
    weather_data["wind_direction"] = data["current"]["wind_direction_10m"] + data["current_units"]["wind_direction_10m"]
    weather_data["humidity"] = data["current"]["relative_humidity_2m"] + data["current_units"]["relative_humidity_2m"]
    humidity_num = data["current"]["relative_humidity_2m"]
    weather_data["visibility"] = data["current"]["visibility"] + " " + data["current_units"]["visibility"]
    weather_data_hourly = structuredClone(data["hourly"])
    weather_data_hourly_units = structuredClone(data["hourly_units"])
    setDebugText(JSON.stringify(weather_data_hourly))
    setJustToUpdate(2)
  }

  function handle_stats_rendering(){
    if (Object.keys(weather_data).length == 0) return (<text></text>)
    let stats_hourly = []
    const times = weather_data_hourly["time"].slice(24)
    switch (selected_stat){
      case 0:
        for (let i = 0; i < 24; i++){
          stats_hourly.push(
            <text>{times[i].slice(-5) + ": " + (weather_data_hourly["temperature_2m"][i] + weather_data_hourly_units["temperature_2m"])}</text>
          )
        }
        return(
          <box marginTop={1} flexDirection="row" flexWrap="wrap" width={100} justifyContent="center">
            <box borderStyle="rounded" padding={1} height={5}>
              <text>{"Current: " + weather_data["temp"]}</text>
            </box>
            <box borderStyle="rounded" padding={1}>
              <text>Per hour:</text>
              {stats_hourly}
            </box>
          </box>
        )

      case 1:
        for (let i = 0; i < 24; i++){
          stats_hourly.push(
            <text>{times[i].slice(-5) + ": " + (weather_data_hourly["wind_speed_10m"][i] + " " + weather_data_hourly_units["wind_speed_10m"])}</text>
          )
        }
        return(
          <box marginTop={1} flexDirection="row" flexWrap="wrap" width={100} justifyContent="center">
            <box borderStyle="rounded" padding={1} height={5}>
              <text>{"Current: " + weather_data["windSpeed"]}</text>
            </box>
            <box borderStyle="rounded" padding={1}>
              <text>Per hour:</text>
              {stats_hourly}
            </box>
          </box>
        )

      case 2:
        for (let i = 0; i < 24; i++){
          stats_hourly.push(
            <text>{times[i].slice(-5) + ": " + (weather_data_hourly["wind_direction_10m"][i] + weather_data_hourly_units["wind_direction_10m"])}</text>
          )
        }
        return(
          <box marginTop={1} flexDirection="row" flexWrap="wrap" width={100} justifyContent="center">
            <box borderStyle="rounded" padding={1} height={5}>
              <text>{"Current: " + weather_data["wind_direction"]}</text>
            </box>
            <box borderStyle="rounded" padding={1}>
              <text>Per hour:</text>
              {stats_hourly}
            </box>
          </box>
        )

      case 3:
        for (let i = 0; i < 24; i++){
          stats_hourly.push(
            <text>{times[i].slice(-5) + ": " + (weather_data_hourly["relative_humidity_2m"][i] + weather_data_hourly_units["relative_humidity_2m"])}</text>
          )
        }
        return(
          <box marginTop={1} flexDirection="row" flexWrap="wrap" width={100} justifyContent="center">
            <box borderStyle="rounded" padding={1} height={5}>
              <text>{"Current: " + weather_data["humidity"]}</text>
              {renderProgressBar(humidity_num/100, 10, "white")}
            </box>
            <box borderStyle="rounded" padding={1}>
              <text>Per hour:</text>
              {stats_hourly}
            </box>
          </box>
        )

      case 4:
        for (let i = 0; i < 24; i++){
          stats_hourly.push(
            <text>{times[i].slice(-5) + ": " + (weather_data_hourly["visibility"][i] + weather_data_hourly_units["visibility"])}</text>
          )
        }
        return(
          <box marginTop={1} flexDirection="row" flexWrap="wrap" width={100} justifyContent="center">
            <box borderStyle="rounded" padding={1} height={6} width={14}>
              <text>{"Current: " + weather_data["visibility"]}</text>
            </box>
            <box borderStyle="rounded" padding={1}>
              <text>Per hour:</text>
              {stats_hourly}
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
        {/* <text>{debugText}</text> */}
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
        <select width={20} height={100} options={[
          {name: "Temperature", description: ""},
          {name: "Wind speed", description: ""},
          {name: "Wind direction", description: ""},
          {name: "Humidity", description: ""},
          {name: "Visibility", description: ""}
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
