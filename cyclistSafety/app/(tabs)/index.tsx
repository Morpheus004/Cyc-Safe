import { StyleSheet, View, Text, ScrollView, SafeAreaView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>CyclistSafety</Text>
        <MaterialCommunityIcons name="bell" size={24} color="#4B5563" />
      </View>

      <ScrollView style={styles.content}>
        {/* Safety Score Card */}
        <View style={styles.card}>
          <View style={styles.scoreHeader}>
            <Text style={styles.cardTitle}>Safety Score</Text>
            <Text style={styles.score}>98%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progress, { width: '98%' }]} />
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="shield" size={24} color="#3B82F6" />
            <Text style={styles.statTitle}>Risk Level</Text>
            <Text style={styles.statValue}>Low</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="speedometer" size={24} color="#10B981" />
            <Text style={styles.statTitle}>Speed</Text>
            <Text style={styles.statValue}>18 km/h</Text>
          </View>
        </View>

        {/* Alerts */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Active Alerts</Text>
          <View style={styles.alertItem}>
            <View style={styles.alertIcon}>
              <MaterialCommunityIcons name="alert" size={24} color="#EF4444" />
            </View>
            <View>
              <Text style={styles.alertTitle}>Pothole Detected</Text>
              <Text style={styles.alertSubtitle}>2 mins ago • 200m ahead</Text>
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
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  score: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10B981',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
  },
  progress: {
    height: 8,
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    width: '48%',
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
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  alertSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
});