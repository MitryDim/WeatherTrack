import http from "k6/http";
import { check, sleep } from "k6";
import { Trend, Rate } from "k6/metrics";

// Définir les métriques personnalisées 
const getDataErrorRate = new Rate("get_data_location_errors");
const getAvgErrorRate = new Rate("get_avg_location_errors");
const getMaxErrorRate = new Rate("get_max_location_errors");
const getMinErrorRate = new Rate("get_min_location_errors");

const getDataNoParamsErrorRate = new Rate("get_data_location_no_params_errors");
const getAvgNoParamsErrorRate = new Rate("get_avg_location_no_params_errors");
const getMaxNoParamsErrorRate = new Rate("get_max_location_no_params_errors");
const getMinNoParamsErrorRate = new Rate("get_min_location_no_params_errors");
 
const getDataTrend = new Trend("get_data_location");
const getAvgTrend = new Trend("get_avg_location");
const getMaxTrend = new Trend("get_max_location");
const getMinTrend = new Trend("get_min_location");

const getDataNoParamsTrend = new Trend("get_data_location_no_params");
const getAvgNoParamsTrend = new Trend("get_avg_location_no_params");
const getMaxNoParamsTrend = new Trend("get_max_location_no_params");
const getMinNoParamsTrend = new Trend("get_min_location_no_params");

const locations = ["Paris", "Lille", "Lyon", "Caen", "Tours"];
 

export let options = {
  scenarios: {
    queries: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "30s", target: 100 },
        { duration: "2m", target: 500 },
        { duration: "30s", target: 0 },
      ],
      exec: "queries",
      startTime: "30s",
    },
  },
  thresholds: { 
    get_data_location: ["p(95)<1000"],
    get_avg_location: ["p(95)<1000"],
    get_max_location: ["p(95)<1000"],
    get_min_location: ["p(95)<1000"],
    get_data_location_no_params: ["p(95)<1000"],
    get_avg_location_no_params: ["p(95)<1000"],
    get_max_location_no_params: ["p(95)<1000"],
    get_min_location_no_params: ["p(95)<1000"],
  },
  tags: {
    name: "load_test_10k",
  },
};

// export function insertion() {
//   const location = locations[Math.floor(Math.random() * locations.length)];
//   // Générer une date aléatoire (jour, mois, année)
//   const randomYear = Math.floor(Math.random() * 50) + 1970; // Aléatoire entre 1970 et 2020
//   const randomMonth = Math.floor(Math.random() * 12); // Mois entre 0 et 11
//   const randomDay = Math.floor(Math.random() * 28) + 1; // Jour entre 1 et 28 (pour éviter de dépasser les jours du mois)

//   const baseDate = new Date(randomYear, randomMonth, randomDay); // Créer la date avec l'année, le mois et le jour aléatoires

//   // Formater la date en 'YYYY-MM-DD'
//   const formattedDate = baseDate.toISOString().split("T")[0];
//   const locationDateKey = `${location}-${formattedDate}`;

//   if (insertedLocations.has(locationDateKey)) {
//     // Ignorer cette insertion si le doublon est détecté
//     return;
//   }

//   insertedLocations.add(locationDateKey);

//   let payload = JSON.stringify({
//     location: location,
//     temperature: Math.random() * 30,
//     humidity: Math.random() * 100,
//     date: formattedDate,
//   });

//   let params = { headers: { "Content-Type": "application/json" } };

//   let res = http.post(`${__ENV.K6_HOST}/data`, payload, params);
//   check(res, { "POST /data status was 200": (r) => r.status == 200 }) ||
//     postDataErrorRate.add(1);
//   postDataTrend.add(res.timings.duration);
//   sleep(3);
// }

export function queries() {
  const location = locations[Math.floor(Math.random() * locations.length)];

  let from, to;
  switch (location) {
    case "Paris":
      from = "1975-01-01T00:00:00Z";
      to = "1980-01-01T00:00:00Z";
      break;
    case "Lille":
      from = "1985-01-01T00:00:00Z";
      to = "1990-01-01T00:00:00Z";
      break;
    case "Lyon":
      from = "1995-01-01T00:00:00Z";
      to = "2000-01-01T00:00:00Z";
      break;
    case "Caen":
      from = "2005-01-01T00:00:00Z";
      to = "2010-01-01T00:00:00Z";
      break;
    case "Tours":
      from = "2018-01-01T00:00:00Z";
      to = "2023-01-01T00:00:00Z";
      break;
  }

  // Test GET /data/:location avec from et to
  let res = http.get(`${__ENV.K6_HOST}/data/${location}?from=${from}&to=${to}`);
  check(res, {
    "GET /data/:location status was 200": (r) => r.status == 200,
  }) || getDataErrorRate.add(1);
  getDataTrend.add(res.timings.duration);

  // Test GET /avg/:location avec from et to
  res = http.get(`${__ENV.K6_HOST}/avg/${location}?from=${from}&to=${to}`);
  check(res, { "GET /avg/:location status was 200": (r) => r.status == 200 }) ||
    getAvgErrorRate.add(1);
  getAvgTrend.add(res.timings.duration);

  // Test GET /max/:location avec from et to
  res = http.get(`${__ENV.K6_HOST}/max/${location}?from=${from}&to=${to}`);
  check(res, { "GET /max/:location status was 200": (r) => r.status == 200 }) ||
    getMaxErrorRate.add(1);
  getMaxTrend.add(res.timings.duration);

  // Test GET /min/:location avec from et to
  res = http.get(`${__ENV.K6_HOST}/min/${location}?from=${from}&to=${to}`);
  check(res, { "GET /min/:location status was 200": (r) => r.status == 200 }) ||
    getMinErrorRate.add(1);
  getMinTrend.add(res.timings.duration);

  // Test GET /data/:location sans from et to
  res = http.get(`${__ENV.K6_HOST}/data/${location}`);
  check(res, {
    "GET /data/:location status was 200": (r) => r.status == 200,
  }) || getDataNoParamsErrorRate.add(1);
  getDataNoParamsTrend.add(res.timings.duration);

  // Test GET /avg/:location sans from et to
  res = http.get(`${__ENV.K6_HOST}/avg/${location}`);
  check(res, { "GET /avg/:location status was 200": (r) => r.status == 200 }) ||
    getAvgNoParamsErrorRate.add(1);
  getAvgNoParamsTrend.add(res.timings.duration);

  // Test GET /max/:location sans from et to
  res = http.get(`${__ENV.K6_HOST}/max/${location}`);
  check(res, { "GET /max/:location status was 200": (r) => r.status == 200 }) ||
    getMaxNoParamsErrorRate.add(1);
  getMaxNoParamsTrend.add(res.timings.duration);

  // Test GET /min/:location sans from et to
  res = http.get(`${__ENV.K6_HOST}/min/${location}`);
  check(res, { "GET /min/:location status was 200": (r) => r.status == 200 }) ||
    getMinNoParamsErrorRate.add(1);
  getMinNoParamsTrend.add(res.timings.duration);

  sleep(1);
}
