#!/usr/bin/env bun
import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot, useRenderer, useKeyboard } from "@opentui/react";
import { useState } from "react";

let temp: string = ""
let windSpeed: string = ""
let countryCode = ""
let city = ""

function App() {
  const [tempState, setTemp] = useState(temp)
  const [windSpeedState, setWindSpeed] = useState(windSpeed)
  const renderer = useRenderer();
  const [debugText, setDebugText] = useState("")

  useKeyboard((key) => {
    if (key.name === "escape") {
      renderer.destroy();
    }
  });

  return (
    <box alignItems="center" justifyContent="center" flexGrow={1}>
      <box width={20} borderStyle="rounded" padding={1}>
        <input placeholder="Your city*" focused onChange={(new_value) => {
          city = new_value
          if(city == "") {
            temp = ""
            windSpeed = ""
            setWindSpeed(windSpeed)
            setTemp(temp)
            return
          }
          fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}${countryCode == ""? "":`&countryCode=${countryCode}`}`)
          .then((response) => response.json())
          .then((data) => {
            if (!data["results"]) {
            temp = ""
            windSpeed = ""
            setWindSpeed(windSpeed)
            setTemp(temp)
            return
          }
            const latitude = data["results"][0]["latitude"]
            const longitude = data["results"][0]["longitude"]
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m`)
            .then ((response) => response.json())
            .then ((data) => {
              temp = data["current"]["temperature_2m"] + " " + data["current_units"]["temperature_2m"]
              windSpeed = data["current"]["wind_speed_10m"] + " " + data["current_units"]["wind_speed_10m"]
              setWindSpeed(windSpeed)
              setTemp(temp)
            })
          })
        }}/>
        <input placeholder="Country code" onChange={(new_value) => {
          countryCode = new_value
          if(city == "") {
            temp = ""
            windSpeed = ""
            setWindSpeed(windSpeed)
            setTemp(temp)
            return
          }
          fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}${countryCode == ""? "":`&countryCode=${countryCode}`}`)
          .then((response) => response.json())
          .then((data) => {
            if (!data["results"]) {
            temp = ""
            windSpeed = ""
            setWindSpeed(windSpeed)
            setTemp(temp)
            return
          }
            const latitude = data["results"][0]["latitude"]
            const longitude = data["results"][0]["longitude"]
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m`)
            .then ((response) => response.json())
            .then ((data) => {
              temp = data["current"]["temperature_2m"] + " " + data["current_units"]["temperature_2m"]
              windSpeed = data["current"]["wind_speed_10m"] + " " + data["current_units"]["wind_speed_10m"]
              setWindSpeed(windSpeed)
              setTemp(temp)
            })
          })
        }}/>
      </box>
      <box width={50} borderStyle="rounded" marginTop={1} padding={1}>
        <text>{temp?"Temperature: "+ temp: ""}</text>
        <text>{windSpeed? "Wind speed: " + windSpeed:""}</text>
      </box>
    </box>
  );
}

const renderer = await createCliRenderer();
createRoot(renderer).render(<App />);
