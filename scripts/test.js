import http from "k6/http";
import { check, sleep } from "k6";
import { Trend, Rate } from "k6/metrics";

// Définir les métriques personnalisées
const postDataErrorRate = new Rate("post_data_errors");
const getDataErrorRate = new Rate("get_data_location_errors");
const getAvgErrorRate = new Rate("get_avg_location_errors");
const getMaxErrorRate = new Rate("get_max_location_errors");
const getMinErrorRate = new Rate("get_min_location_errors");

const postDataTrend = new Trend("post_data");
const getDataTrend = new Trend("get_data_location");
const getAvgTrend = new Trend("get_avg_location");
const getMaxTrend = new Trend("get_max_location");
const getMinTrend = new Trend("get_min_location");

function uuidv4() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export let options = {
  stages: [
    { duration: "30s", target: 10 }, // Monter à 10 utilisateurs virtuels en 30 secondes
    { duration: "1m", target: 10 }, // Maintenir 10 utilisateurs virtuels pendant 1 minute
    { duration: "30s", target: 0 }, // Redescendre à 0 utilisateurs virtuels en 30 secondes
  ],
  thresholds: {
    post_data: ["p(95)<500"], // 95% des requêtes POST /data doivent avoir une durée inférieure à 500ms
    get_data_location: ["p(95)<500"], // 95% des requêtes GET /data/:location doivent avoir une durée inférieure à 500ms
    get_avg_location: ["p(95)<500"], // 95% des requêtes GET /avg/:location doivent avoir une durée inférieure à 500ms
    get_max_location: ["p(95)<500"], // 95% des requêtes GET /max/:location doivent avoir une durée inférieure à 500ms
    get_min_location: ["p(95)<500"], // 95% des requêtes GET /min/:location doivent avoir une durée inférieure à 500ms
  },
};

export default function () {
  // Générer un identifiant unique pour chaque enregistrement
  const uniqueLocation = uuidv4();

  // Test POST /data
  let payload = JSON.stringify({
    location: uniqueLocation, // Assurez-vous que le champ location est unique
    temperature: 20,
    humidity: 50,
    date: "2023-10-01T10:00:00Z",
  });
  let params = { headers: { "Content-Type": "application/json" } };
  let res = http.post(`${__ENV.K6_HOST}/data`, payload, params);
  check(res, { "POST /data status was 200": (r) => r.status == 200 }) ||
    postDataErrorRate.add(1);
  postDataTrend.add(res.timings.duration);

  // Test GET /data/:location
  res = http.get(
    `${__ENV.K6_HOST}/data/${uniqueLocation}?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, {
    "GET /data/:location status was 200": (r) => r.status == 200,
  }) || getDataErrorRate.add(1);
  getDataTrend.add(res.timings.duration);

  // Test GET /avg/:location
  res = http.get(
    `${__ENV.K6_HOST}/avg/${uniqueLocation}?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /avg/:location status was 200": (r) => r.status == 200 }) ||
    getAvgErrorRate.add(1);
  getAvgTrend.add(res.timings.duration);

  // Test GET /max/:location
  res = http.get(
    `${__ENV.K6_HOST}/max/${uniqueLocation}?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /max/:location status was 200": (r) => r.status == 200 }) ||
    getMaxErrorRate.add(1);
  getMaxTrend.add(res.timings.duration);

  // Test GET /min/:location
  res = http.get(
    `${__ENV.K6_HOST}/min/${uniqueLocation}?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /min/:location status was 200": (r) => r.status == 200 }) ||
    getMinErrorRate.add(1);
  getMinTrend.add(res.timings.duration);

  sleep(1);
}
