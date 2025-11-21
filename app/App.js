import React, { useState, useEffect } from "react";
import { View, Text } from 'react-native';
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { enableScreens } from "react-native-screens";
import { SafeAreaProvider } from "react-native-safe-area-context";

// --- IMPORTS ---
import { MonitoringScreen } from "./src/screens/MonitoringScreen.js";
import { ControlScreen } from "./src/screens/ControlScreen.js";
import { LoginScreen } from "./src/screens/LoginScreen.js";
import { ProfileScreen } from "./src/screens/ProfileScreen.js"; // <--- 1. IMPORT PROFILE

import { assertConfig } from "./src/services/config.js";
import supabase from './src/services/supabaseClient';

const Tab = createBottomTabNavigator();

enableScreens(true);

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    assertConfig();
    
    // 1. Ambil sesi awal
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // 2. Dengarkan perubahan sesi
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setLoading((prev) => (prev ? false : prev)); 
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: "#f8f9fb",
    },
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Memuat konfigurasi dan sesi...</Text>
      </View>
    );
  }

  const isAuthenticated = !!session;

  // (LogoutComponent DIHAPUS karena fiturnya sudah dipindah ke ProfileScreen)

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={theme}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: true,
            headerTitle: "IOTWatch",
            headerTitleAlign: "center",
            headerTintColor: "#1f2937",
            headerStyle: { backgroundColor: "#f8f9fb" },
            headerTitleStyle: { fontWeight: "600", fontSize: 18 },
            tabBarActiveTintColor: "#2563eb",
            tabBarInactiveTintColor: "#94a3b8",
            tabBarIcon: ({ color, size }) => {
              let iconName;
              if (route.name === "Monitoring") {
                iconName = "analytics";
              } else if (route.name === "Control") {
                iconName = "options";
              } else if (route.name === "Login") {
                iconName = "log-in";
              } else if (route.name === "Profile") {
                iconName = "person"; // <--- 2. ICON UNTUK PROFILE
              }
              return <Ionicons name={iconName} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Monitoring" component={MonitoringScreen} />

          {isAuthenticated ? (
            <>
              <Tab.Screen name="Control" component={ControlScreen} />
              
              {/* 3. GANTI LOGOUT DENGAN PROFILE */}
              <Tab.Screen name="Profile" component={ProfileScreen} />
            </>
          ) : (
            <>
              <Tab.Screen name="Login" component={LoginScreen} />
            </>
          )}
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}