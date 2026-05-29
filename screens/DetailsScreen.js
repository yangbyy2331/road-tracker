import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';

const getTrafficInfo = (traffic) => {
  switch(traffic) {
    case 'free':
      return { status: 'Свободно', color: '#4caf50', advice: 'Движение свободное' };
    case 'medium':
      return { status: 'Средняя загрузка', color: '#ff9800', advice: 'Возможны задержки, планируйте время' };
    case 'heavy':
      return { status: 'Пробка', color: '#f44336', advice: 'Рекомендуется объезд или ожидание' };
    default:
      return { status: 'Неизвестно', color: '#999', advice: 'Нет данных' };
  }
};

export default function DetailsScreen({ route, navigation }) {
  const { road, city } = route.params;
  const trafficInfo = getTrafficInfo(road.traffic);

  const openMaps = () => {
    const url = `https://maps.google.com/?q=${road.lat},${road.lng}`;
    Linking.openURL(url);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.cityName}>{city}</Text>
        <Text style={styles.roadName}>{road.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: trafficInfo.color }]}>
          <Text style={styles.statusText}>{trafficInfo.status}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Информация об участке</Text>
        <Text style={styles.description}>{road.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Рекомендация</Text>
        <Text style={styles.advice}>{trafficInfo.advice}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Координаты</Text>
        <Text style={styles.coordText}>Широта: {road.lat}</Text>
        <Text style={styles.coordText}>Долгота: {road.lng}</Text>
      </View>

      <TouchableOpacity style={styles.mapsButton} onPress={openMaps}>
        <Text style={styles.mapsButtonText}>Открыть в картах</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backButtonText}>Вернуться к карте</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#fff', padding: 20, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  cityName: { fontSize: 14, color: '#999', marginBottom: 8 },
  roadName: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  statusText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  section: { backgroundColor: '#fff', margin: 16, marginBottom: 8, padding: 16, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  description: { fontSize: 16, color: '#666', lineHeight: 22 },
  advice: { fontSize: 16, color: '#2196f3', lineHeight: 22 },
  coordText: { fontSize: 14, color: '#666', marginBottom: 4 },
  mapsButton: { backgroundColor: '#4caf50', margin: 16, marginTop: 8, padding: 16, borderRadius: 12, alignItems: 'center' },
  mapsButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  backButton: { backgroundColor: '#2196f3', margin: 16, marginTop: 0, marginBottom: 30, padding: 16, borderRadius: 12, alignItems: 'center' },
  backButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
