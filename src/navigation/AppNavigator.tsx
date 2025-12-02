import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { useCartStore } from '../store/cartStore';
import { lightTheme, darkTheme } from '../constants/theme';
import { Loading } from '../components/Loading';

// Ventana de autenticación
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';

// Pantalla de empleados
import { EmployeeHomeScreen } from '../screens/employee/EmployeeHomeScreen';
import { OrdersScreen } from '../screens/employee/OrdersScreen';
import { AttendanceScreen } from '../screens/employee/AttendanceScreen';

// Pantalla de administradores
import { AdminHomeScreen } from '../screens/admin/AdminHomeScreen';
import { InventoryScreen } from '../screens/admin/InventoryScreen';
import { AllAttendanceScreen } from '../screens/admin/AllAttendanceScreen';
import { UsersManagementScreen } from '../screens/admin/UsersManagementScreen';
import { AssignDeliveriesScreen } from '../screens/admin/AssignDeliveriesScreen';

// Pantalla de clientes
import { ClientHomeScreen } from '../screens/client/ClientHomeScreen';
import { CartScreen } from '../screens/client/CartScreen';
import { ProductDetailScreen } from '../screens/client/ProductDetailScreen';
import { MyOrdersScreen } from '../screens/client/MyOrdersScreen';

// Pantalla de repartidores
import { DeliveryHomeScreen } from '../screens/delivery/DeliveryHomeScreen';
import { DeliveryMapScreen } from '../screens/delivery/DeliveryMapScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Navegación para administradores
const AdminTabNavigator = () => {
  const { isDark } = useThemeStore();
  const theme = isDark ? darkTheme : lightTheme;

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
        },
        headerStyle: {
          backgroundColor: theme.primary,
        },
        headerTintColor: '#ffffff',
      }}
    >
      <Tab.Screen
        name="Home"
        component={AdminHomeScreen}
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryScreen}
        options={{
          title: 'Inventario',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cube" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="AllAttendance"
        component={AllAttendanceScreen}
        options={{
          title: 'Asistencia',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Users"
        component={UsersManagementScreen}
        options={{
          title: 'Usuarios',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-add" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="AssignDeliveries"
        component={AssignDeliveriesScreen}
        options={{
          title: 'Asignar Repartos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="send" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          title: 'Repartos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bicycle" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{
          title: 'Mi Asistencia',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="time" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Navegación para empleados
const EmployeeTabNavigator = () => {
  const { isDark } = useThemeStore();
  const theme = isDark ? darkTheme : lightTheme;

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
        },
        headerStyle: {
          backgroundColor: theme.primary,
        },
        headerTintColor: '#ffffff',
      }}
    >
      <Tab.Screen
        name="Home"
        component={EmployeeHomeScreen}
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          title: 'Repartos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bicycle" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{
          title: 'Asistencia',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="time" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Stack Navigator para Delivery Home (incluye mapa)
const DeliveryHomeStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DeliveryHomeMain" component={DeliveryHomeScreen} />
      <Stack.Screen name="DeliveryMap" component={DeliveryMapScreen} />
    </Stack.Navigator>
  );
};

// Navegación para repartidores
const DeliveryTabNavigator = () => {
  const { isDark } = useThemeStore();
  const theme = isDark ? darkTheme : lightTheme;

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
        },
        headerStyle: {
          backgroundColor: theme.primary,
        },
        headerTintColor: '#ffffff',
      }}
    >
      <Tab.Screen
        name="DeliveryHome"
        component={DeliveryHomeStackNavigator}
        options={{
          title: 'Repartos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bicycle" size={size} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Stack Navigator para Home (incluye detalle de producto)
const HomeStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={ClientHomeScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
    </Stack.Navigator>
  );
};

// Navegación para clientes
const ClientTabNavigator = () => {
  const { isDark } = useThemeStore();
  const theme = isDark ? darkTheme : lightTheme;

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: 'Carrito',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cart" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="MyOrders"
        component={ClientOrdersScreen}
        options={{
          title: 'Mis Pedidos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="receipt" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Pantalla de perfil compartida
const ProfileScreen = ({ navigation }: any) => {
  const { isDark } = useThemeStore();
  const theme = isDark ? darkTheme : lightTheme;
  const { user, signOut } = useAuthStore();
  const { setTheme, mode } = useThemeStore();

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: 20 }}>
      <Text style={{ color: theme.text, fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        Perfil
      </Text>
      <Text style={{ color: theme.text, marginBottom: 10 }}>Nombre: {user?.nombre}</Text>
      <Text style={{ color: theme.text, marginBottom: 10 }}>Usuario: {user?.usuario}</Text>
      <Text style={{ color: theme.text, marginBottom: 20 }}>Rol: {user?.rol}</Text>
      
      <TouchableOpacity
        style={{ backgroundColor: theme.primary, padding: 15, borderRadius: 8, marginBottom: 10 }}
        onPress={() => {
          let nextMode: 'light' | 'dark' | 'auto';
          if (mode === 'light') {
            nextMode = 'dark';
          } else if (mode === 'dark') {
            nextMode = 'auto';
          } else {
            nextMode = 'light';
          }
          setTheme(nextMode);
        }}
      >
        <Text style={{ color: '#ffffff', textAlign: 'center' }}>
          Tema: {mode === 'light' ? 'Claro' : mode === 'dark' ? 'Oscuro' : 'Automático'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={{ backgroundColor: theme.error, padding: 15, borderRadius: 8 }}
        onPress={signOut}
      >
        <Text style={{ color: '#ffffff', textAlign: 'center' }}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
};

// Usar la pantalla completa de pedidos
const ClientOrdersScreen = MyOrdersScreen;

export const AppNavigator = () => {
  const { user, isLoading, loadUser, isAuthenticated } = useAuthStore();
  const { loadTheme } = useThemeStore();
  const { loadCart } = useCartStore();

  useEffect(() => {
    const initialize = async () => {
      await loadTheme();
      await loadUser();
      await loadCart();
    };
    initialize();
  }, []);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : user?.rol === 'admin' ? (
          <Stack.Screen name="AdminApp" component={AdminTabNavigator} />
        ) : user?.rol === 'repartidor' ? (
          <Stack.Screen name="DeliveryApp" component={DeliveryTabNavigator} />
        ) : user?.rol === 'empleado' && user?.cargo === 'Repartidor' ? (
          <Stack.Screen name="DeliveryApp" component={DeliveryTabNavigator} />
        ) : user?.rol === 'empleado' ? (
          <Stack.Screen name="EmployeeApp" component={EmployeeTabNavigator} />
        ) : (
          <Stack.Screen name="ClientApp" component={ClientTabNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

import { View, Text, TouchableOpacity } from 'react-native';
