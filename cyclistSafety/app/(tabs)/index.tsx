// import { StyleSheet, View, Text, ScrollView, SafeAreaView } from 'react-native';
// import { MaterialCommunityIcons } from '@expo/vector-icons';

// export default function HomeScreen() {
//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.headerTitle}>CyclistSafety</Text>
//         <MaterialCommunityIcons name="bell" size={24} color="#4B5563" />
//       </View>

//       <ScrollView style={styles.content}>
//         {/* Safety Score Card */}
//         <View style={styles.card}>
//           <View style={styles.scoreHeader}>
//             <Text style={styles.cardTitle}>Safety Score</Text>
//             <Text style={styles.score}>98%</Text>
//           </View>
//           <View style={styles.progressBar}>
//             <View style={[styles.progress, { width: '98%' }]} />
//           </View>
//         </View>

//         {/* Quick Stats */}
//         <View style={styles.statsGrid}>
//           <View style={styles.statCard}>
//             <MaterialCommunityIcons name="shield" size={24} color="#3B82F6" />
//             <Text style={styles.statTitle}>Risk Level</Text>
//             <Text style={styles.statValue}>Low</Text>
//           </View>
//           <View style={styles.statCard}>
//             <MaterialCommunityIcons name="speedometer" size={24} color="#10B981" />
//             <Text style={styles.statTitle}>Speed</Text>
//             <Text style={styles.statValue}>18 km/h</Text>
//           </View>
//         </View>

//         {/* Alerts */}
//         <View style={styles.card}>
//           <Text style={styles.cardTitle}>Active Alerts</Text>
//           <View style={styles.alertItem}>
//             <View style={styles.alertIcon}>
//               <MaterialCommunityIcons name="alert" size={24} color="#EF4444" />
//             </View>
//             <View>
//               <Text style={styles.alertTitle}>Pothole Detected</Text>
//               <Text style={styles.alertSubtitle}>2 mins ago • 200m ahead</Text>
//             </View>
//           </View>
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F9FAFB',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 16,
//     backgroundColor: 'white',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E7EB',
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: 'bold',
//   },
//   content: {
//     flex: 1,
//     padding: 16,
//   },
//   card: {
//     backgroundColor: 'white',
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 2,
//   },
//   scoreHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   cardTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//   },
//   score: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#10B981',
//   },
//   progressBar: {
//     height: 8,
//     backgroundColor: '#E5E7EB',
//     borderRadius: 4,
//   },
//   progress: {
//     height: 8,
//     backgroundColor: '#10B981',
//     borderRadius: 4,
//   },
//   statsGrid: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 16,
//   },
//   statCard: {
//     backgroundColor: 'white',
//     borderRadius: 12,
//     padding: 16,
//     width: '48%',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 2,
//   },
//   statTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     marginTop: 8,
//   },
//   statValue: {
//     fontSize: 14,
//     color: '#6B7280',
//     marginTop: 4,
//   },
//   alertItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginTop: 12,
//   },
//   alertIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: '#FEE2E2',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 12,
//   },
//   alertTitle: {
//     fontSize: 16,
//     fontWeight: '500',
//   },
//   alertSubtitle: {
//     fontSize: 14,
//     color: '#6B7280',
//   },
// });
import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, SafeAreaView, Animated, TouchableOpacity, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function LuxuryCyclingLanding() {
  // Animation values
  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(50);
  const scaleAnim = new Animated.Value(0.95);
  const rotateAnim = new Animated.Value(0);

  useEffect(() => {
    // Elegant entrance animation sequence
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Subtle continuous rotation for accent elements
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 8000,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 8000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const luxuryFeatures = [
    {
      icon: 'shield-crown',
      title: "Premium Experience",
      description: "Elevate your cycling journey with refined elegance",
      color: '#C6A07D',
    },
    {
      icon: 'diamond-stone',
      title: "Exclusive Benefits",
      description: "Access to elite cycling community and events",
      color: '#8B7355',
    },
    {
      icon: 'star-circle',
      title: "Distinguished Service",
      description: "Personalized attention to every detail",
      color: '#9F8170',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Elegant Hero Section */}
        <Animated.View style={[
          styles.hero,
          {
            opacity: fadeAnim,
            transform: [
              { translateY: slideAnim },
              { scale: scaleAnim }
            ],
          }
        ]}>
          <View style={styles.logoContainer}>
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <MaterialCommunityIcons 
                name="bike" 
                size={48} 
                color="#C6A07D"
              />
            </Animated.View>
          </View>
          <Text style={styles.brandName}>VÉLO ÉLITE</Text>
          <Text style={styles.tagline}>Exceptional Cycling Experience</Text>
        </Animated.View>

        {/* Premium Features */}
        <View style={styles.featuresSection}>
          {luxuryFeatures.map((feature, index) => (
            <Animated.View 
              key={feature.title}
              style={[
                styles.featureCard,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateY: slideAnim },
                    { scale: scaleAnim }
                  ],
                }
              ]}
            >
              <MaterialCommunityIcons 
                name={feature.icon} 
                size={36} 
                color={feature.color}
                style={styles.featureIcon}
              />
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        {/* Signature Experience Section */}
        <View style={styles.signatureSection}>
          <Animated.View style={[
            styles.signatureContent,
            { opacity: fadeAnim }
          ]}>
            <Text style={styles.signatureTitle}>The Signature Experience</Text>
            <Text style={styles.signatureText}>
              "Discover the epitome of cycling excellence through our meticulously curated experiences"
            </Text>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.buttonText}>Begin Your Journey</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  hero: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#262626',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#C6A07D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  brandName: {
    fontSize: 32,
    fontWeight: '200',
    color: '#C6A07D',
    letterSpacing: 8,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#8B7355',
    letterSpacing: 2,
    fontWeight: '300',
  },
  featuresSection: {
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  featureIcon: {
    marginRight: 20,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#262626',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  signatureSection: {
    padding: 32,
    backgroundColor: '#262626',
  },
  signatureContent: {
    alignItems: 'center',
  },
  signatureTitle: {
    fontSize: 24,
    fontWeight: '300',
    color: '#C6A07D',
    marginBottom: 16,
    letterSpacing: 2,
  },
  signatureText: {
    fontSize: 16,
    color: '#8B7355',
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 32,
    lineHeight: 24,
  },
  actionButton: {
    backgroundColor: '#C6A07D',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#1A1A1A',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 1,
  },
});