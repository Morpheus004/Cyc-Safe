import { StyleSheet, View, Text, SafeAreaView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function MapScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Safe Route</Text>
        <View style={styles.headerIcons}>
          <MaterialCommunityIcons name="compass" size={24} color="#2563EB" />
          <MaterialCommunityIcons name="shield" size={24} color="#4B5563" />
        </View>
      </View>

      <View style={styles.mapContainer}>
        <MaterialCommunityIcons name="map" size={48} color="#9CA3AF" />
        <Text style={styles.mapPlaceholder}>Map View</Text>
      </View>

      <View style={styles.hazardList}>
        <Text style={styles.listTitle}>Nearby Hazards</Text>
        <View style={styles.hazardItem}>
          <View style={styles.hazardIcon}>
            <MaterialCommunityIcons name="alert" size={24} color="#EF4444" />
          </View>
          <View>
            <Text style={styles.hazardTitle}>Pothole</Text>
            <Text style={styles.hazardLocation}>19.0760, 72.8777</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 16,
  },
  mapContainer: {
    flex: 1,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPlaceholder: {
    marginTop: 8,
    color: '#6B7280',
    fontSize: 16,
  },
  hazardList: {
    backgroundColor: 'white',
    padding: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  hazardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  hazardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  hazardTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  hazardLocation: {
    fontSize: 14,
    color: '#6B7280',
  },
});