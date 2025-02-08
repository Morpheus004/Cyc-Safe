import 'react-native-get-random-values';
import { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import MapView, { MapPressEvent, Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { GooglePlaceData, GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import * as Location from 'expo-location';

// Replace with your Google Maps API key
const GOOGLE_MAPS_API_KEY = '';

interface Location {
  latitude: number;
  longitude: number;
}

export default function MapScreen() {
  const [origin, setOrigin] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<Location[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const mapRef = useRef<MapView | null>(null);
  const originRef = useRef<any>(null);
  const destinationRef = useRef<any>(null);
  const onOriginSelect = (data: any, details: any = null) => {
    if (details?.geometry?.location) {
      const newLocation = {
        latitude: details.geometry.location.lat,
        longitude: details.geometry.location.lng,
      };
      setOrigin(newLocation);

      // Center map on selected location
      mapRef.current?.animateToRegion({
        latitude: newLocation.latitude,
        longitude: newLocation.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    }
  };
  const onDestinationSelect = (data: any, details: any = null) => {
    if (details?.geometry?.location) {
      const newLocation = {
        latitude: details.geometry.location.lat,
        longitude: details.geometry.location.lng,
      };
      setDestination(newLocation);

      // Center map on selected location
      mapRef.current?.animateToRegion({
        latitude: newLocation.latitude,
        longitude: newLocation.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    }
  };
  const getCurrentLocation = async () => {
    setIsLoadingLocation(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // Add user feedback here
        Alert.alert('Permission denied', 'Location permission is required');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const currentLoc = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setCurrentLocation(currentLoc);

      // Get address for current location
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${currentLoc.latitude},${currentLoc.longitude}&key=${GOOGLE_MAPS_API_KEY}`
      );
      const data = await response.json();
      if (data.results && data.results[0]) {
        const address = data.results[0].formatted_address;
        return { location: currentLoc, address };
      }
      return { location: currentLoc, address: 'Current Location' };
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Failed to get current location');
      return null;
    } finally {
      setIsLoadingLocation(false);
    }
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getDirections = async () => {
    if (!origin || !destination) {
      Alert.alert('Missing Locations', 'Please select both start and destination locations');
      return;
    }
    setIsLoadingRoute(true);
    try {
      // Log the request for debugging
      console.log('Requesting directions:', {
        origin: `${origin.latitude},${origin.longitude}`,
        destination: `${destination.latitude},${destination.longitude}`
      });

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&mode=bicycling&key=${GOOGLE_MAPS_API_KEY}`
      );

      const data = await response.json();
      console.log('API Response:', data);

      if (data.status !== 'OK') {
        throw new Error(data.status);
      }

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        if (!route.overview_polyline || !route.overview_polyline.points) {
          throw new Error('No polyline found in response');
        }

        const points = decodePolyline(route.overview_polyline.points);
        console.log('Decoded points:', points.length);

        setRouteCoordinates(points);

        // Fit the map to show the entire route
        if (mapRef.current && points.length > 0) {
          mapRef.current.fitToCoordinates(points, {
            edgePadding: {
              top: 50,
              right: 50,
              bottom: 50,
              left: 50
            },
            animated: true
          });
        }
      } else {
        throw new Error('No routes found');
      }
    } catch (error) {
      console.error('Error fetching directions:', error);
      Alert.alert(
        'Error',
        'Unable to find a cycling route between these locations. Please try different locations.'
      );
    } finally {
      setIsLoadingRoute(false);
    }
  };
  const clearRoute = () => {
    setOrigin(null);
    setDestination(null);
    setRouteCoordinates([]);
    if (originRef.current) {
      originRef.current.setAddressText('');
    }
    if (destinationRef.current) {
      destinationRef.current.setAddressText('');
    }
  };
  const handleCurrentLocationSelect = async (isOrigin: boolean) => {
    const result = await getCurrentLocation();
    if (result) {
      const { location, address } = result;
      if (isOrigin) {
        setOrigin(location);
        if (originRef.current) {
          originRef.current.setAddressText(address);
        }
      } else {
        setDestination(location);
        if (destinationRef.current) {
          destinationRef.current.setAddressText(address);
        }
      }
    }
  };

  // Google Polyline decoder
  const decodePolyline = (encoded: string): Location[] => {
    const points: Location[] = [];
    let index = 0;
    const len = encoded.length;
    let lat = 0;
    let lng = 0;

    while (index < len) {
      let shift = 0;
      let result = 0;

      do {
        const b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (result >= 0x20);

      const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lat += dlat;

      shift = 0;
      result = 0;

      do {
        const b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (result >= 0x20);

      const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lng += dlng;

      const point: Location = {
        latitude: lat * 1e-5,
        longitude: lng * 1e-5
      };

      points.push(point);
    }

    return points;
  }

  const onMapPress = (e: MapPressEvent) => {
    // If origin isn't set, set it first
    if (!origin) {
      setOrigin(e.nativeEvent.coordinate);
      // Update the origin search box text
      if (originRef.current) {
        // Get address for tapped location
        fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${e.nativeEvent.coordinate.latitude},${e.nativeEvent.coordinate.longitude}&key=${GOOGLE_MAPS_API_KEY}`
        )
          .then(response => response.json())
          .then(data => {
            if (data.results && data.results[0]) {
              originRef.current.setAddressText(data.results[0].formatted_address);
            }
          })
          .catch(error => console.error('Error getting address:', error));
      }
    }
    // If origin is set but destination isn't, set destination
    else {
      setDestination(e.nativeEvent.coordinate);
      // Update the destination search box text
      if (destinationRef.current) {
        fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${e.nativeEvent.coordinate.latitude},${e.nativeEvent.coordinate.longitude}&key=${GOOGLE_MAPS_API_KEY}`
        )
          .then(response => response.json())
          .then(data => {
            if (data.results && data.results[0]) {
              destinationRef.current.setAddressText(data.results[0].formatted_address);
            }
          })
          .catch(error => console.error('Error getting address:', error));
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Safe Route</Text>
        <View style={styles.headerIcons}>
          <MaterialCommunityIcons name="compass" size={24} color="#2563EB" />
          <MaterialCommunityIcons name="shield" size={24} color="#4B5563" />
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <GooglePlacesAutocomplete
            ref={originRef}
            placeholder="Start location"
            onPress={onOriginSelect}
            query={{
              key: GOOGLE_MAPS_API_KEY,
              language: 'en',
              types: '(cities)|establishment|geocode|address',
              components: 'country:in',
              strictbounds: false,
            }}
            fetchDetails={true}
            styles={autocompleteStyles}
            enablePoweredByContainer={false}
            minLength={2}
            textInputProps={{
              autoCapitalize: 'none',
              autoCorrect: false,
              placeholderTextColor: '#6B7280',
            }}
            debounce={300} // Add debounce to reduce API calls
            nearbyPlacesAPI="GooglePlacesSearch" // Enable nearby places search
            GooglePlacesSearchQuery={{
              rankby: 'distance',
            }}
            GooglePlacesDetailsQuery={{
              fields: 'geometry,formatted_address',
            }}
            renderRow={(data: GooglePlaceData) => (
              <View style={autocompleteStyles.row}>
                <Text style={autocompleteStyles.description}>{data.description}</Text>
              </View>
            )}
            // listEmptyComponent={
            //   <View style={{ padding: 15 }}>
            //     <Text>No results found</Text>
            //   </View>
            // }
            renderRightButton={() => (
              <TouchableOpacity
                style={styles.currentLocationButton}
                onPress={() => handleCurrentLocationSelect(true)}
                disabled={isLoadingLocation}
              >
                {isLoadingLocation ? (
                  <ActivityIndicator size="small" color="#2563EB" />
                ) : (
                  <MaterialCommunityIcons name="crosshairs-gps" size={24} color="#2563EB" />
                )}
              </TouchableOpacity>
            )}
          />
        </View>

        <View style={styles.searchInputContainer}>
          <GooglePlacesAutocomplete
            ref={destinationRef}
            placeholder="Destination"
            onPress={onDestinationSelect}
            query={{
              key: GOOGLE_MAPS_API_KEY,
              language: 'en',
              components: 'country:in',
              types: 'geocode|establishment',
            }}
            fetchDetails={true}
            styles={autocompleteStyles}
            enablePoweredByContainer={false}
            minLength={2}
            textInputProps={{
              autoCapitalize: 'none',
              autoCorrect: false,
              placeholderTextColor: '#6B7280',
            }}
            debounce={300}
            nearbyPlacesAPI="GooglePlacesSearch"
            GooglePlacesSearchQuery={{
              rankby: 'distance',
            }}
            GooglePlacesDetailsQuery={{
              fields: 'geometry,formatted_address',
            }}
            renderRightButton={() => (
              <TouchableOpacity
                style={styles.currentLocationButton}
                onPress={() => handleCurrentLocationSelect(false)}
                disabled={isLoadingLocation}
              >
                {isLoadingLocation ? (
                  <ActivityIndicator size="small" color="#2563EB" />
                ) : (
                  <MaterialCommunityIcons name="crosshairs-gps" size={24} color="#2563EB" />
                )}
              </TouchableOpacity>
            )}
          />
        </View>
        <TouchableOpacity
          style={[styles.routeButton, { backgroundColor: '#EF4444' }]}
          onPress={clearRoute}
        >
          <Text style={styles.routeButtonText}>Clear Route</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.routeButton}
          onPress={getDirections}
        >
          <Text style={styles.routeButtonText}>Get Cycling Route</Text>
        </TouchableOpacity>
      </View>
      {!origin && (
        <View style={styles.mapOverlay}>
          <Text style={styles.mapOverlayText}>
            Tap on the map to set start location
          </Text>
        </View>
      )}
      {origin && !destination && (
        <View style={styles.mapOverlay}>
          <Text style={styles.mapOverlayText}>
            Tap on the map to set destination
          </Text>
        </View>
      )}
      {currentLocation && (
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          initialRegion={{
            latitude: currentLocation?.latitude || 0,
            longitude: currentLocation?.longitude || 0,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
          onPress={onMapPress}
        >
          {origin && (
            <Marker
              coordinate={origin}
              title="Start"
              pinColor="green"
            />
          )}
          {destination && (
            <Marker
              coordinate={destination}
              title="Destination"
              pinColor="red"
            />
          )}
          {routeCoordinates.length > 0 && (
            <Polyline
              coordinates={routeCoordinates}
              strokeWidth={4}
              strokeColor="#2563EB"
              geodesic={true}
            />
          )}
        </MapView>
      )}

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
  mapOverlay: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    zIndex: 1,
    alignItems: 'center',
  },
  mapOverlayText: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
    borderRadius: 20,
    fontSize: 14,
    color: '#2563EB',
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
  searchContainer: {
    padding: 16,
    backgroundColor: 'white',
    zIndex: 1,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  currentLocationButton: {
    padding: 10,
    marginLeft: 8,
  },
  map: {
    flex: 1,
  },
  routeButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  routeButtonText: {
    color: 'white',
    fontWeight: 'bold',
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

const autocompleteStyles = {
  container: {
    flex: 1,
  },
  textInput: {
    height: 48,
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingRight: 40,
    fontSize: 16,
    backgroundColor: 'white',
  },
  listView: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 8,
    elevation: 3,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  description: {
    color: '#1F2937',
    fontSize: 14,
  },
  row: {
    padding: 13,
    minHeight: 44,
  },
};
