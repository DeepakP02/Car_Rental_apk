import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {CommonStyles} from '../constants/styles';
import {Colors} from '../constants/colors';

const StatCard = ({title, value, subtitle, icon, color = Colors.primary}) => {
  return (
    <View style={[CommonStyles.card, styles.container]}>
      <View style={styles.header}>
        {icon && <View style={[styles.iconContainer, {backgroundColor: color + '15'}]}>{icon}</View>}
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={[styles.value, {color}]}>{value}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  title: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
    flex: 1,
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
});

export default StatCard;
