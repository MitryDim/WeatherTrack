import repositoryInstance, { WeatherDataRepository } from "./repository.js";
import { WeatherData, WeatherFilter } from "./dto.js";

export class WeatherService {
  private weatherRepository: WeatherDataRepository;
  constructor() {
    this.weatherRepository = repositoryInstance;
  }

  async addData(data: WeatherData) {
    return this.weatherRepository.insertWeatherData(data);
  }

  async getData(location: string, options: WeatherFilter) {
    const { from, to, page = 1, pageSize = 10 } = options;
    const data = await this.weatherRepository.getWeatherDataByLocation(
      location,
      from,
      to,
      page,
      pageSize
    );
    if (data === null) {
      return null;
    }
    return data;
  }

  async getMean(location: string, options: WeatherFilter) {
    const { from, to } = options;
    const data = await this.weatherRepository.getMeanTemperature(
      location,
      from,
      to
    );
    if (data === null) {
      return null;
    }
    return data;
  }

  async getMax(location: string, options: WeatherFilter) {
    const { from, to } = options;
    const data = await this.weatherRepository.getMaxTemperature(
      location,
      from,
      to
    );

    if (data === null) {
      return null;
    }

    return data;
  }

  async getMin(location: string, options: WeatherFilter) {
    const { from, to } = options;
    const data = await this.weatherRepository.getMinTemperature(
      location,
      from,
      to
    );

    if (data === null) {
      return null;
    }

    return data;
  }
}

export default new WeatherService();
