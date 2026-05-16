import React, {useState} from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import {CommonStyles} from '../../constants/styles';
import {Colors} from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import {getCustomerById} from '../../data/dummyData';

const SendMessageScreen = ({route, navigation}) => {
  const {customerId} = route.params || {};
  const customer = customerId ? getCustomerById(customerId) : null;

  const [formData, setFormData] = useState({
    subject: '',
    message: '',
  });

  const handleSend = () => {
    // Send message logic here
    navigation.goBack();
  };

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, {backgroundColor: Colors.primary + '15'}]}>
            <Icon name="message" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Send Message</Text>
            <Text style={styles.cardSubtitle}>
              {customer ? `To ${customer.name}` : 'Compose your message'}
            </Text>
          </View>
        </View>

        <View style={styles.formSection}>
          <Input
            label="Subject"
            value={formData.subject}
            onChangeText={text => setFormData({...formData, subject: text})}
            placeholder="Message subject"
          />
          <Input
            label="Message"
            value={formData.message}
            onChangeText={text => setFormData({...formData, message: text})}
            placeholder="Enter your message"
            multiline
            numberOfLines={6}
          />
        </View>

        <Button title="Send Message" onPress={handleSend} />
      </DarkCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  formSection: {
    gap: 16,
    marginBottom: 24,
  },
});

export default SendMessageScreen;
