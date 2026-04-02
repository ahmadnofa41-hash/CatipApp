import { EventEmitter } from 'events';

interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface AlertOptions {
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  buttons?: AlertButton[];
}

class AlertManager extends EventEmitter {
  show(options: AlertOptions) {
    this.emit('show', options);
  }

  hide() {
    this.emit('hide');
  }
}

export const alertManager = new AlertManager();

export const showAlert = (
  title: string,
  message: string,
  buttons?: AlertButton[],
  type?: 'success' | 'error' | 'warning' | 'info'
) => {
  alertManager.show({
    title,
    message,
    buttons: buttons || [{ text: 'OK' }],
    type: type || (title.toLowerCase().includes('error') || title.toLowerCase().includes('gagal') ? 'error' : 
          title.toLowerCase().includes('berhasil') || title.toLowerCase().includes('sukses') ? 'success' : 'info'),
  });
};
