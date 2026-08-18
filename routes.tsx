import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Route, MapPin, DollarSign, ChevronRight, Search, X, Bus } from 'lucide-react-native';
import { useRoutes } from '@/hooks/useRoutes';
import { useVehicles } from '@/hooks/useVehicles';
import { Route as RouteType } from '@/lib/supabase';

export default function RoutesScreen() {
  const { routes, loading: routesLoading, error: routesError, refetch: refetchRoutes } = useRoutes();
  const { vehicles, refetch: refetchVehicles } = useVehicles();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [expandedRoute, setExpandedRoute] = useState<string | null>(null);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchRoutes(), refetchVehicles()]);
    setRefreshing(false);
  }, [refetchRoutes, refetchVehicles]);

  const filteredRoutes = useMemo(() => {
    if (!searchQuery.trim()) return routes;
    const query = searchQuery.toLowerCase();
    return routes.filter(
      route =>
        route.route_number.toLowerCase().includes(query) ||
        route.name.toLowerCase().includes(query) ||
        route.start_location.toLowerCase().includes(query) ||
        route.end_location.toLowerCase().includes(query)
    );
  }, [routes, searchQuery]);

  const getVehiclesForRoute = useCallback(
    (routeId: string) => vehicles.filter((v) => v.route_id === routeId && v.is_active),
    [vehicles]
  );

  const clearSearch = () => setSearchQuery('');

  const toggleRoute = (routeId: string) => {
    setExpandedRoute(expandedRoute === routeId ? null : routeId);
  };

  if (routesLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading routes...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (routesError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{routesError}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={refetchRoutes}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Routes</Text>
        <Text style={styles.subtitle}>{routes.length} routes available</Text>
      </View>

      <View style={styles.searchContainer}>
        <Search size={18} color="#6B7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search routes..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
            <X size={18} color="#6B7280" />
          </TouchableOpacity>
        )}
      </View>

      {filteredRoutes.length === 0 && searchQuery.length > 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No routes found for "{searchQuery}"</Text>
        </View>
      )}

      <FlatList
        data={filteredRoutes}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={({ item: route }) => {
          const routeVehicles = getVehiclesForRoute(route.id);
          const isExpanded = expandedRoute === route.id;

          return (
            <TouchableOpacity
              style={styles.routeCard}
              onPress={() => toggleRoute(route.id)}
              activeOpacity={0.7}
            >
              <View style={styles.routeHeader}>
                <View style={[styles.routeBadge, { backgroundColor: route.color }]}>
                  <Text style={styles.routeBadgeText}>{route.route_number}</Text>
                </View>
                <View style={styles.routeInfo}>
                  <Text style={styles.routeName}>{route.name}</Text>
                  <View style={styles.routePath}>
                    <MapPin size={12} color="#6B7280" />
                    <Text style={styles.routePathText}>
                      {route.start_location} → {route.end_location}
                    </Text>
                  </View>
                </View>
                <View style={styles.routeMeta}>
                  <View style={styles.fareContainer}>
                    <DollarSign size={14} color="#10B981" />
                    <Text style={styles.fareText}>{route.fare}</Text>
                  </View>
                  <View style={styles.vehicleCount}>
                    <Bus size={14} color="#3B82F6" />
                    <Text style={styles.vehicleCountText}>{routeVehicles.length}</Text>
                  </View>
                </View>
                <ChevronRight
                  size={20}
                  color="#9CA3AF"
                  style={[styles.chevron, isExpanded && styles.chevronRotated]}
                />
              </View>

              {isExpanded && routeVehicles.length > 0 && (
                <View style={styles.vehiclesContainer}>
                  <View style={styles.vehiclesDivider} />
                  <Text style={styles.vehiclesTitle}>Active Matatus</Text>
                  {routeVehicles.map((vehicle) => (
                    <View key={vehicle.id} style={styles.vehicleItem}>
                      <View style={styles.vehicleItemRow}>
                        <Bus size={16} color={route.color} />
                        <Text style={styles.vehiclePlate}>{vehicle.registration_number}</Text>
                        <Text style={styles.vehicleOccupancy}>
                          {vehicle.current_occupancy}/{vehicle.capacity} passengers
                        </Text>
                      </View>
                      <View style={styles.vehicleItemRow}>
                        <Text style={styles.driverText} numberOfLines={1}>
                          Driver: {vehicle.driver_name || 'Unknown'}
                        </Text>
                        <Text style={styles.speedText}>{vehicle.speed} km/h</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {isExpanded && routeVehicles.length === 0 && (
                <View style={styles.vehiclesContainer}>
                  <View style={styles.vehiclesDivider} />
                  <Text style={styles.noVehiclesText}>No active matatus on this route</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        }}
      />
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: '#111827',
  },
  clearButton: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6B7280',
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  routeCard: {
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
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  routeBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  routeInfo: {
    flex: 1,
    marginLeft: 12,
  },
  routeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  routePath: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  routePathText: {
    fontSize: 13,
    color: '#6B7280',
  },
  routeMeta: {
    alignItems: 'flex-end',
    marginRight: 8,
    gap: 4,
  },
  fareContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  fareText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
  },
  vehicleCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  vehicleCountText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '600',
  },
  chevron: {
    marginLeft: 4,
  },
  chevronRotated: {
    transform: [{ rotate: '90deg' }],
  },
  vehiclesContainer: {
    marginTop: 12,
  },
  vehiclesDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginBottom: 12,
  },
  vehiclesTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  vehicleItem: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  vehicleItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vehiclePlate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  vehicleOccupancy: {
    fontSize: 13,
    color: '#6B7280',
  },
  driverText: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
  },
  speedText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
  noVehiclesText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    paddingVertical: 8,
  },
});
