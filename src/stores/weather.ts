import { defineStore } from 'pinia'
import { ref } from 'vue'
import { WeatherService, type WeatherResponse } from '@/services/weatherService'

export const useWeatherStore = defineStore('weather', () => {
  const weatherData = ref<WeatherResponse | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchWeather = async () => {
    loading.value = true
    error.value = null
    
    try {
      const data = await WeatherService.getWeatherForecast()
      console.log('Raw weather data:', data) // Debug log
      weatherData.value = data
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Gagal mengambil data cuaca'
      console.error('Error in weather store:', err)
    } finally {
      loading.value = false
    }
  }

  const getFormattedWeatherData = () => {
    if (!weatherData.value || !weatherData.value.hourly) return []
    
    const { time, temperature_2m } = weatherData.value.hourly
    
    return time.slice(0, 11).map((timeStr, index) => {
      try {
        // Handle ISO 8601 format from API
        const date = new Date(timeStr)
        
        if (isNaN(date.getTime())) {
          console.warn('Invalid date string:', timeStr)
          return {
            time: new Date().toISOString(), // Use current time as fallback
            temperature: temperature_2m[index] || 0
          }
        }
        
        return {
          time: date.toISOString(),
          temperature: temperature_2m[index] || 0
        }
      } catch (error) {
        console.error('Error parsing date:', error, 'for time:', timeStr)
        return {
          time: new Date().toISOString(),
          temperature: temperature_2m[index] || 0
        }
      }
    })
  }

  return {
    weatherData,
    loading,
    error,
    fetchWeather,
    getFormattedWeatherData
  }
})