import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
  ActivityIndicator,
  Dimensions,
  Modal,
} from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

// Координаты городов
const cities = {
  'Москва': { lat: 55.751244, lng: 37.618423, delta: 0.1 },
  'Калуга': { lat: 54.513845, lng: 36.261227, delta: 0.1 },
  'Санкт-Петербург': { lat: 59.934280, lng: 30.335099, delta: 0.1 },
  'Ступино': { lat: 54.886425, lng: 38.078217, delta: 0.05 },
};

// Генерация демо-данных для разных городов
const generateRoadData = (city) => {
  const center = cities[city];
  if (!center) return [];
  
  const roadsByCity = {
    'Москва': [
      { id: 1, name: 'Тверская улица', lat: center.lat + 0.01, lng: center.lng - 0.005, traffic: 'free', description: 'Движение свободное, без заторов' },
      { id: 2, name: 'Новый Арбат', lat: center.lat - 0.005, lng: center.lng + 0.008, traffic: 'medium', description: 'Средняя загрузка, возможны задержки' },
      { id: 3, name: 'Садовое кольцо', lat: center.lat + 0.008, lng: center.lng + 0.01, traffic: 'heavy', description: 'Сильная пробка, объезд рекомендуется' },
      { id: 4, name: 'Кутузовский проспект', lat: center.lat - 0.01, lng: center.lng - 0.01, traffic: 'free', description: 'Дорога свободна' },
      { id: 5, name: 'Ленинградский проспект', lat: center.lat + 0.015, lng: center.lng - 0.008, traffic: 'medium', description: 'Умеренное движение' },
      { id: 6, name: 'МКАД', lat: center.lat + 0.02, lng: center.lng + 0.015, traffic: 'heavy', description: 'Многокилометровая пробка' },
    ],
    'Калуга': [
      { id: 11, name: 'Улица Кирова', lat: center.lat + 0.008, lng: center.lng - 0.005, traffic: 'free', description: 'Движение свободное' },
      { id: 12, name: 'Улица Ленина', lat: center.lat - 0.005, lng: center.lng + 0.003, traffic: 'medium', description: 'Средняя загрузка' },
      { id: 13, name: 'Площадь Победы', lat: center.lat + 0.003, lng: center.lng + 0.008, traffic: 'free', description: 'Свободно' },
      { id: 14, name: 'Московская улица', lat: center.lat - 0.008, lng: center.lng - 0.003, traffic: 'medium', description: 'Движение затруднено' },
      { id: 15, name: 'Улица Гагарина', lat: center.lat + 0.005, lng: center.lng - 0.008, traffic: 'free', description: 'Свободно' },
    ],
    'Санкт-Петербург': [
      { id: 21, name: 'Невский проспект', lat: center.lat + 0.01, lng: center.lng - 0.005, traffic: 'heavy', description: 'Большая пробка' },
      { id: 22, name: 'Лиговский проспект', lat: center.lat - 0.008, lng: center.lng + 0.008, traffic: 'medium', description: 'Средняя загрузка' },
      { id: 23, name: 'Московский проспект', lat: center.lat + 0.005, lng: center.lng + 0.01, traffic: 'free', description: 'Свободно' },
      { id: 24, name: 'Набережная Фонтанки', lat: center.lat - 0.005, lng: center.lng - 0.008, traffic: 'medium', description: 'Движение затруднено' },
      { id: 25, name: 'Каменноостровский проспект', lat: center.lat + 0.012, lng: center.lng - 0.003, traffic: 'free', description: 'Свободно' },
    ],
    'Ступино': [
      { id: 31, name: 'Улица Андропова', lat: center.lat + 0.005, lng: center.lng - 0.003, traffic: 'free', description: 'Движение свободное' },
      { id: 32, name: 'Проспект Победы', lat: center.lat - 0.003, lng: center.lng + 0.005, traffic: 'free', description: 'Свободно' },
      { id: 33, name: 'Улица Горького', lat: center.lat + 0.003, lng: center.lng - 0.005, traffic: 'medium', description: 'Средняя загрузка' },
      { id: 34, name: 'Улица Чайковского', lat: center.lat - 0.005, lng: center.lng + 0.003, traffic: 'free', description: 'Свободно' },
    ],
  };
  
  return roadsByCity[city] || [];
};

// Цвета маркеров
const getMarkerColor = (traffic) => {
  switch(traffic) {
    case 'free': return '#4caf50';
    case 'medium': return '#ff9800';
    case 'heavy': return '#f44336';
    default: return '#4caf50';
  }
};

export default function MapScreen({ navigation }) {
  const [roads, setRoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentCity, setCurrentCity] = useState('Москва');
  const [modalVisible, setModalVisible] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    loadData();
  }, [currentCity]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Генерация новых данных
      const newData = generateRoadData(currentCity);
      setRoads(newData);
      await saveToCache(newData);
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error('Ошибка:', error);
      Alert.alert('Ошибка', 'Не удалось загрузить данные');
      setLoading(false);
      setRefreshing(false);
    }
  };

  const saveToCache = async (data) => {
    try {
      await AsyncStorage.setItem(`roadData_${currentCity}`, JSON.stringify(data));
    } catch (error) {
      console.error(error);
    }
  };

  const refreshData = () => {
    setRefreshing(true);
    loadData();
  };

  const handleMarkerPress = (road) => {
    navigation.navigate('Details', { road, city: currentCity });
  };

  const centerToCity = (city) => {
    const coords = cities[city];
    if (coords && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: coords.lat,
        longitude: coords.lng,
        latitudeDelta: coords.delta,
        longitudeDelta: coords.delta,
      }, 1000);
    }
  };

  const changeCity = (city) => {
    setCurrentCity(city);
    setModalVisible(false);
    setTimeout(() => {
      centerToCity(city);
    }, 500);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4caf50" />
        <Text style={styles.loadingText}>Загрузка данных для {currentCity}...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          latitude: cities[currentCity].lat,
          longitude: cities[currentCity].lng,
          latitudeDelta: cities[currentCity].delta,
          longitudeDelta: cities[currentCity].delta,
        }}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {roads.map(road => (
          <Marker
            key={road.id}
            coordinate={{ latitude: road.lat, longitude: road.lng }}
            title={road.name}
            description={road.description}
            pinColor={getMarkerColor(road.traffic)}
            onPress={() => handleMarkerPress(road)}
          />
        ))}
      </MapView>

      {/* Верхняя панель с выбором города */}
      <TouchableOpacity 
        style={styles.citySelector} 
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.citySelectorText}>🌍 {currentCity} ▼</Text>
      </TouchableOpacity>

      {/* Легенда */}
      <View style={styles.legendContainer}>
        <Text style={styles.legendTitle}>Легенда:</Text>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#4caf50' }]} />
          <Text style={styles.legendText}>Свободно</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#ff9800' }]} />
          <Text style={styles.legendText}>Средняя</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#f44336' }]} />
          <Text style={styles.legendText}>Пробка</Text>
        </View>
      </View>

      {/* Кнопка обновления - справа внизу */}
      <TouchableOpacity style={styles.refreshButton} onPress={refreshData}>
        <Text style={styles.refreshButtonText}>🔄</Text>
        {refreshing && <ActivityIndicator size="small" color="#fff" />}
      </TouchableOpacity>

      {/* Кнопки городов - вертикально справа */}
      <View style={styles.citiesButtons}>
        <TouchableOpacity style={styles.cityButton} onPress={() => centerToCity('Москва')}>
          <Text style={styles.cityButtonText}>Мск</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cityButton} onPress={() => centerToCity('Калуга')}>
          <Text style={styles.cityButtonText}>Кал</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cityButton} onPress={() => centerToCity('Санкт-Петербург')}>
          <Text style={styles.cityButtonText}>СПб</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cityButton} onPress={() => centerToCity('Ступино')}>
          <Text style={styles.cityButtonText}>Ступ</Text>
        </TouchableOpacity>
      </View>

      {/* Модальное окно выбора города */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Выберите город</Text>
            {Object.keys(cities).map((city) => (
              <TouchableOpacity
                key={city}
                style={[styles.modalCity, currentCity === city && styles.modalCityActive]}
                onPress={() => changeCity(city)}
              >
                <Text style={[styles.modalCityText, currentCity === city && styles.modalCityTextActive]}>
                  {city}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalClose} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCloseText}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: width, height: height },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },
  citySelector: { position: 'absolute', top: 20, alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5 },
  citySelectorText: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  legendContainer: { position: 'absolute', top: 80, left: 10, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 12, padding: 12 },
  legendTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 8, color: '#333' },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  legendColor: { width: 16, height: 16, borderRadius: 8, marginRight: 8 },
  legendText: { fontSize: 12, color: '#666' },
  refreshButton: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#2196f3', width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 5 },
  refreshButtonText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  citiesButtons: { position: 'absolute', right: 20, top: '40%', flexDirection: 'column', gap: 10 },
  cityButton: { backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 25, minWidth: 50, alignItems: 'center' },
  cityButtonText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20, width: width - 40 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#333' },
  modalCity: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, marginBottom: 8, backgroundColor: '#f5f5f5' },
  modalCityActive: { backgroundColor: '#2196f3' },
  modalCityText: { fontSize: 16, color: '#333', textAlign: 'center' },
  modalCityTextActive: { color: '#fff', fontWeight: 'bold' },
  modalClose: { marginTop: 16, paddingVertical: 12, borderRadius: 10, backgroundColor: '#ccc', alignItems: 'center' },
  modalCloseText: { fontSize: 16, color: '#333', fontWeight: 'bold' },
});
