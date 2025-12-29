async function getData(date) {
  try {
    document.getElementById("apod-loading").classList.remove("hidden");

    let url = `https://api.nasa.gov/planetary/apod?api_key=vygi3gvdxw4jmlz0YbJN9LpBMBlnejWPlaIAxSMZ`;
    if (date) {
      url += `&date=${date}`;
    }

    let response = await fetch(url);
    if (!response.ok) throw new Error("Network response was not ok");

    let data = await response.json();
    updateAPODUI(data);
  } catch (error) {
    console.log(error);
  } finally {
    document.getElementById("apod-loading").classList.add("hidden");
  }
}

function updateAPODUI(data) {
  document.getElementById("apod-image").src = data.url;
  document.getElementById("apod-image").alt = data.title;
  document.getElementById("apod-title").textContent = data.title;
  document.getElementById("apod-date-detail").textContent = data.date;
  document.getElementById("apod-explanation").textContent = data.explanation;
  document.getElementById("apod-date-info").textContent = data.date;

  document.getElementById("apod-copyright").textContent = data.copyright
    ? `© ${data.copyright}`
    : "© Public Domain / NASA";
}

document.getElementById("load-date-btn").addEventListener("click", function () {
  let selectDate = document.getElementById("apod-date-input").value;
  getData(selectDate);
});

document
  .getElementById("today-apod-btn")
  .addEventListener("click", function () {
    getData();
  });


function showSection(space) {
  document
    .querySelectorAll(".app-section")
    .forEach((section) => section.classList.add("hidden"));
  document.getElementById(space).classList.remove("hidden");

  document.querySelectorAll(".nav-link").forEach((link) => {
    if (link.getAttribute("data-section") === space) {
      link.classList.add("bg-blue-500/10");
    } else {
      link.classList.remove("bg-blue-500/10", "text-blue-400");
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  document
    .querySelector('[data-section="today-in-space"]')
    .addEventListener("click", function (e) {
      e.preventDefault();
      showSection("today-in-space");
    });

  document
    .querySelector('[data-section="launches"]')
    .addEventListener("click", function (e) {
      e.preventDefault();
      showSection("launches");
    });
  document
    .querySelector('[data-section="planets"]')
    .addEventListener("click", function (e) {
      e.preventDefault();
      showSection("planets");
    });
});

async function fetchFeaturedLaunch() {
  try {
    const response = await fetch(
      "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10"
    );
    if (!response.ok) throw new Error("Network response was not ok");

    const data = await response.json();
    const launch = data.results[0]; // أول انطلاق قادم
    updateFeaturedLaunch(launch);
  } catch (error) {
    console.error("Error fetching featured launch:", error);
  }
}

function updateFeaturedLaunch(launch) {
  const imageEl = document.getElementById("featured-launch-image");
  const iconEl = document.getElementById("featured-launch-icon");

  if (launch.image?.url) {
    imageEl.src = launch.image.url;
    imageEl.classList.remove("hidden");
    iconEl.classList.add("hidden");
  } else {
    imageEl.classList.add("hidden");
    iconEl.classList.remove("hidden");
  }

  document.getElementById("featured-title").textContent = launch.name;
  document.getElementById("featured-provider").textContent =
    launch.launch_service_provider?.name || "Unknown";
  document.getElementById("featured-rocket").textContent =
    launch.rocket?.configuration?.name || "Unknown";

  const launchDate = new Date(launch.net);
  document.getElementById("featured-date").textContent =
    launchDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  document.getElementById("featured-time").textContent =
    launchDate.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "UTC",
    }) + " UTC";

  document.getElementById("featured-location").textContent =
    launch.pad?.name || "Unknown Location";
  document.getElementById("featured-country").textContent =
    launch.pad?.location?.country_code || "Unknown";

  document.getElementById("featured-description").textContent =
    launch.mission?.description || "No description available.";

  const now = new Date();
  const diffTime = launchDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  document.getElementById("featured-days").textContent =
    diffDays > 0 ? diffDays : 0;
}

async function fetchAllLaunches() {
  try {
    const response = await fetch(
      "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10"
    );
    if (!response.ok) throw new Error("Failed to fetch launches");

    const data = await response.json();

    updateLaunchCards(data.results);
  } catch (error) {
    console.error("Launches API Error:", error);
  }
}

function updateLaunchCards(launches) {
  const grid = document.getElementById("launches-grid");
  grid.innerHTML = "";

  launches.forEach((launch) => {
    const card = document.createElement("div");
    card.className =
      "bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer";

    const launchDate = new Date(launch.net);
    const formattedDate = launchDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const formattedTime =
      launchDate.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
      }) + " UTC";

    card.innerHTML = `
            <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
                ${
                  launch.image?.url
                    ? `<img src="${getLaunchImage(
                        launch
                      )}" class="w-full h-full object-cover" alt="Launch Image"/>`
                    : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`
                }
                <div class="absolute top-3 right-3">
                    <span class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                        ${launch.status?.name || "Go"}
                    </span>
                </div>
            </div>
            <div class="p-5">
                <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${
                  launch.name
                }</h4>
                <p class="text-sm text-slate-400 flex items-center gap-2">
                    <i class="fas fa-building text-xs"></i>
                    ${launch.launch_service_provider?.name || "Unknown"}
                </p>
                <div class="space-y-2 mb-4">
                    <div class="flex items-center gap-2 text-sm">
                        <i class="fas fa-calendar text-slate-500 w-4"></i>
                        <span class="text-slate-300">${formattedDate}</span>
                    </div>
                    <div class="flex items-center gap-2 text-sm">
                        <i class="fas fa-clock text-slate-500 w-4"></i>
                        <span class="text-slate-300">${formattedTime}</span>
                    </div>
                    <div class="flex items-center gap-2 text-sm">
                        <i class="fas fa-rocket text-slate-500 w-4"></i>
                        <span class="text-slate-300">${
                          launch.rocket?.configuration?.name || "Unknown"
                        }</span>
                    </div>
                    <div class="flex items-center gap-2 text-sm">
                        <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                        <span class="text-slate-300 line-clamp-1">${
                          launch.pad?.name || "Unknown Location"
                        }</span>
                    </div>
                </div>
                <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
                    <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
                        Details
                    </button>
                    <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
            </div>
        `;

    grid.appendChild(card);
  });
}

window.addEventListener("DOMContentLoaded", function () {
  getData();
  fetchFeaturedLaunch();
  fetchAllLaunches();
});

function getLaunchImage(launch) {
  if (launch.image?.url) return launch.image.url;

  switch (launch.name) {
    case "Falcon 9 Block 5 | CSG-3":
      return "assets/images/falcon9-starlink.jpg";
    case "PSLV-DL | EOS-N1 and others":
      return "assets/images/electron-owl.jpg";
    case "Falcon 9 Block 5 | Starlink Group 6-88":
      return "assets/images/ariane6.jpg";

    default:
      return "assets/images/default-rocket.png";
  }
}

const planetsGrid = document.getElementById("planets-grid");


fetch("https://solar-system-opendata-proxy.vercel.app/api/planets")
  .then((response) => response.json())
  .then((data) => {
    console.log("Full API Response:", data);
    const planets = data.bodies;

    planetsGrid.innerHTML = "";

    planets.forEach((planet) => {
      const card = document.createElement("div");
      card.className =
        "planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group";
      card.setAttribute("data-planet-id", planet.id);
      let planetImage = "";
      switch (planet.name.toLowerCase()) {
        case "mercure":
          planetImage = "assets/images/mercury.png";
          break;
        case "vénus":
          planetImage = "assets/images/venus.png";
          break;
        case "la terre":
          planetImage = "assets/images/earth.png";
          break;
        case "mars":
          planetImage = "assets/images/mars.png";
          break;
        case "jupiter":
          planetImage = "assets/images/jupiter.png";
          break;
        case "saturne":
          planetImage = "assets/images/saturn.png";
          break;
        case "uranus":
          planetImage = "assets/images/uranus.png";
          break;
        case "neptune":
          planetImage = "assets/images/neptune.png";
          break;
        default:
          planetImage = "assets/images/placeholder.png";
      }

      card.innerHTML = `
        <div class="relative mb-3 h-24 flex items-center justify-center">
          <img class="w-20 h-20 object-contain group-hover:scale-110 transition-transform" src="${planetImage}" alt="${planet.name}" />
        </div>
        <h4 class="font-semibold text-center text-sm">${planet.name}</h4>

      `;

      planetsGrid.appendChild(card);
    });

    addCardClickEvents(planets);
  })
  .catch((error) => console.error("Error fetching planets:", error));

function addCardClickEvents(planetsData) {
  const planetCards = document.querySelectorAll(".planet-card");

  const detailImage = document.getElementById("planet-detail-image");
  const detailName = document.getElementById("planet-detail-name");
  const detailDescription = document.getElementById(
    "planet-detail-description"
  );
  const detailDistance = document.getElementById("planet-distance");
  const detailRadius = document.getElementById("planet-radius");
  const detailMass = document.getElementById("planet-mass");
  const detailMoons = document.getElementById("planet-moons");
  const detailGravity = document.getElementById("planet-gravity");
  const detailOrbitalPeriod = document.getElementById("planet-orbital-period");
  const detailRotation = document.getElementById("planet-rotation");
  const detailDiscoverer = document.getElementById("planet-discoverer");
  const detailDiscoveryDate = document.getElementById("planet-discovery-date");
  const detailBodyType = document.getElementById("planet-body-type");
  const detailVolume = document.getElementById("planet-volume");
  const detailFacts = document.getElementById("planet-facts");
  const perihelionEl = document.getElementById('planet-perihelion');
  const aphelionEl = document.getElementById('planet-aphelion');
  const eccentricityEl = document.getElementById('planet-eccentricity');
  const inclinationEl = document.getElementById('planet-inclination');
  const axialTiltEl = document.getElementById('planet-axial-tilt');
  const tempEl = document.getElementById('planet-temp');
  const escapeEl = document.getElementById('planet-escape');
 


  planetCards.forEach((card) => {
    card.addEventListener("click", () => {
      const planetId = card.getAttribute("data-planet-id");
      const planet = planetsData.find((p) => p.id === planetId);
      if (!planet) return;

    const perihelionText = planet.perihelion ? `${planet.perihelion} km` : 'N/A';
    const aphelionText = planet.aphelion ? `${planet.aphelion} km` : 'N/A';
    const eccentricityText = planet.eccentricity !== undefined ? planet.eccentricity : 'N/A';
    const inclinationText = planet.inclination !== undefined ? `${planet.inclination}°` : 'N/A';
    const axialTiltText = planet.axialTilt !== undefined ? `${planet.axialTilt}°` : 'N/A';
    const tempText = planet.avgTemp !== undefined ? `${planet.avgTemp}°C` : 'N/A';
    const escapeText = planet.escapeVelocity !== undefined ? `${planet.escapeVelocity} km/s` : 'N/A';

    perihelionEl.textContent = perihelionText;
    aphelionEl.textContent = aphelionText;
    eccentricityEl.textContent = eccentricityText;
    inclinationEl.textContent = inclinationText;
    axialTiltEl.textContent = axialTiltText;
    tempEl.textContent = tempText;
    escapeEl.textContent = escapeText;


      
      detailImage.src = card.querySelector("img").src;
      detailName.textContent = planet.name || "Unknown";
      detailDescription.textContent =
        planet.description || "No description available";
      detailDistance.textContent =
        planet.semimajorAxis !== undefined
          ? planet.semimajorAxis + " AU"
          : "N/A";
      detailRadius.textContent =
        planet.meanRadius !== undefined ? planet.meanRadius + " km" : "N/A";
      detailMass.textContent = planet.mass
        ? `${planet.mass.massValue}e${planet.mass.massExponent} kg`
        : "N/A";
      detailMoons.textContent = planet.moons ? planet.moons.length : 0;
      detailGravity.textContent = planet.gravity || "N/A";
      detailOrbitalPeriod.textContent =
        planet.sideralOrbit !== undefined
          ? planet.sideralOrbit + " days"
          : "N/A";
      detailRotation.textContent =
        planet.sideralRotation !== undefined
          ? planet.sideralRotation + " hours"
          : "N/A";
      detailDiscoverer.textContent =
        planet.discoveredBy && planet.discoveredBy.trim() !== ""
          ? planet.discoveredBy
          : "Known since antiquity";

      detailDiscoveryDate.textContent =
        planet.discoveryDate && planet.discoveryDate.trim() !== ""
          ? planet.discoveryDate
          : "Ancient";

      detailBodyType.textContent = planet.bodyType || "Planet";

      detailVolume.textContent = planet.vol
        ? `${planet.vol.volValue}e${planet.vol.volExponent} km³`
        : "N/A";

      detailFacts.innerHTML = "";

      const autoFacts = [
        planet.gravity ? `Surface gravity is ${planet.gravity} m/s²` : null,
        planet.moons ? `Has ${planet.moons.length} moon(s)` : "No known moons",
        planet.meanRadius ? `Mean radius of ${planet.meanRadius} km` : null,
        planet.mass
          ? `Mass is ${planet.mass.massValue}e${planet.mass.massExponent} kg`
          : null,
        planet.sideralOrbit
          ? `Orbital period of ${planet.sideralOrbit} days`
          : null,
        planet.bodyType ? `Body type: ${planet.bodyType}` : null,
      ];

      autoFacts
        .filter((fact) => fact !== null)
        .forEach((fact) => {
          const li = document.createElement("li");
          li.className = "flex items-start";
          li.innerHTML = `
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">${fact}</span>
    `;
          detailFacts.appendChild(li);
        });
    });
  });
}
