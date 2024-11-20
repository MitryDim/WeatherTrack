import NodeCache from "node-cache";
import repositoryInstance, { WeatherDataRepository } from "./repository.js";
import { WeatherData, WeatherFilter } from "./dto.js";

export class WeatherService {
  private weatherRepository: WeatherDataRepository;
  private cache: NodeCache;

  constructor() {
    this.weatherRepository = repositoryInstance;
    this.cache = new NodeCache({ stdTTL: 600 }); // Cache avec un TTL de 600 secondes (10 minutes)
  }

  async addData(data: WeatherData) {
    const result = await this.weatherRepository.insertWeatherData(data);
    this.cache.flushAll(); // Invalider le cache après l'ajout de nouvelles données
    return result;
  }

  async getData(location: string, options: WeatherFilter) {
    const { from, to, page = 1, pageSize = 10 } = options;
    const cacheKey = `getData-${location}-${from}-${to}-${page}-${pageSize}`;
    const cachedData = this.cache.get<WeatherData[]>(cacheKey);

    if (cachedData) {
      return cachedData;
    }

    const data = await this.weatherRepository.getWeatherDataByLocation(
      location,
      from,
      to,
      page,
      pageSize
    );

    if (data !== null) {
      this.cache.set(cacheKey, data);
    }

    return data;
  }

  async getMean(location: string, options: WeatherFilter) {
    const { from, to } = options;
    const cacheKey = `getMean-${location}-${from}-${to}`;
    const cachedData = this.cache.get<number | null>(cacheKey);

    if (cachedData !== undefined) {
      return cachedData;
    }

    const data = await this.weatherRepository.getMeanTemperature(
      location,
      from,
      to
    );

    if (data !== null) {
      this.cache.set(cacheKey, data);
    }

    return data;
  }

  async getMax(location: string, options: WeatherFilter) {
    const { from, to } = options;
    const cacheKey = `getMax-${location}-${from}-${to}`;
    const cachedData = this.cache.get<number | null>(cacheKey);

    if (cachedData !== undefined) {
      return cachedData;
    }

    const data = await this.weatherRepository.getMaxTemperature(
      location,
      from,
      to
    );

    if (data !== null) {
      this.cache.set(cacheKey, data);
    }

    return data;
  }

  async getMin(location: string, options: WeatherFilter) {
    const { from, to } = options;
    const cacheKey = `getMin-${location}-${from}-${to}`;
    const cachedData = this.cache.get<number | null>(cacheKey);

    if (cachedData !== undefined) {
      return cachedData;
    }

    const data = await this.weatherRepository.getMinTemperature(
      location,
      from,
      to
    );

    if (data !== null) {
      this.cache.set(cacheKey, data);
    }

    return data;
  }
}

export default new WeatherService();
