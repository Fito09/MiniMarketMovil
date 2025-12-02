import { create } from 'zustand';
import * as Notifications from 'expo-notifications';

export interface DeliveryOrder {
  id_venta: number;
  id_cliente: number;
  cliente_nombre: string;
  direccion_envio: string;
  total: number;
  estado: 'pendiente' | 'recogido' | 'en_ruta' | 'entregado';
  fecha: string;
  telefono_cliente?: string;
}

interface DeliveryState {
  orders: DeliveryOrder[];
  currentOrder: DeliveryOrder | null;
  notifications: any[];
  
  // Actions
  setOrders: (orders: DeliveryOrder[]) => void;
  addOrder: (order: DeliveryOrder) => void;
  setCurrentOrder: (order: DeliveryOrder | null) => void;
  updateOrderStatus: (id_venta: number, status: DeliveryOrder['estado']) => void;
  addNotification: (notification: any) => void;
  clearNotifications: () => void;
}

// Configurar el manejador de notificaciones
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  } as any),
});

export const useDeliveryStore = create<DeliveryState>((set, get) => ({
  orders: [],
  currentOrder: null,
  notifications: [],

  setOrders: (orders) => {
    set({ orders });
  },

  addOrder: (order) => {
    const orders = get().orders;
    const exists = orders.find(o => o.id_venta === order.id_venta);
    if (!exists) {
      set({ orders: [...orders, order] });
      
      // Enviar notificación
      Notifications.scheduleNotificationAsync({
        content: {
          title: '🚚 Nuevo Pedido',
          body: `Tienes un nuevo pedido para ${order.cliente_nombre}`,
          data: { orderId: order.id_venta },
          sound: 'default',
        },
        trigger: null,
      });
    }
  },

  setCurrentOrder: (order) => {
    set({ currentOrder: order });
  },

  updateOrderStatus: (id_venta, status) => {
    const orders = get().orders.map(order =>
      order.id_venta === id_venta ? { ...order, estado: status } : order
    );
    set({ orders });
  },

  addNotification: (notification) => {
    set({ notifications: [notification, ...get().notifications] });
  },

  clearNotifications: () => {
    set({ notifications: [] });
  },
}));
