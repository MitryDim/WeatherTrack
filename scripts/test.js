import http from "k6/http";
import { check, sleep } from "k6";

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
  // Test POST /data
  let payload = JSON.stringify({
    location: "Paris",
    temperature: 20,
    humidity: 50,
    timestamp: "2023-10-01T10:00:00Z",
  });
  let params = { headers: { "Content-Type": "application/json" } };
  let res = http.post(`${__ENV.K6_HOST}/data`, payload, params);
  check(res, { "POST /data status was 200": (r) => r.status == 200 });

  // Test GET /data/:location
  res = http.get(`${__ENV.K6_HOST}/data/Paris?start=2023-10-01&end=2023-10-02`);
  check(res, { "GET /data/:location status was 200": (r) => r.status == 200 });

  // Test GET /avg/:location
  res = http.get(`${__ENV.K6_HOST}/avg/Paris?start=2023-10-01&end=2023-10-02`);
  check(res, { "GET /avg/:location status was 200": (r) => r.status == 200 });

  // Test GET /max/:location
  res = http.get(`${__ENV.K6_HOST}/max/Paris?start=2023-10-01&end=2023-10-02`);
  check(res, { "GET /max/:location status was 200": (r) => r.status == 200 });

  // Test GET /min/:location
  res = http.get(`${__ENV.K6_HOST}/min/Paris?start=2023-10-01&end=2023-10-02`);
  check(res, { "GET /min/:location status was 200": (r) => r.status == 200 });

  sleep(1);
}
