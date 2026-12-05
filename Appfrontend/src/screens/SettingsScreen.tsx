import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  getDetectedDevHostUrl,
  normalizeBaseUrl,
  testBackendConnection,
} from '../api/jobsApi';
import { COLORS, RADII } from '../theme/tokens';

interface SettingsScreenProps {
  apiBaseUrl: string;
  demoMode: boolean;
  onSaveApiUrl: (url: string) => void;
  onToggleDemoMode: (enabled: boolean) => void;
}

export function SettingsScreen({
  apiBaseUrl,
  demoMode,
  onSaveApiUrl,
  onToggleDemoMode,
}: SettingsScreenProps) {
  const [urlInput, setUrlInput] = useState(apiBaseUrl);
  const detectedLanUrl = getDetectedDevHostUrl();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    setUrlInput(apiBaseUrl);
  }, [apiBaseUrl]);

  const handleSave = () => {
    const normalized = normalizeBaseUrl(urlInput, apiBaseUrl);
    setUrlInput(normalized);
    onSaveApiUrl(normalized);
    setTestResult(null);
  };

  const handleTest = async () => {
    const normalized = normalizeBaseUrl(urlInput, apiBaseUrl);
    setUrlInput(normalized);
    setTesting(true);
    setTestResult(null);

    const result = await testBackendConnection(normalized);
    setTesting(false);
    if (result.ok) {
      setTestResult({
        ok: true,
        message: `Connected in ${result.latencyMs} ms (${result.count} job posts found).`,
      });
    } else {
      setTestResult({
        ok: false,
        message: result.error || 'Could not reach Spring Boot server.',
      });
    }
  };

  const applyPreset = (presetUrl: string) => {
    setUrlInput(presetUrl);
    onSaveApiUrl(presetUrl);
    setTestResult(null);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>Backend & App Settings</Text>
      <Text style={styles.subheading}>
        Configure your Spring Boot + MongoDB service (port 8013)
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Spring Boot API Base URL</Text>
        <Text style={styles.helperText}>
          Use 10.0.2.2 on Android Emulator, localhost on iOS Simulator, or your computer&apos;s LAN IP on a physical phone.
        </Text>

        <TextInput
          value={urlInput}
          onChangeText={setUrlInput}
          placeholder="http://10.0.2.2:8013"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          style={styles.input}
        />

        <View style={styles.presetsRow}>
          {detectedLanUrl && (
            <TouchableOpacity
              onPress={() => applyPreset(detectedLanUrl)}
              style={styles.presetChip}
            >
              <Text style={styles.presetText}>Detected PC LAN ({detectedLanUrl})</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => applyPreset('http://10.0.2.2:8013')}
            style={styles.presetChip}
          >
            <Text style={styles.presetText}>Android Emulator (10.0.2.2)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => applyPreset('http://localhost:8013')}
            style={styles.presetChip}
          >
            <Text style={styles.presetText}>iOS / Localhost</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={handleTest}
            disabled={testing}
            style={styles.secondaryBtn}
          >
            {testing ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Ionicons name="pulse-outline" size={16} color={COLORS.primary} />
            )}
            <Text style={styles.secondaryBtnText}>
              {testing ? 'Testing...' : 'Test Connection'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleSave} style={styles.primaryBtn}>
            <Ionicons name="checkmark" size={16} color={COLORS.white} />
            <Text style={styles.primaryBtnText}>Save URL</Text>
          </TouchableOpacity>
        </View>

        {testResult && (
          <View
            style={[
              styles.resultBox,
              testResult.ok ? styles.resultOk : styles.resultErr,
            ]}
          >
            <Ionicons
              name={testResult.ok ? 'checkmark-circle' : 'alert-circle'}
              size={16}
              color={testResult.ok ? COLORS.emerald : COLORS.danger}
            />
            <Text
              style={[
                styles.resultText,
                { color: testResult.ok ? COLORS.emerald : COLORS.danger },
              ]}
            >
              {testResult.message}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.switchLabelWrap}>
            <Text style={styles.sectionTitle}>Demo Preview Mode</Text>
            <Text style={styles.helperText}>
              Browse and test posting using in-memory sample jobs when the backend is offline.
            </Text>
          </View>
          <Switch
            value={demoMode}
            onValueChange={onToggleDemoMode}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.white}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Connected Backend Endpoints</Text>
        <View style={styles.endpointItem}>
          <Text style={styles.methodBadge}>GET</Text>
          <Text style={styles.endpointPath}>/allPosts</Text>
          <Text style={styles.endpointDesc}>Fetch all JobPost documents</Text>
        </View>
        <View style={styles.endpointItem}>
          <Text style={styles.methodBadge}>GET</Text>
          <Text style={styles.endpointPath}>/posts/{'{text}'}</Text>
          <Text style={styles.endpointDesc}>Atlas Search (techs, desc, profile)</Text>
        </View>
        <View style={[styles.endpointItem, styles.endpointLast]}>
          <Text style={[styles.methodBadge, styles.postBadge]}>POST</Text>
          <Text style={styles.endpointPath}>/addPost</Text>
          <Text style={styles.endpointDesc}>Create a new JobPost</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },
  subheading: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 14,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  helperText: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
    marginBottom: 10,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 10,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  presetChip: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primary,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
  },
  resultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 10,
    borderRadius: RADII.md,
  },
  resultOk: {
    backgroundColor: COLORS.emeraldSoft,
  },
  resultErr: {
    backgroundColor: COLORS.dangerSoft,
  },
  resultText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  switchLabelWrap: {
    flex: 1,
  },
  endpointItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  endpointLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  methodBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.emerald,
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  postBadge: {
    color: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  endpointPath: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  endpointDesc: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'right',
  },
});
