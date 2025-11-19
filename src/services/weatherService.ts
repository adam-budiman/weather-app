export interface WeatherData {
  time: string[]
  temperature_2m: number[]
}

export interface WeatherResponse {
  hourly: WeatherData
}

export class WeatherService {
  private static readonly BASE_URL = 'https://api.open-meteo.com/v1/forecast'
  
  static async getWeatherForecast(): Promise<WeatherResponse> {
    const params = new URLSearchParams({
      latitude: '-6.2',
      longitude: '106.8',
      hourly: 'temperature_2m',
      timezone: 'Asia/Jakarta',
      forecast_days: '1'
    })
    
    try {
      const response = await fetch(`${this.BASE_URL}?${params}`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data: WeatherResponse = await response.json()
      return data
    } catch (error) {
      console.error('Error fetching weather data:', error)
      throw error
    }
  }
}