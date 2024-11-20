import pg from "pg";
import config from "config";
import { WeatherData, WeatherDataSchema } from "./dto.js";

const poolConfig = config.get<pg.PoolConfig>("database");

export class WeatherDataRepository {
  private pool: pg.Pool;

  constructor() {
    this.pool = new pg.Pool(poolConfig);
  }

  async createTable(): Promise<void> {
    const query = `
    CREATE TABLE IF NOT EXISTS weather (
        location VARCHAR(256),
        date DATE,
        temperature DECIMAL,
        humidity DECIMAL,
        PRIMARY KEY(location, date)
    );

    -- Vérifier et créer l'index composite pour optimiser les recherches par localisation et date
    CREATE INDEX IF NOT EXISTS idx_location_date ON weather(location, date);

    -- Vérifier et créer l'index pour optimiser les recherches par localisation
    CREATE INDEX IF NOT EXISTS idx_location ON weather(location);

  `;
    await this.pool.query(query);
  }

  async insertWeatherData(weatherData: WeatherData): Promise<void> {
    const query = `
            INSERT INTO weather (location, date, temperature, humidity)
            VALUES ($1, $2, $3, $4)
        `;

    const values = [
      weatherData.location,
      weatherData.date,
      weatherData.temperature,
      weatherData.humidity,
    ];
    await this.pool.query(query, values);
  }

  async getWeatherDataByLocation(
    location: string,
    fromDate?: string | Date,
    toDate?: string | Date,
    page: number = 1,
    pageSize: number = 10
  ): Promise<WeatherData[] | null> {
    if (!location) {
      throw new Error("Location is required.");
    }

    const offset = (page - 1) * pageSize;
    //Requête SQL avec ajout de la date et d'une pagination dans la clause WHERE
    const query = `
    SELECT date, location, temperature, humidity
    FROM weather
    WHERE location = $1
      AND ($2::date IS NULL OR date >= $2::date) -- filter by "from" date
      AND ($3::date IS NULL OR date <= $3::date) -- filter by "to" date
    LIMIT $4 OFFSET $5
  `;

    const result: pg.QueryResult = await this.pool.query(query, [
      location,
      fromDate ? new Date(fromDate).toISOString().split("T")[0] : null, // Conversion de la date en YYYY-MM-DD
      toDate ? new Date(toDate).toISOString().split("T")[0] : null, // Conversion de la date en YYYY-MM-DD
      pageSize,
      offset,
    ]);

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows.map((row) =>
      WeatherDataSchema.parse(row)
    ) as WeatherData[];
  }

  //Ajout de la méthode pour calculer l'AVG de la temperature directement en SQL
  async getMeanTemperature(
    location: string,
    from?: string | Date,
    to?: string | Date
  ): Promise<number | null> {
    const query = `
    SELECT AVG(temperature) AS mean_temperature
    FROM weather
    WHERE location = $1
      AND ($2::date IS NULL OR date >= $2::date) -- filter by "from" date
      AND ($3::date IS NULL OR date <= $3::date) -- filter by "to" date
  `;

    const result = await this.pool.query(query, [
      location,
      from ? new Date(from).toISOString().split("T")[0] : null, // Convert to YYYY-MM-DD
      to ? new Date(to).toISOString().split("T")[0] : null, // Convert to YYYY-MM-DD
    ]);

    if (result.rows.length === 0 || result.rows[0].mean_temperature === null) {
      return null;
    }
    return parseFloat(result.rows[0].mean_temperature);
  }

  //Ajout de la méthode de calcul Max Temperature en SQL
  async getMaxTemperature(
    location: string,
    from?: string | Date,
    to?: string | Date
  ): Promise<Number | null> {
    const query = `
    SELECT MAX(temperature) AS max_temperature
    FROM weather
    WHERE location = $1
      AND ($2::date IS NULL OR date >= $2::date) -- filter by "from" date
      AND ($3::date IS NULL OR date <= $3::date) -- filter by "to" date
  `;

    const result = await this.pool.query(query, [
      location,
      from ? new Date(from).toISOString().split("T")[0] : null, // Convert to YYYY-MM-DD
      to ? new Date(to).toISOString().split("T")[0] : null, // Convert to YYYY-MM-DD
    ]);

    if (result.rows.length === 0 || result.rows[0].max_temperature === null) {
      return null;
    }
    return parseFloat(result.rows[0].max_temperature);
  }

  //Ajout de la méthode de calcul Min Temperature en SQL
  async getMinTemperature(
    location: string,
    from?: string | Date,
    to?: string | Date
  ): Promise<Number | null> {
    const query = `
    SELECT MIN(temperature) AS min_temperature
    FROM weather
    WHERE location = $1
      AND ($2::date IS NULL OR date >= $2::date) -- filter by "from" date
      AND ($3::date IS NULL OR date <= $3::date) -- filter by "to" date
  `;

    const result = await this.pool.query(query, [
      location,
      from ? new Date(from).toISOString().split("T")[0] : null, // Convert to YYYY-MM-DD
      to ? new Date(to).toISOString().split("T")[0] : null, // Convert to YYYY-MM-DD
    ]);

    if (result.rows.length === 0 || result.rows[0].min_temperature === null) {
      return null;
    }
    return parseFloat(result.rows[0].min_temperature);
  }

  // Cette méthode présente dans le code par defaut n'est pas utilisée. !!
  async getAllWeatherData(): Promise<WeatherData[]> {
    const query = "SELECT * FROM weather";
    const result: pg.QueryResult = await this.pool.query(query);
    return result.rows as WeatherData[];
  }
  
}

export default new WeatherDataRepository();
