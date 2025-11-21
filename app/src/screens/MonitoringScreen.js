import { useCallback, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity, // <--- Pastikan ini di-import
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useMqttSensor } from "../hooks/useMqttSensor.js";
import { Api } from "../services/api.js";
import { DataTable } from "../components/DataTable.js";
import { SafeAreaView } from "react-native-safe-area-context";

export function MonitoringScreen() {
  const { temperature, timestamp, connectionState, error: mqttError } = useMqttSensor();
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState(null);

  // --- STATE UNTUK PAGINATION ---
  const [page, setPage] = useState(1);
  const [limit] = useState(10); // Batas 10 data per halaman

  const fetchReadings = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      // Kirim parameter page ke API
      const data = await Api.getSensorReadings(page, limit);
      setReadings(data ?? []);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]); // Fetch ulang jika 'page' berubah

  useFocusEffect(
    useCallback(() => {
      fetchReadings();
    }, [fetchReadings])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setPage(1); // Reset ke halaman 1 saat refresh
      await fetchReadings();
    } finally {
      setRefreshing(false);
    }
  }, [fetchReadings]);

  // --- FUNGSI NAVIGASI ---
  const handlePrevious = () => {
    if (page > 1) setPage((p) => p - 1);
  };

  const handleNext = () => {
    // Jika data penuh (10 item), kemungkinan masih ada halaman berikutnya
    if (readings.length === limit) {
        setPage((p) => p + 1);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Bagian Header Realtime (Atas) */}
      <View style={styles.card}>
        <Text style={styles.title}>Realtime Temperature</Text>
        <View style={styles.valueRow}>
          <Text style={styles.temperatureText}>
            {typeof temperature === "number" ? `${temperature.toFixed(2)}°C` : "--"}
          </Text>
        </View>
        <Text style={styles.metaText}>MQTT status: {connectionState}</Text>
        {timestamp && (
          <Text style={styles.metaText}>
            Last update: {new Date(timestamp).toLocaleString()}
          </Text>
        )}
        {mqttError && <Text style={styles.errorText}>MQTT error: {mqttError}</Text>}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>History (Halaman {page})</Text>
        {loading && <ActivityIndicator size="small" />}
      </View>
      
      {apiError && <Text style={styles.errorText}>Failed to load history: {apiError}</Text>}
      
      {/* Tabel Data */}
      <DataTable
        columns={[
          {
            key: "recorded_at",
            title: "Timestamp",
            render: (value) => <Text>{value ? new Date(value).toLocaleString() : "--"}</Text>,
          },
          {
            key: "temperature",
            title: "Temp (°C)",
            render: (value) =>
              <Text>{typeof value === "number" ? `${Number(value).toFixed(2)}` : "--"}</Text>,
          },
          {
            key: "threshold_value",
            title: "Limit (°C)",
            render: (value) =>
              <Text>{typeof value === "number" ? `${Number(value).toFixed(2)}` : "--"}</Text>,
          },
        ]}
        data={readings}
        keyExtractor={(item) => item.id}
      />

      {/* ============================================= */}
      {/* BAGIAN INI YANG MUNGKIN HILANG SEBELUMNYA */}
      {/* Tombol Navigasi Pagination */}
      {/* ============================================= */}
      <View style={styles.paginationContainer}>
          <TouchableOpacity 
            style={[styles.pageButton, page === 1 && styles.disabledButton]} 
            onPress={handlePrevious}
            disabled={page === 1 || loading}
          >
            <Text style={styles.pageButtonText}>Sebelumnya</Text>
          </TouchableOpacity>

          <Text style={styles.pageInfo}>Halaman {page}</Text>

          <TouchableOpacity 
            style={[styles.pageButton, readings.length < limit && styles.disabledButton]} 
            onPress={handleNext}
            disabled={readings.length < limit || loading}
          >
            <Text style={styles.pageButtonText}>Berikutnya</Text>
          </TouchableOpacity>
      </View>
      {/* ============================================= */}

    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f8f9fb",
    padding: 16,
    paddingBottom: 50, 
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 12 },
  valueRow: { flexDirection: "row", alignItems: "flex-end" },
  temperatureText: { fontSize: 48, fontWeight: "700", color: "#ff7a59" },
  metaText: { marginTop: 8, color: "#555" },
  errorText: { marginTop: 8, color: "#c82333" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: "600" },
  
  // --- Styles Pagination ---
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,      // Jarak dari tabel
    marginBottom: 30,   // Jarak dari bawah layar
    paddingHorizontal: 10,
  },
  pageButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  disabledButton: {
    backgroundColor: '#cbd5e1',
  },
  pageButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  pageInfo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#444',
  }
});