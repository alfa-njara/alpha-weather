const API_KEY = "8645d134e7fc4f468b084940262603";
const SUGGESTED_CITIES = [
  "New York",
  "Paris",
  "Napoli",
  "Dubai",
  "Ottawa",
  "London",
  "Athens",
  "Tokyo",
  "Rio",
];

function getTempCategory(temp) {
  if (temp <= 15) return "cold";
  if (temp > 15 && temp <= 27) return "mild";
  return "hot";
}

function getIconClass(conditionText) {
  const text = conditionText.toLowerCase();

  if (text.includes("sunny") || text.includes("clear")) return "bx-sun";
  if (text.includes("partly cloudy")) return "bx-cloud-light-rain";
  if (text.includes("cloudy") || text.includes("overcast")) return "bx-cloud";
  if (text.includes("mist") || text.includes("fog")) return "bx-cloud-snow";
  if (
    text.includes("rain") ||
    text.includes("drizzle") ||
    text.includes("showers")
  )
    return "bx-cloud-rain";
  if (text.includes("thunder")) return "bx-cloud-lightning";
  if (text.includes("snow") || text.includes("sleet")) return "bx-cloud-snow";

  return "bx-wind";
}

async function fetchWeather(city) {
  const res = await fetch(
    `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city}`,
  );
  if (!res.ok) throw new Error("City not found");
  return await res.json();
}

async function updateWeather() {
  const input = document.getElementById("city-input");
  const city = input.value;
  if (!city) return;

  try {
    const data = await fetchWeather(city);
    const statusBox = document.getElementById("weather-status-box");
    statusBox.classList.add("data-loaded");

    document.getElementById("display-city").innerText = data.location.name;
    document.getElementById("display-country").innerText =
      data.location.country;
    document.getElementById("display-temp").innerText =
      `${Math.round(data.current.temp_c)}°C`;
    document.getElementById("display-condition").innerText =
      data.current.condition.text;
    document.getElementById("display-time").innerText =
      data.location.localtime.split(" ")[1];
    document.getElementById("display-cloud").innerText =
      `${data.current.cloud}%`;

    const iconContainer = document.getElementById("display-icon-container");
    const iconClass = getIconClass(data.current.condition.text);
    iconContainer.innerHTML = `<i class='bx ${iconClass}'></i>`;

    input.value = "";
  } catch (err) {
    alert("City not found. Please try again.");
  }
}

async function loadSuggestions() {
  const container = document.getElementById("suggestions-container");
  container.innerHTML = "";

  for (let city of SUGGESTED_CITIES) {
    try {
      const data = await fetchWeather(city);
      const temp = Math.round(data.current.temp_c);
      const category = getTempCategory(temp);
      const iconClass = getIconClass(data.current.condition.text);

      const card = document.createElement("div");
      card.className = `weather-card ${category}`;
      card.onclick = () => {
        document.getElementById("city-input").value = city;
        updateWeather();
      };

      card.innerHTML = `
                <p class="sub-text" style="font-size: 0.65rem">${data.location.country}</p>
                <h4>${data.location.name}</h4>
                <div class="card-temp">${temp}°C</div>
                <div class="card-footer">
                    <span>${data.current.condition.text}</span>
                    <i class='bx ${iconClass}'></i>
                </div>
            `;
      container.appendChild(card);
    } catch (e) {
      console.error("Error loading suggestion:", city);
    }
  }
}

// Initialization
window.onload = () => {
  loadSuggestions();
};
