import React from 'react';
import {View, StyleSheet} from 'react-native';
import {CommonStyles} from '../constants/styles';

const Card = ({children, style}) => {
  return <View style={[CommonStyles.card, style]}>{children}</View>;
};

export default Card;
