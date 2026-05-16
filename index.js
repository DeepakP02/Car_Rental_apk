import 'react-native-gesture-handler';
/**
 * Polyfill TextEncoder/TextDecoder for React Native.
 * Required by react-native-qrcode-svg (bit-buffer / QR libs) which expect Web APIs.
 */
if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = class TextEncoder {
    encode(str) {
      const utf8 = unescape(encodeURIComponent(String(str)));
      const arr = new Uint8Array(utf8.length);
      for (let i = 0; i < utf8.length; i++) {
        arr[i] = utf8.charCodeAt(i);
      }
      return arr;
    }
  };
}
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = class TextDecoder {
    decode(bytes) {
      if (!bytes || typeof bytes.length === 'undefined') return '';
      const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      let str = '';
      for (let i = 0; i < view.length; i++) {
        str += String.fromCharCode(view[i]);
      }
      try {
        return decodeURIComponent(escape(str));
      } catch (e) {
        return str;
      }
    }
  };
}

import { registerRootComponent } from 'expo';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// For Expo
if (process.env.EXPO_PUBLIC_APP_VARIANT === 'expo' || true) {
  registerRootComponent(App);
} else {
  AppRegistry.registerComponent('CarRentalManagement', () => App);
}



