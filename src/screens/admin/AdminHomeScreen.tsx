import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { lightTheme, darkTheme, spacing, fontSize, borderRadius } from '../../constants/theme';
import { Card } from '../../components/Card';
import { supabase } from '../../lib/supabase';

interface AdminHomeScreenProps {
  navigation: any;
}

export const AdminHomeScreen: React.FC<AdminHomeScreenProps> = ({ navigation }) => {
  const { isDark } = useThemeStore();
  const theme = isDark ? darkTheme : lightTheme;
  const { user } = useAuthStore();

  const [stats, setStats] = useState({
    totalProductos: 0,
    productosStockBajo: 0,
    totalEmpleados: 0,
    ventasHoy: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    if (!user) return;

    try {
      // Total de productos
      const { count: productosCount } = await supabase
        .from('producto')
        .select('*', { count: 'exact', head: true });

      // Productos con stock bajo (menos de 10)
      const { count: stockBajoCount } = await supabase
        .from('producto')
        .select('*', { count: 'exact', head: true })
        .lt('stock', 10);

      // Total de empleados
      const { count: empleadosCount } = await supabase
        .from('empleado')
        .select('*', { count: 'exact', head: true });

      // Ventas de hoy
      const today = new Date().toISOString().split('T')[0];
      const { count: ventasHoyCount } = await supabase
        .from('venta')
        .select('*', { count: 'exact', head: true })
        .gte('fecha', today)
        .lte('fecha', today + 'T23:59:59');

      setStats({
        totalProductos: productosCount || 0,
        productosStockBajo: stockBajoCount || 0,
        totalEmpleados: empleadosCount || 0,
        ventasHoy: ventasHoyCount || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  useEffect(() => {
    loadStats();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const menuItems = [
    {
      title: 'Gestión de Inventario',
      icon: 'cube-outline',
      color: theme.primary,
      onPress: () => navigation.navigate('Inventory'),
      badge: stats.productosStockBajo > 0 ? stats.productosStockBajo : undefined,
    },
    {
      title: 'Asignar Repartos',
      icon: 'send-outline',
      color: theme.success,
      onPress: () => navigation.navigate('AssignDeliveries'),
    },
    {
      title: 'Asistencia de Empleados',
      icon: 'people-outline',
      color: theme.secondary,
      onPress: () => navigation.navigate('AllAttendance'),
    },
    {
      title: 'Seguimiento de Repartos',
      icon: 'bicycle-outline',
      color: theme.info,
      onPress: () => navigation.navigate('Orders'),
    },
    {
      title: 'Mi Asistencia',
      icon: 'time-outline',
      color: theme.warning,
      onPress: () => navigation.navigate('Attendance'),
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: theme.textSecondary }]}>
            Panel de Administración
          </Text>
          <Text style={[styles.name, { color: theme.text }]}>
            {user?.nombre}
          </Text>
          <Text style={[styles.role, { color: theme.textSecondary }]}>
            Administrador
          </Text>
        </View>

        <Card style={styles.statsCard}>
          <Text style={[styles.statsTitle, { color: theme.text }]}>
            Resumen General
          </Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.primary }]}>
                {stats.totalProductos}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Productos
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.error }]}>
                {stats.productosStockBajo}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Stock bajo
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.secondary }]}>
                {stats.totalEmpleados}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Empleados
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.success }]}>
                {stats.ventasHoy}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Ventas hoy
              </Text>
            </View>
          </View>
        </Card>

        <View style={styles.menu}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                {
                  backgroundColor: theme.card,
                  ...theme.shadow,
                },
              ]}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
                <Ionicons name={item.icon as any} size={28} color={item.color} />
              </View>
              <Text style={[styles.menuTitle, { color: theme.text }]}>
                {item.title}
              </Text>
              {item.badge !== undefined && item.badge > 0 && (
                <View style={[styles.badge, { backgroundColor: theme.error }]}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    marginBottom: spacing.xl,
  },
  greeting: {
    fontSize: fontSize.md,
  },
  name: {
    fontSize: fontSize.xxxl,
    fontWeight: 'bold',
    marginVertical: spacing.xs,
  },
  role: {
    fontSize: fontSize.sm,
  },
  statsCard: {
    marginBottom: spacing.lg,
  },
  statsTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statValue: {
    fontSize: fontSize.xxxl,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  menu: {
    gap: spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  menuTitle: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  badge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: fontSize.xs,
    fontWeight: 'bold',
  },
});
