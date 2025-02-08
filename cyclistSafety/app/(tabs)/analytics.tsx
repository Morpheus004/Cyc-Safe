import { StyleSheet, View, Text, ScrollView, SafeAreaView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function AnalyticsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ride Analytics</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Weekly Stats Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weekly Safety Score</Text>
          <View style={styles.chartPlaceholder}>
            <Text style={styles.chartText}>Safety Chart</Text>
            {/* Replace with actual chart component later */}
            <View style={styles.mockChart}>
              <View style={[styles.mockBar, { height: 100 }]} />
              <View style={[styles.mockBar, { height: 120 }]} />
              <View style={[styles.mockBar, { height: 90 }]} />
              <View style={[styles.mockBar, { height: 140 }]} />
              <View style={[styles.mockBar, { height: 110 }]} />
            </View>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="speedometer" size={24} color="#3B82F6" />
            <Text style={styles.statTitle}>Avg Speed</Text>
            <Text style={styles.statValue}>16 km/h</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="map-marker-distance" size={24} color="#3B82F6" />
            <Text style={styles.statTitle}>Distance</Text>
            <Text style={styles.statValue}>127 km</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="alert-circle" size={24} color="#3B82F6" />
            <Text style={styles.statTitle}>Hazards</Text>
            <Text style={styles.statValue}>23</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="bike" size={24} color="#3B82F6" />
            <Text style={styles.statTitle}>Health</Text>
            <Text style={styles.statValue}>92%</Text>
          </View>
        </View>

        {/* Maintenance Status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Maintenance Status</Text>
          <View style={styles.maintenanceItem}>
            <Text style={styles.maintenanceLabel}>Brake Health</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progress, { width: '92%', backgroundColor: '#10B981' }]} />
            </View>
          </View>
          <View style={styles.maintenanceItem}>
            <Text style={styles.maintenanceLabel}>Tire Pressure</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progress, { width: '78%', backgroundColor: '#F59E0B' }]} />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  chartPlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartText: {
    color: '#6B7280',
    marginBottom: 16,
  },
  mockChart: {
    flexDirection: 'row',
    height: 140,
    alignItems: 'flex-end',
    gap: 8,
  },
  mockBar: {
    width: 30,
    backgroundColor: '#3B82F6',
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    width: '47%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  statValue: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  maintenanceItem: {
    marginBottom: 12,
  },
  maintenanceLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
  },
  progress: {
    height: 8,
    borderRadius: 4,
  },
});