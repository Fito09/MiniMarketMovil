import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Configuración y utilidades para notificaciones push
 */

// Configurar el comportamiento de las notificaciones
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
} catch (error) {
  console.warn('Notifications handler not available in Expo Go');
}

/**
 * Solicitar permisos para notificaciones
 */
export const requestNotificationPermissions = async (): Promise<boolean> => {
  try {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Permisos de notificación denegados');
        return false;
      }

      // Configurar canal de notificaciones para Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#2563eb',
        });
      }

      return true;
    } catch (innerError) {
      console.warn('Notifications not available in Expo Go - this is expected');
      return false;
    }
  } catch (error) {
    console.error('Error al solicitar permisos de notificación:', error);
    return false;
  }
};

/**
 * Obtener el token de notificaciones push
 */
export const getExpoPushToken = async (): Promise<string | null> => {
  try {
    try {
      const hasPermission = await requestNotificationPermissions();
      if (!hasPermission) {
        return null;
      }

      const token = await Notifications.getExpoPushTokenAsync();
      return token.data;
    } catch (innerError) {
      console.warn('Push tokens not available in Expo Go - this is expected');
      return null;
    }
  } catch (error) {
    console.error('Error al obtener token de notificación:', error);
    return null;
  }
};

/**
 * Enviar notificación local
 */
export const sendLocalNotification = async (
  title: string,
  body: string,
  data?: any
): Promise<void> => {
  try {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
        },
        trigger: null, // Enviar inmediatamente
      });
    } catch (innerError) {
      console.warn('Local notifications not available in Expo Go - this is expected');
    }
  } catch (error) {
    console.error('Error al enviar notificación local:', error);
  }
};

/**
 * Programar notificación para más tarde
 */
export const scheduleNotification = async (
  title: string,
  body: string,
  seconds: number,
  data?: any
): Promise<string | null> => {
  try {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
        },
        trigger: {
          seconds,
        },
      });
      return id;
    } catch (innerError) {
      console.warn('Scheduled notifications not available in Expo Go - this is expected');
      return null;
    }
  } catch (error) {
    console.error('Error al programar notificación:', error);
    return null;
  }
};

/**
 * Cancelar notificación programada
 */
export const cancelNotification = async (notificationId: string): Promise<void> => {
  try {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (innerError) {
      console.warn('Cancel notification not available in Expo Go - this is expected');
    }
  } catch (error) {
    console.error('Error al cancelar notificación:', error);
  }
};

/**
 * Cancelar todas las notificaciones programadas
 */
export const cancelAllNotifications = async (): Promise<void> => {
  try {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (innerError) {
      console.warn('Cancel all notifications not available in Expo Go - this is expected');
    }
  } catch (error) {
    console.error('Error al cancelar todas las notificaciones:', error);
  }
};

/**
 * Obtener el número de notificaciones pendientes
 */
export const getBadgeCount = async (): Promise<number> => {
  try {
    try {
      return await Notifications.getBadgeCountAsync();
    } catch (innerError) {
      console.warn('Badge count not available in Expo Go - this is expected');
      return 0;
    }
  } catch (error) {
    console.error('Error al obtener badge count:', error);
    return 0;
  }
};

/**
 * Establecer el número de badge
 */
export const setBadgeCount = async (count: number): Promise<void> => {
  try {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (innerError) {
      console.warn('Set badge count not available in Expo Go - this is expected');
    }
  } catch (error) {
    console.error('Error al establecer badge count:', error);
  }
};
