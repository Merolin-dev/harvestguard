import { Alert } from 'react-native';
import { AppStrings } from '../constants/Config';

export const PopupMessage = {
  showSuccess: (message: string, title: string = 'Success') => {
    Alert.alert(title, message, [{ text: 'OK' }]);
  },
  showError: (message: string, title: string = 'Error') => {
    Alert.alert(title, message, [{ text: 'OK' }]);
  },
};
