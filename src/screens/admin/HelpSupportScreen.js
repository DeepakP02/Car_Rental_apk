import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Icon from '@expo/vector-icons/MaterialIcons';
import { settingsAPI } from '../../services/api';

const HelpSupportScreen = ({ navigation }) => {
  const [businessInfo, setBusinessInfo] = useState({
    email: 'support@carrental.com',
    phone: '+1 (555) 012-3456',
    website: 'www.carrental.com',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        setLoading(true);
        const biz = await settingsAPI.getBusinessInfo();
        if (biz) {
          setBusinessInfo({
            email: biz.email || 'support@carrental.com',
            phone: biz.phone || '+1 (555) 012-3456',
            website: biz.website || 'www.carrental.com',
          });
        }
      } catch (e) {
        console.log('Error loading help info', e);
      } finally {
        setLoading(false);
      }
    };
    fetchInfo();
  }, []);

  const handleContact = (type, value) => {
    if (type === 'email') {
      Linking.openURL(`mailto:${value}`);
    } else if (type === 'phone') {
      Linking.openURL(`tel:${value}`);
    } else if (type === 'url') {
      Linking.openURL(value.startsWith('http') ? value : `https://${value}`);
    }
  };

  const HelpItem = ({ icon, title, description, onPress, iconColor }) => (
    <TouchableOpacity style={styles.helpItem} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.helpIconContainer, { backgroundColor: iconColor + '15' }]}>
        <Icon name={icon} size={24} color={iconColor} />
      </View>
      <View style={styles.helpContent}>
        <Text style={styles.helpTitle}>{title}</Text>
        {description && <Text style={styles.helpDescription}>{description}</Text>}
      </View>
      <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.secondary + '15' }]}>
            <Icon name="help-outline" size={24} color={Colors.secondary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Help & Support</Text>
            <Text style={styles.cardSubtitle}>Get help and contact support</Text>
          </View>
        </View>

        <View style={styles.helpSection}>
          <HelpItem
            icon="book"
            title="User Guide"
            description="Learn how to use the app"
            onPress={() => { }}
            iconColor={Colors.primary}
          />
          <View style={styles.divider} />
          <HelpItem
            icon="video-library"
            title="Video Tutorials"
            description="Watch step-by-step tutorials"
            onPress={() => { }}
            iconColor={Colors.primary}
          />
          <View style={styles.divider} />
          <HelpItem
            icon="question-answer"
            title="FAQ"
            description="Frequently asked questions"
            onPress={() => { }}
            iconColor={Colors.secondary}
          />
          <View style={styles.divider} />
          <HelpItem
            icon="bug-report"
            title="Report a Bug"
            description="Found an issue? Let us know"
            onPress={() => { }}
            iconColor={Colors.warning}
          />
        </View>
      </DarkCard>

      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.primary + '15' }]}>
            <Icon name="contact-support" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Contact Support</Text>
            <Text style={styles.cardSubtitle}>Get in touch with our team</Text>
          </View>
        </View>

        <View style={styles.contactSection}>
          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => handleContact('email', businessInfo.email)}
            activeOpacity={0.7}>
            <View style={[styles.contactIconContainer, { backgroundColor: Colors.primary + '15' }]}>
              <Icon name="email" size={20} color={Colors.primary} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Email Support</Text>
              <Text style={styles.contactValue}>{businessInfo.email}</Text>
            </View>
            <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => handleContact('phone', businessInfo.phone)}
            activeOpacity={0.7}>
            <View style={[styles.contactIconContainer, { backgroundColor: Colors.success + '15' }]}>
              <Icon name="phone" size={20} color={Colors.success} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Phone Support</Text>
              <Text style={styles.contactValue}>{businessInfo.phone}</Text>
            </View>
            <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => handleContact('url', businessInfo.website)}
            activeOpacity={0.7}>
            <View style={[styles.contactIconContainer, { backgroundColor: Colors.secondary + '15' }]}>
              <Icon name="language" size={20} color={Colors.secondary} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Website</Text>
              <Text style={styles.contactValue}>{businessInfo.website}</Text>
            </View>
            <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </DarkCard>

      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.warning + '15' }]}>
            <Icon name="info" size={24} color={Colors.warning} />
          </View>
          <View>
            <Text style={styles.cardTitle}>About</Text>
            <Text style={styles.cardSubtitle}>App information and version</Text>
          </View>
        </View>

        <View style={styles.aboutSection}>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>App Version</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Build Number</Text>
            <Text style={styles.aboutValue}>2024.02.20</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Last Updated</Text>
            <Text style={styles.aboutValue}>January 23, 2026</Text>
          </View>
        </View>
      </DarkCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  cardSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  helpSection: {
    marginBottom: 8,
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  helpIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  helpContent: {
    flex: 1,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  helpDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  contactSection: {
    marginBottom: 8,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  contactIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  aboutSection: {
    marginBottom: 8,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  aboutLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  aboutValue: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
});

export default HelpSupportScreen;
