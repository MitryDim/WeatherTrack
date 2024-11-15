import http from "k6/http";
import { check, sleep } from "k6";

// Fonction pour générer une date incrémentée
function generateDate(startDate, increment) {
  const date = new Date(startDate);
  date.setSeconds(date.getSeconds() + increment);
  return date.toISOString();
}

export let options = {
  stages: [
    { duration: "30s", target: 10 }, // Monter à 10 utilisateurs virtuels en 30 secondes
    { duration: "1m", target: 10 }, // Maintenir 10 utilisateurs virtuels pendant 1 minute
    { duration: "30s", target: 0 }, // Redescendre à 0 utilisateurs virtuels en 30 secondes
  ],
  thresholds: {
    http_req_duration: ["p(95)<500"], // 95% des requêtes doivent avoir une durée inférieure à 500ms
  },
};
const startDate = new Date("2023-10-01T10:00:00Z").getTime();

export default function () {
  // Générer un identifiant unique pour chaque enregistrement
  const increment = __ITER * 10; // Incrémenter de 10 secondes pour chaque itération
  const uniqueDate = generateDate(startDate, increment);
  // Test POST /data
  let payload = JSON.stringify({
    location: "Caen", // Assurez-vous que le champ location est unique
    temperature: 20,
    humidity: 50,
    date: uniqueDate,
  });
  let params = { headers: { "Content-Type": "application/json" } };
  let res = http.post(`${__ENV.K6_HOST}/data`, payload, params);
  check(res, { "POST /data status was 200": (r) => r.status == 200 });

  // Test GET /data/:location
  res = http.get(
    `${__ENV.K6_HOST}/data/Caen?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /data/:location status was 200": (r) => r.status == 200 });

  // Test GET /avg/:location
  res = http.get(
    `${__ENV.K6_HOST}/avg/Caen?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /avg/:location status was 200": (r) => r.status == 200 });

  // Test GET /max/:location
  res = http.get(
    `${__ENV.K6_HOST}/max/Caen?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /max/:location status was 200": (r) => r.status == 200 });

  // Test GET /min/:location
  res = http.get(
    `${__ENV.K6_HOST}/min/Caen?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /min/:location status was 200": (r) => r.status == 200 });

  sleep(1);
}
