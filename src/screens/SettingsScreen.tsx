/**
 * SettingsScreen - App settings
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { useSessionStore } from '../stores';

export function SettingsScreen() {
  const settings = useSessionStore((state) => state.settings);
  const updateSettings = useSessionStore((state) => state.updateSettings);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      {/* Audio Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Audio</Text>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Piano Volume</Text>
            <Text style={styles.settingValue}>{settings.pianoVolume}%</Text>
          </View>
        </View>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Voice Coach</Text>
            <Text style={styles.settingDescription}>
              Enable voice instructions
            </Text>
          </View>
          <Switch
            value={settings.voiceCoachEnabled}
            onValueChange={(value) =>
              updateSettings({ voiceCoachEnabled: value })
            }
            trackColor={{ false: '#374151', true: '#10B981' }}
            thumbColor="#F9FAFB"
          />
        </View>
      </View>

      {/* Display Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Display</Text>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Show Note Labels</Text>
            <Text style={styles.settingDescription}>
              Display note names during practice
            </Text>
          </View>
          <Switch
            value={settings.showNoteLabels}
            onValueChange={(value) => updateSettings({ showNoteLabels: value })}
            trackColor={{ false: '#374151', true: '#10B981' }}
            thumbColor="#F9FAFB"
          />
        </View>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Show Cents</Text>
            <Text style={styles.settingDescription}>
              Display pitch deviation in cents
            </Text>
          </View>
          <Switch
            value={settings.showCents}
            onValueChange={(value) => updateSettings({ showCents: value })}
            trackColor={{ false: '#374151', true: '#10B981' }}
            thumbColor="#F9FAFB"
          />
        </View>
      </View>

      {/* Theme */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Theme</Text>

        <View style={styles.themeRow}>
          <TouchableOpacity
            style={[
              styles.themeOption,
              settings.theme === 'dark' && styles.themeOptionActive,
            ]}
            onPress={() => updateSettings({ theme: 'dark' })}
          >
            <Text
              style={[
                styles.themeText,
                settings.theme === 'dark' && styles.themeTextActive,
              ]}
            >
              Dark
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.themeOption,
              settings.theme === 'light' && styles.themeOptionActive,
            ]}
            onPress={() => updateSettings({ theme: 'light' })}
          >
            <Text
              style={[
                styles.themeText,
                settings.theme === 'light' && styles.themeTextActive,
              ]}
            >
              Light
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>

        <View style={styles.aboutCard}>
          <Text style={styles.appName}>PitchPerfect v2</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appDescription}>
            A complete rebuild with reliable audio playback, accurate pitch
            evaluation, and clean architecture.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F9FAFB',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F9FAFB',
    marginBottom: 12,
  },
  settingRow: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    color: '#F9FAFB',
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 2,
  },
  settingValue: {
    fontSize: 14,
    color: '#10B981',
    marginTop: 2,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  themeOption: {
    flex: 1,
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  themeOptionActive: {
    borderColor: '#10B981',
  },
  themeText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  themeTextActive: {
    color: '#10B981',
    fontWeight: '600',
  },
  aboutCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F9FAFB',
  },
  appVersion: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  appDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 20,
  },
});
