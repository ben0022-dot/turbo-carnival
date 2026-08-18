import { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bus, MapPin, Users, Clock, Navigation, CircleDot } from 'lucide-react-native';
import { useVehicles } from '@/hooks/useVehicles';
import { VehicleWithRoute } from '@/lib/supabase';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { vehicles, loading, error, refetch } = useVehicles();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleWithRoute | null>(null);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const activeVehicles = vehicles.filter(v => v.is_active);
  const totalCapacity = activeVehicles.reduce((sum, v) => sum + v.capacity, 0);
  const totalOccupancy = activeVehicles.reduce((sum, v) => sum + v.current_occupancy, 0);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading matatus...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={refetch}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Bus size={28} color="#3B82F6" />
          <View style={styles.headerText}>
            <Text style={styles.title}>Matatu Live</Text>
            <Text style={styles.subtitle}>Real-time matatu tracking</Text>
          </View>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Bus size={20} color="#3B82F6" />
          <Text style={styles.statValue}>{activeVehicles.length}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statCard}>
          <Users size={20} color="#10B981" />
          <Text style={styles.statValue}>{totalOccupancy}</Text>
          <Text style={styles.statLabel}>Passengers</Text>
        </View>
        <View style={styles.statCard}>
          <CircleDot size={20} color="#F59E0B" />
          <Text style={styles.statValue}>{totalCapacity - totalOccupancy}</Text>
          <Text style={styles.statLabel}>Seats Free</Text>
        </View>
      </View>

      <View style={styles.mapPlaceholder}>
        <View style={styles.mapContent}>
          <MapPin size={40} color="#3B82F6" />
          <Text style={styles.mapText}>Nairobi CBD</Text>
          <Text style={styles.mapSubtext}>{activeVehicles.length} matatus in service</Text>
        </View>
      </View>

      <View style={styles.vehiclesHeader}>
        <Text style={styles.vehiclesTitle}>Active Matatus</Text>
        <TouchableOpacity onPress={onRefresh}>
          <Text style={styles.refreshText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.vehiclesList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeVehicles.map((vehicle) => (
          <TouchableOpacity
            key={vehicle.id}
            style={[
              styles.vehicleCard,
              selectedVehicle?.id === vehicle.id && styles.vehicleCardSelected,
            ]}
            onPress={() => setSelectedVehicle(vehicle)}
          >
            <View style={styles.vehicleHeader}>
              <View style={[styles.vehicleBadge, { backgroundColor: vehicle.routes?.color || '#3B82F6' }]}>
                <Bus size={16} color="#FFFFFF" />
              </View>
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehiclePlate}>{vehicle.registration_number}</Text>
                <View style={styles.routeTag}>
                  <Text style={styles.routeNumber}>{vehicle.routes?.route_number || 'Unknown'}</Text>
                </View>
              </View>
              <View style={styles.occupancyContainer}>
                <Users size={14} color="#6B7280" />
                <Text style={styles.occupancyText}>
                  {vehicle.current_occupancy}/{vehicle.capacity}
                </Text>
              </View>
            </View>

            <View style={styles.vehicleDetails}>
              <View style={styles.detailRow}>
                <Navigation size={14} color="#6B7280" />
                <Text style={styles.detailText}>
                  {vehicle.routes?.name || 'Route not assigned'}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <MapPin size={14} color="#6B7280" />
                <Text style={styles.detailText}>
                  {vehicle.latitude && vehicle.longitude
                    ? `${vehicle.latitude.toFixed(4)}, ${vehicle.longitude.toFixed(4)}`
                    : 'Location unavailable'}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Clock size={14} color="#6B7280" />
                <Text style={styles.detailText}>
                  {vehicle.speed} km/h · Updated {new Date(vehicle.last_updated).toLocaleTimeString()}
                </Text>
              </View>
            </View>

            <View style={styles.capacityBar}>
              <View
                style={[
                  styles.capacityFill,
                  {
                    width: `${(vehicle.current_occupancy / vehicle.capacity) * 100}%`,
                    backgroundColor: vehicle.current_occupancy >= vehicle.capacity ? '#EF4444' :
                                    vehicle.current_occupancy >= vehicle.capacity * 0.8 ? '#F59E0B' : '#10B981',
                  },
                ]}
              />
            </View>
            <Text style={styles.capacityLabel}>
              {vehicle.current_occupancy >= vehicle.capacity ? 'Full' :
               `${vehicle.capacity - vehicle.current_occupancy} seats available`}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  mapPlaceholder: {
    marginHorizontal: 16,
    height: 180,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  mapContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
  },
  mapText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 8,
  },
  mapSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  vehiclesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  vehiclesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  refreshText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
  },
  vehiclesList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  vehicleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  vehicleCardSelected: {
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  vehicleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  vehicleBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vehicleInfo: {
    flex: 1,
    marginLeft: 12,
  },
  vehiclePlate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  routeTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  routeNumber: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  occupancyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  occupancyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  vehicleDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
  },
  capacityBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginTop: 12,
    overflow: 'hidden',
  },
  capacityFill: {
    height: '100%',
    borderRadius: 3,
  },
  capacityLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
});
