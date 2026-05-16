import React from 'react';
import {TouchableOpacity, StyleSheet} from 'react-native';
import Icon from '@expo/vector-icons/MaterialIcons';
import {Colors} from '../constants/colors';

const IconButton = ({
  icon,
  onPress,
  size = 24,
  color = Colors.primary,
  backgroundColor,
  style,
  variant = 'default', // default, filled, outlined
}) => {
  const getBackgroundColor = () => {
    if (variant === 'filled') {
      return backgroundColor || color;
    }
    if (variant === 'outlined') {
      return 'transparent';
    }
    return backgroundColor || color + '15';
  };

  const getIconColor = () => {
    if (variant === 'filled') {
      return Colors.textInverse;
    }
    return color;
  };

  const getBorderWidth = () => {
    return variant === 'outlined' ? 1 : 0;
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: color,
          borderWidth: getBorderWidth(),
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.7}>
      <Icon name={icon} size={size} color={getIconColor()} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default IconButton;
