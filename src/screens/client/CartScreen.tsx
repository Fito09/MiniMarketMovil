import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../store/themeStore';
import { useCartStore } from '../../store/cartStore';
import { lightTheme, darkTheme, spacing, fontSize, borderRadius } from '../../constants/theme';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { LocationPicker } from '../../components/LocationPicker';
import { PlusIcon, MinusIcon } from '../../components/BootstrapIcons';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';

const GOOGLE_MAPS_API_KEY = 'AIzaSyA6yEbJ-qo0hd0cwJiiptD4txGHlHk8_qY';

interface CartScreenProps {
  navigation: any;
}

export const CartScreen: React.FC<CartScreenProps> = ({ navigation }) => {
  const { isDark } = useThemeStore();
  const theme = isDark ? darkTheme : lightTheme;
  const { user } = useAuthStore();
  const { items, total, updateQuantity, removeItem, clearCart, deliveryType, deliveryAddress, setDeliveryType, setDeliveryAddress } = useCartStore();

  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) {
      Alert.alert('Carrito vacío', 'Agrega productos antes de continuar');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'Debes iniciar sesión para continuar');
      return;
    }

    if (deliveryType === 'Entrega a domicilio' && !deliveryAddress.trim()) {
      Alert.alert(
        'Dirección requerida',
        'Por favor ingresa la dirección de envío'
      );
      return;
    }

    setLoading(true);

    try {
      // 1. Obtener el id_cliente desde la tabla cliente
      const { data: clienteData, error: clienteError } = await supabase
        .from('cliente')
        .select('id_cliente')
        .eq('id_usuario', user.id_usuario)
        .maybeSingle();

      if (clienteError) {
        throw new Error('Error al buscar el cliente: ' + clienteError.message);
      }

      if (!clienteData) {
        throw new Error('Tu usuario no está registrado como cliente. Por favor contacta al administrador.');
      }

      // 2. Obtener un empleado para asignar la venta (puede ser cualquiera)
      const { data: empleadoData, error: empleadoError } = await supabase
        .from('empleado')
        .select('id_empleado')
        .limit(1)
        .single();

      if (empleadoError || !empleadoData) {
        throw new Error('No hay empleados disponibles para procesar la venta');
      }

      // 3. Obtener el repartidor con menos pedidos asignados (si es entrega a domicilio)
      let id_repartidor = null;
      if (deliveryType === 'Entrega a domicilio') {
        // Obtener todos los repartidores (usuarios con rol 'repartidor')
        const { data: repartidores, error: repartidoresError } = await supabase
          .from('empleado')
          .select('id_empleado, usuario:id_usuario(rol)')
          .eq('usuario.rol', 'repartidor');

        if (!repartidoresError && repartidores && repartidores.length > 0) {
          // Contar pedidos pendientes para cada repartidor
          let repartidorConMenosPedidos = (repartidores[0] as any).id_empleado;
          let menorCantidad = Infinity;

          for (const repartidor of repartidores) {
            const { count, error: countError } = await supabase
              .from('venta')
              .select('*', { count: 'exact', head: true })
              .eq('id_repartidor', (repartidor as any).id_empleado)
              .in('estado', ['pendiente', 'recogido', 'en_ruta']);

            const cantidad = !countError ? (count || 0) : 0;
            if (cantidad < menorCantidad) {
              menorCantidad = cantidad;
              repartidorConMenosPedidos = (repartidor as any).id_empleado;
            }
          }

          id_repartidor = repartidorConMenosPedidos;
        }
      }

      // 4. Crear venta
      const { data: venta, error: ventaError } = await supabase
        .from('venta')
        .insert([
          {
            id_cliente: (clienteData as any).id_cliente,
            id_empleado: (empleadoData as any).id_empleado,
            total: total,
            tipo_entrega: deliveryType,
            direccion_envio: deliveryType === 'Entrega a domicilio' ? deliveryAddress : null,
            id_repartidor: id_repartidor,
            estado: 'pendiente',
          },
        ] as any)
        .select()
        .single();

      if (ventaError) throw ventaError;

      // 5. Crear detalles de la venta
      const detalles = items.map((item) => ({
        id_venta: (venta as any).id_venta,
        id_producto: item.id_producto,
        cantidad: item.cantidad,
        precio_unitario: item.precio,
      }));

      const { error: detallesError } = await supabase
        .from('detalle_venta')
        .insert(detalles as any);

      if (detallesError) throw detallesError;

      // 6. Actualizar stock de productos
      for (const item of items) {
        const { error: stockError } = await supabase
          .from('producto')
          .update({ stock: item.stock - item.cantidad } as any)
          .eq('id_producto', item.id_producto);

        if (stockError) throw stockError;
      }

      // 7. Obtener datos del cliente para la notificación
      const { data: clienteInfo } = await supabase
        .from('cliente')
        .select('nombre, telefono')
        .eq('id_cliente', (clienteData as any).id_cliente)
        .single();

      // 8. Crear notificación para el repartidor (si es entrega a domicilio)
      if (id_repartidor && clienteInfo) {
        const { error: notifError } = await supabase
          .from('notificaciones')
          .insert([
            {
              id_repartidor: id_repartidor,
              id_venta: (venta as any).id_venta,
              tipo: 'nuevo_pedido',
              titulo: '🚚 Nuevo Pedido Asignado',
              mensaje: `Nuevo pedido para ${clienteInfo.nombre}. Total: Bs ${total.toLocaleString()}`,
              leida: false,
              fecha: new Date().toISOString(),
            },
          ] as any);

        if (notifError) {
          console.warn('Error creating notification:', notifError);
        }
      }

      clearCart();
      Alert.alert(
        'Venta realizada',
        `Tu venta #${(venta as any).id_venta} ha sido confirmada exitosamente por Bs ${total.toLocaleString()}`,
        [
          {
            text: 'Ver pedidos',
            onPress: () => navigation.navigate('MyOrders'),
          },
          {
            text: 'Continuar comprando',
            onPress: () => navigation.navigate('Home'),
          },
        ]
      );
    } catch (error: any) {
      console.error('Error creating order:', error);
      Alert.alert('Error', error.message || 'No se pudo procesar la venta. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const renderCartItem = ({ item }: { item: any }) => (
    <Card style={styles.cartItem}>
      <View style={styles.itemContent}>
        {item.imagen_url ? (
          <Image source={{ uri: item.imagen_url }} style={styles.itemImage} />
        ) : (
          <View style={[styles.itemImagePlaceholder, { backgroundColor: theme.surface }]}>
            <Ionicons name="image-outline" size={32} color={theme.textSecondary} />
          </View>
        )}

        <View style={styles.itemInfo}>
          <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={2}>
            {item.nombre}
          </Text>
          <Text style={[styles.itemPrice, { color: theme.primary }]}>
            Bs {item.precio.toLocaleString()}
          </Text>

          <View style={styles.quantityContainer}>
            <TouchableOpacity
              style={[styles.quantityButton, { backgroundColor: theme.surface }]}
              onPress={() => updateQuantity(item.id_producto, item.cantidad - 1)}
            >
              <MinusIcon size={20} color={theme.text} />
            </TouchableOpacity>

            <Text style={[styles.quantity, { color: theme.text }]}>{item.cantidad}</Text>

            <TouchableOpacity
              style={[styles.quantityButton, { backgroundColor: theme.surface }]}
              onPress={() => updateQuantity(item.id_producto, item.cantidad + 1)}
              disabled={item.cantidad >= item.stock}
            >
              <PlusIcon size={20} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => removeItem(item.id_producto)}
        >
          <Ionicons name="trash-outline" size={24} color={theme.error} />
        </TouchableOpacity>
      </View>

      <View style={styles.itemFooter}>
        <Text style={[styles.subtotalLabel, { color: theme.textSecondary }]}>Subtotal:</Text>
        <Text style={[styles.subtotalValue, { color: theme.text }]}>
          Bs {(item.precio * item.cantidad).toLocaleString()}
        </Text>
      </View>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Carrito de Compras</Text>
        <View style={{ width: 24 }} />
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={80} color={theme.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Tu carrito está vacío
          </Text>
          <Button
            title="Ir a comprar"
            onPress={() => navigation.navigate('Home')}
            style={styles.shopButton}
          />
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.id_producto.toString()}
            contentContainerStyle={styles.listContent}
          />

          <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
            <View style={styles.deliveryOptions}>
              <Text style={[styles.deliveryTitle, { color: theme.text }]}>Tipo de entrega:</Text>
              <View style={styles.deliveryButtons}>
                <TouchableOpacity
                  style={[
                    styles.deliveryButton,
                    deliveryType === 'Recoger en tienda' && { backgroundColor: theme.primary },
                    { borderColor: theme.border },
                  ]}
                  onPress={() => setDeliveryType('Recoger en tienda')}
                >
                  <Ionicons
                    name="storefront"
                    size={20}
                    color={deliveryType === 'Recoger en tienda' ? '#ffffff' : theme.text}
                  />
                  <Text
                    style={[
                      styles.deliveryButtonText,
                      { color: deliveryType === 'Recoger en tienda' ? '#ffffff' : theme.text },
                    ]}
                  >
                    Recoger
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.deliveryButton,
                    deliveryType === 'Entrega a domicilio' && { backgroundColor: theme.primary },
                    { borderColor: theme.border },
                  ]}
                  onPress={() => setDeliveryType('Entrega a domicilio')}
                >
                  <Ionicons
                    name="bicycle"
                    size={20}
                    color={deliveryType === 'Entrega a domicilio' ? '#ffffff' : theme.text}
                  />
                  <Text
                    style={[
                      styles.deliveryButtonText,
                      { color: deliveryType === 'Entrega a domicilio' ? '#ffffff' : theme.text },
                    ]}
                  >
                    Domicilio
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {deliveryType === 'Entrega a domicilio' && (
              <View style={styles.addressContainer}>
                <Text style={[styles.addressLabel, { color: theme.text }]}>Dirección de envío:</Text>
                <LocationPicker
                  value={deliveryAddress}
                  onLocationSelected={(address, latitude, longitude) => {
                    setDeliveryAddress(address);
                  }}
                  googleMapsApiKey={GOOGLE_MAPS_API_KEY}
                  placeholder="Selecciona tu dirección"
                />
              </View>
            )}

            <View style={styles.totalContainer}>
              <Text style={[styles.totalLabel, { color: theme.text }]}>Total:</Text>
              <Text style={[styles.totalValue, { color: theme.primary }]}>
                Bs {total.toLocaleString()}
              </Text>
            </View>

            <Button
              title="Realizar Pedido"
              onPress={handleCheckout}
              loading={loading}
              style={styles.checkoutButton}
            />
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: fontSize.lg,
    fontWeight: '500',
  },
  listContent: {
    padding: spacing.lg,
  },
  cartItem: {
    marginBottom: spacing.md,
  },
  itemContent: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
  },
  itemImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  itemName: {
    fontSize: fontSize.md,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  itemPrice: {
    fontSize: fontSize.md,
    fontWeight: '500',
    marginBottom: spacing.sm,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: {
    fontSize: fontSize.md,
    fontWeight: '500',
    minWidth: 30,
    textAlign: 'center',
  },
  removeButton: {
    padding: spacing.xs,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  subtotalLabel: {
    fontSize: fontSize.sm,
  },
  subtotalValue: {
    fontSize: fontSize.md,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    fontSize: fontSize.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  shopButton: {
    minWidth: 200,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
  },
  deliveryOptions: {
    marginBottom: spacing.md,
  },
  deliveryTitle: {
    fontSize: fontSize.md,
    fontWeight: '500',
    marginBottom: spacing.sm,
  },
  deliveryButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  deliveryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  deliveryButtonText: {
    fontSize: fontSize.sm,
    fontWeight: '500',
  },
  addressContainer: {
    marginBottom: spacing.md,
  },
  addressLabel: {
    fontSize: fontSize.md,
    fontWeight: '500',
    marginBottom: spacing.sm,
  },
  addressInput: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: fontSize.md,
    minHeight: 80,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  totalLabel: {
    fontSize: fontSize.lg,
    fontWeight: '500',
  },
  totalValue: {
    fontSize: fontSize.xxl,
    fontWeight: '500',
  },
  checkoutButton: {
    width: '100%',
  },
});
