import http from "k6/http";
import { check, sleep } from "k6";

// Fonction pour générer un UUID v4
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
    http_req_duration: ["p(95)<500"], // 95% des requêtes doivent avoir une durée inférieure à 500ms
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
  check(res, { "POST /data status was 200": (r) => r.status == 200 });

  // Test GET /data/:location
  res = http.get(
    `${__ENV.K6_HOST}/data/${uniqueLocation}?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /data/:location status was 200": (r) => r.status == 200 });

  // Test GET /avg/:location
  res = http.get(
    `${__ENV.K6_HOST}/avg/${uniqueLocation}?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /avg/:location status was 200": (r) => r.status == 200 });

  // Test GET /max/:location
  res = http.get(
    `${__ENV.K6_HOST}/max/${uniqueLocation}?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /max/:location status was 200": (r) => r.status == 200 });

  // Test GET /min/:location
  res = http.get(
    `${__ENV.K6_HOST}/min/${uniqueLocation}?from=2023-09-01T00:00:00Z&to=2023-10-02T00:00:00Z`
  );
  check(res, { "GET /min/:location status was 200": (r) => r.status == 200 });

  sleep(1);
}
