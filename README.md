# WeatherTrack Pro Backend

This is the core backend of WeatherTrack Pro application.

This project is responsible for storing and exposing weather data as well as producing different data analysis.

## Usage

Configuration settings can be set per environment under the `/config` directory. See [`config` documentation](https://www.npmjs.com/package/config).

- Run the project

  ```sh
  npm start
  ```

- Run the project in watch/inspect mode

  ```sh
  npm run start:watch
  ```

## API Description

### Data management

This route is not publicly exposed and is used only by the internal robots responsible for retrieving and uploading weather data.

- `POST` `/weather/data`

  <ins>Body example :</ins>

  ```json
  {
    "location": "Lyon",
    "date": "2023-12-24T23:00:00.000Z",
    "temperature": 25,
    "humidity": 40
  }
  ```

### Data retrieval

- `GET` `/weather/data/:location`

  <ins>Query parameters :</ins>

  - from: Date (optional)
  - to: Date (optional)
  - page: Number (optional)
  - pageSize: Number (optional)

  Example query:

  ```sh
  curl localhost:3000/weather/data/Lyon\?from=2023-12-22\&to=2023-12-25
  ```

  <ins>Response example : </ins>

  ```json
  [
    {
      "location": "Lyon",
      "date": "2023-12-22T23:00:00.000Z",
      "temperature": 27,
      "humidity": 40
    },
    {
      "location": "Lyon",
      "date": "2023-12-24T23:00:00.000Z",
      "temperature": 25,
      "humidity": 40
    }
  ]
  ```

### Data analysis

- `GET` `/weather/avg/:location`

  <ins>Query parameters : </ins>

  - from: Date (optional)
  - to: Date (optional)

  Example query:

  ```sh
  curl localhost:3000/weather/avg/Lyon?from=2023-12-22&to=2023-12-25
  ```

  <ins>Response example : </ins>

  ```json
  { "avg": 24.166666666666668 }
  ```

- `GET` `/weather/max/:location`

  <ins>Query parameters : </ins>

  - from: Date (optional)
  - to: Date (optional)

  Example query :

  ```sh
  curl localhost:3000/weather/max/Lyon?from=2023-12-22
  ```

  <ins>Response example : </ins>

  ```json
  { "max": 27 }
  ```

- `GET` `/weather/min/:location`

  <ins>Query parameters : </ins>

  - from: Date (optional)
  - to: Date (optional)

  Example query :

  ```sh
  curl localhost:3000/weather/min/Lyon\?to=2023-12-25
  ```

  <ins>Response example : </ins>

  ```json
  { "min": 23 }
  ```

## Locally running infrastructure dependencies

We use `docker-compose` to manage our infrastructure dependencies, including `k6` for performance testing.

### Docker Compose Configuration

```yaml
services:
  database:
    image: "postgres:latest"
    ports:
      - 5432:5432
    environment:
      POSTGRES_USER: WeatherTrack
      POSTGRES_PASSWORD_FILE: /run/secrets/postgres_password
      POSTGRES_DB: WeatherTrack
    secrets:
      - postgres_password

  k6:
    image: grafana/k6
    volumes:
      - ./scripts:/scripts
    entrypoint: ["k6", "run", "/scripts/benchmark.js"]
    depends_on:
      - database
    environment:
      - K6_HOST=http://host.docker.internal:3000/weather
    profiles:
      - k6

secrets:
  postgres_password:
    file: ./secrets/postgres_password.txt
```

### `Postgres`

Ensure you set the PostgreSQL password in the `/secrets` directory.

### `k6` for performance testing

We use `k6` for performance testing. The test scripts are located in the `/scripts` directory.

### Data Insertion

To insert test data (100,000 records) for performance testing, use the `insertion.js` script located in the `/scripts` directory.

### Run docker compose

```sh
docker-compose --profile k6 up -d
```

Contribute MitryDim & Val

