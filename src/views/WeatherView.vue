<template>
  <ion-page>
    <ion-header class="header-gradient">
      <ion-toolbar color="transparent" class="transparent-toolbar">
        <ion-title class="header-title">Cuaca Jakarta</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="refreshWeather" fill="clear">
            <ion-icon :icon="refreshOutline" class="header-icon"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="ion-padding content-gradient">
      <div class="weather-container">
        <!-- Hero Section - Current Weather -->
        <div class="hero-section" v-if="currentWeather && !weatherStore.loading">
          <div class="hero-card animate-fade-in">
            <div class="hero-icon-container">
              <ion-icon :icon="getWeatherIcon(currentWeather.temperature)" class="hero-icon"></ion-icon>
            </div>
            <div class="hero-content">
              <h1 class="hero-temp">{{ currentWeather.temperature }}°C</h1>
              <p class="hero-time">{{ currentWeather.time }}</p>
              <p class="hero-description">{{ getTemperatureDescription(currentWeather.temperature) }}</p>
            </div>
            <div class="hero-decoration"></div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-else-if="weatherStore.loading" class="loading-container">
          <div class="loading-animation">
            <ion-spinner name="crescent" class="loading-spinner"></ion-spinner>
            <div class="loading-dots">
              <div class="dot"></div>
              <div class="dot"></div>
              <div class="dot"></div>
            </div>
          </div>
          <p class="loading-text">Memuat data cuaca...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="weatherStore.error" class="error-container animate-fade-in">
          <div class="error-icon-container">
            <ion-icon :icon="warningOutline" class="error-icon"></ion-icon>
          </div>
          <p class="error-message">{{ weatherStore.error }}</p>
          <ion-button @click="refreshWeather" color="light" fill="outline" class="retry-button">
            <ion-icon :icon="refreshOutline" slot="start"></ion-icon>
            Coba Lagi
          </ion-button>
        </div>

        <!-- Weather Forecast List -->
        <div v-if="forecastData.length > 0 && !weatherStore.loading && !weatherStore.error" class="forecast-section animate-slide-up">
          <h2 class="section-title">Perkiraan Cuaca</h2>
          <div class="forecast-list">
            <div 
              v-for="(item, index) in forecastData" 
              :key="index"
              class="forecast-item animate-slide-up hover-lift"
              :style="{ animationDelay: `${index * 0.1}s` }"
              :class="{ 'error-item': item.time === 'Invalid Date' }"
            >
              <div class="forecast-time">
                <p class="time-label" :class="{ 'error-text': item.time === 'Invalid Date' }">
                  {{ item.time === 'Invalid Date' ? 'Error' : getShortTime(item.time) }}
                </p>
                <p class="date-label" :class="{ 'error-text': item.time === 'Invalid Date' }">
                  {{ item.time === 'Invalid Date' ? 'Data Error' : getShortDate(item.time) }}
                </p>
              </div>
              
              <div class="forecast-icon">
                <ion-icon :icon="getWeatherIcon(item.temperature)" class="weather-icon"></ion-icon>
              </div>
              
              <div class="forecast-temp">
                <span class="temp-value">{{ item.temperature }}°C</span>
              </div>
              
              <div class="forecast-bar">
                <div 
                  class="temp-bar" 
                  :style="{ width: getTemperatureBarWidth(item.temperature) + '%' }"
                  :class="getTemperatureBarColor(item.temperature)"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="!weatherStore.loading && !weatherStore.error" class="empty-container animate-fade-in">
          <ion-icon :icon="cloudyNightOutline" class="empty-icon animate-wave"></ion-icon>
          <h3 class="empty-title">Tidak Ada Data Cuaca</h3>
          <p class="empty-message">Data cuaca tidak tersedia saat ini</p>
          <ion-button @click="refreshWeather" color="primary" class="retry-button">
            <ion-icon :icon="refreshOutline" slot="start"></ion-icon>
            Muat Ulang
          </ion-button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useWeatherStore } from '@/stores/weather'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonButtons,
  IonSpinner
} from '@ionic/vue'
import {
  refreshOutline,
  warningOutline,
  sunnyOutline,
  partlySunnyOutline,
  cloudyOutline,
  thunderstormOutline,
  snowOutline,
  cloudyNightOutline
} from 'ionicons/icons'

const weatherStore = useWeatherStore()

const weatherData = computed(() => weatherStore.getFormattedWeatherData())

const currentWeather = computed(() => {
  const data = weatherData.value
  if (data.length === 0) return null
  
  const firstItem = data[0]
  try {
    const date = new Date(firstItem.time)
    return {
      ...firstItem,
      time: date.toLocaleString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  } catch (error) {
    return {
      ...firstItem,
      time: 'Sekarang'
    }
  }
})

const forecastData = computed(() => {
  const data = weatherData.value
  return data.slice(1, 11) // Show only 10 data points (current + 9 forecasts)
})

const formatDateTime = (isoString: string) => {
  try {
    const date = new Date(isoString)
    if (isNaN(date.getTime())) {
      return { time: '--:--', date: 'Invalid Date' }
    }
    
    const time = date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    })
    
    const dateStr = date.toLocaleDateString('id-ID', { 
      day: '2-digit', 
      month: 'short',
      timeZone: 'Asia/Jakarta'
    })
    
    return { time, date: dateStr }
  } catch (error) {
    return { time: '--:--', date: 'Invalid Date' }
  }
}

const getShortTime = (timeString: string) => {
  return formatDateTime(timeString).time
}

const getShortDate = (timeString: string) => {
  return formatDateTime(timeString).date
}

const getTemperatureDescription = (temp: number): string => {
  if (temp < 20) return 'Dingin'
  if (temp < 25) return 'Sejuk'
  if (temp < 30) return 'Hangat'
  return 'Panas'
}

const getWeatherIcon = (temp: number) => {
  if (temp < 20) return snowOutline
  if (temp < 25) return cloudyOutline
  if (temp < 30) return partlySunnyOutline
  return sunnyOutline
}

const getTemperatureBarWidth = (temp: number): number => {
  const minTemp = 15
  const maxTemp = 35
  const normalizedTemp = Math.max(0, Math.min(100, ((temp - minTemp) / (maxTemp - minTemp)) * 100))
  return normalizedTemp
}

const getTemperatureBarColor = (temp: number): string => {
  if (temp < 20) return 'temp-cold'
  if (temp < 25) return 'temp-cool'
  if (temp < 30) return 'temp-warm'
  return 'temp-hot'
}

const refreshWeather = async () => {
  await weatherStore.fetchWeather()
}

onMounted(() => {
  weatherStore.fetchWeather()
})
</script>

<style scoped>
/* Header Styles */
.header-gradient {
  --background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.transparent-toolbar {
  --background: transparent;
  --border-color: transparent;
}

.header-title {
  color: white;
  font-weight: 600;
  font-size: 1.2rem;
}

.header-icon {
  color: white;
  font-size: 1.2rem;
}

/* Content Background */
.content-gradient {
  --background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

/* Hero Section */
.hero-section {
  margin-bottom: 2rem;
}

.hero-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 2rem;
  color: white;
  text-align: center;
  position: relative;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(102, 126, 234, 0.3);
}

.hero-icon-container {
  margin-bottom: 1rem;
}

.hero-icon {
  font-size: 4rem;
  color: rgba(255, 255, 255, 0.9);
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
}

.hero-content {
  position: relative;
  z-index: 2;
}

.hero-temp {
  font-size: 3.5rem;
  font-weight: 700;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.hero-time {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 0.5rem 0;
}

.hero-description {
  font-size: 1rem;
  opacity: 0.8;
  margin: 0;
  text-transform: capitalize;
}

.hero-decoration {
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
  animation: float 6s ease-in-out infinite;
}

/* Loading Animation */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.loading-animation {
  position: relative;
  margin-bottom: 2rem;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  color: #667eea;
}

.loading-dots {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  gap: 4px;
}

.dot {
  width: 6px;
  height: 6px;
  background: #667eea;
  border-radius: 50%;
  animation: dot-pulse 1.4s infinite ease-in-out both;
}

.dot:nth-child(1) { animation-delay: -0.32s; }
.dot:nth-child(2) { animation-delay: -0.16s; }

.loading-text {
  color: #667eea;
  font-size: 1.1rem;
  font-weight: 500;
}

/* Error State */
.error-container {
  text-align: center;
  padding: 3rem 2rem;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  margin: 2rem 0;
}

.error-icon-container {
  margin-bottom: 1.5rem;
}

.error-icon {
  font-size: 3rem;
  color: #ff6b6b;
}

.error-message {
  color: #495057;
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
}

.retry-button {
  --border-radius: 25px;
  --padding-start: 1.5rem;
  --padding-end: 1.5rem;
}

/* Forecast Section */
.forecast-section {
  margin-top: 2rem;
}

.section-title {
  color: #495057;
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  text-align: center;
}

.forecast-list {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  padding: 1rem;
  backdrop-filter: blur(10px);
}

.forecast-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-radius: 15px;
  margin-bottom: 0.5rem;
  background: rgba(255, 255, 255, 0.7);
  transition: all 0.3s ease;
}

.forecast-item:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.forecast-item:last-child {
  margin-bottom: 0;
}

.forecast-time {
  flex: 0 0 80px;
  text-align: left;
}

.time-label {
  font-weight: 600;
  color: #495057;
  font-size: 0.9rem;
  margin: 0;
}

.date-label {
  color: #6c757d;
  font-size: 0.8rem;
  margin: 0;
}

.forecast-icon {
  flex: 0 0 60px;
  text-align: center;
}

.weather-icon {
  font-size: 2rem;
  color: #667eea;
}

.forecast-temp {
  flex: 0 0 80px;
  text-align: center;
}

.temp-value {
  font-weight: 700;
  color: #495057;
  font-size: 1.1rem;
}

.forecast-bar {
  flex: 1;
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
  margin-left: 1rem;
}

.temp-bar {
  height: 100%;
  border-radius: 3px;
  transition: width 0.8s ease;
}

.temp-cold { background: linear-gradient(90deg, #74b9ff, #0984e3); }
.temp-cool { background: linear-gradient(90deg, #00b894, #00cec9); }
.temp-warm { background: linear-gradient(90deg, #fdcb6e, #e17055); }
.temp-hot { background: linear-gradient(90deg, #fd79a8, #e84393); }

/* Error States */
.error-item {
  background: rgba(255, 200, 200, 0.3);
  border: 1px solid rgba(255, 100, 100, 0.2);
}

.error-text {
  color: #e74c3c !important;
  font-style: italic;
}

/* Empty State */
.empty-container {
  text-align: center;
  padding: 3rem 2rem;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  margin: 2rem 0;
}

.empty-icon {
  font-size: 4rem;
  color: #95a5a6;
  margin-bottom: 1rem;
}

.empty-title {
  color: #495057;
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.empty-message {
  color: #6c757d;
  font-size: 1rem;
  margin-bottom: 2rem;
}

/* Animations */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

@keyframes dot-pulse {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

.animate-fade-in {
  animation: fade-in 0.6s ease-out;
}

.animate-slide-up {
  animation: slide-up 0.6s ease-out;
  animation-fill-mode: both;
}

/* Responsive Design */
@media (max-width: 576px) {
  .hero-card {
    padding: 1.5rem;
  }
  
  .hero-temp {
    font-size: 2.5rem;
  }
  
  .forecast-item {
    padding: 0.8rem;
  }
  
  .forecast-time {
    flex: 0 0 70px;
  }
  
  .forecast-icon {
    flex: 0 0 50px;
  }
  
  .forecast-temp {
    flex: 0 0 60px;
  }
}
</style>