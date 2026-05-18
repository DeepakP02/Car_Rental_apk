import React from 'react';
import {TouchableOpacity, Text, StyleSheet, ActivityIndicator, View} from 'react-native';
import {CommonStyles} from '../constants/styles';
import {Colors} from '../constants/colors';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
  iconPosition = 'left',
}) => {
  const getButtonStyle = () => {
    if (variant === 'secondary') {
      return [CommonStyles.button, styles.secondaryButton, style];
    }
    if (variant === 'outline') {
      return [CommonStyles.button, styles.outlineButton, style];
    }
    return [CommonStyles.button, style];
  };

  const getTextStyle = () => {
    if (variant === 'outline') {
      return [CommonStyles.buttonText, styles.outlineText, textStyle];
    }
    return [CommonStyles.buttonText, textStyle];
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}>
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? Colors.primary : Colors.textInverse} />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <View style={{marginRight: title ? 6 : 0}}>{icon}</View>
          )}
          {title && <Text style={getTextStyle()}>{title}</Text>}
          {icon && iconPosition === 'right' && (
            <View style={{marginLeft: title ? 6 : 0}}>{icon}</View>
          )}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  secondaryButton: {
    backgroundColor: Colors.secondary,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  outlineText: {
    color: Colors.primary,
  },
  disabled: {
    opacity: 0.5,
  },
});

export default Button;
// ccvbnkdfnbjsfb