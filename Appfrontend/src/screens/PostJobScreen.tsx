import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII } from '../theme/tokens';
import { JobPost } from '../types/job';

const SUGGESTED_TECHS = [
  'Java',
  'Spring Boot',
  'MongoDB',
  'React Native',
  'TypeScript',
  'Docker',
  'Kubernetes',
  'AWS',
  'Python',
  'PostgreSQL',
];

interface PostJobScreenProps {
  demoMode: boolean;
  isSubmitting: boolean;
  onSubmitPost: (post: JobPost) => Promise<boolean>;
}

export function PostJobScreen({
  demoMode,
  isSubmitting,
  onSubmitPost,
}: PostJobScreenProps) {
  const [profile, setProfile] = useState('');
  const [exp, setExp] = useState('1');
  const [desc, setDesc] = useState('');
  const [techInput, setTechInput] = useState('');
  const [techs, setTechs] = useState<string[]>(['Java', 'Spring Boot']);
  const [error, setError] = useState('');

  const addTechTag = (rawValue: string) => {
    const candidates = rawValue
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (candidates.length === 0) return;

    setTechs((prev) => {
      const seen = new Set(prev.map((t) => t.toLowerCase()));
      const next = [...prev];
      for (const candidate of candidates) {
        if (!seen.has(candidate.toLowerCase())) {
          seen.add(candidate.toLowerCase());
          next.push(candidate);
        }
      }
      return next;
    });
    setTechInput('');
  };

  const removeTechTag = (target: string) => {
    setTechs((prev) => prev.filter((item) => item !== target));
  };

  const adjustExp = (delta: number) => {
    const current = Number(exp);
    const base = Number.isFinite(current) ? Math.trunc(current) : 0;
    const next = Math.max(0, Math.min(50, base + delta));
    setExp(String(next));
  };

  const handlePublish = async () => {
    setError('');
    const trimmedProfile = profile.trim();
    const trimmedDesc = desc.trim();
    const parsedExp = Number(exp);

    if (!trimmedProfile) {
      setError('Please enter a job profile or role title.');
      return;
    }
    if (!Number.isInteger(parsedExp) || parsedExp < 0 || parsedExp > 50) {
      setError('Experience must be a whole number between 0 and 50 years.');
      return;
    }
    if (trimmedDesc.length < 10) {
      setError('Please enter a role description (at least 10 characters).');
      return;
    }

    const pendingTechs = techInput.trim()
      ? [
          ...techs,
          ...techInput
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        ]
      : techs;

    const uniqueTechs = Array.from(new Set(pendingTechs));
    if (uniqueTechs.length === 0) {
      setError('Add at least one technology or skill.');
      return;
    }

    const ok = await onSubmitPost({
      profile: trimmedProfile,
      exp: parsedExp,
      desc: trimmedDesc,
      techs: uniqueTechs,
    });

    if (ok) {
      setProfile('');
      setExp('1');
      setDesc('');
      setTechInput('');
      setTechs(['Java', 'Spring Boot']);
      setError('');
    }
  };

  const quickSuggestions = SUGGESTED_TECHS.filter(
    (s) => !techs.some((t) => t.toLowerCase() === s.toLowerCase())
  ).slice(0, 6);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Post a New Job</Text>
        <Text style={styles.subheading}>
          {demoMode
            ? 'Adds locally in Demo Mode'
            : 'Publishes to POST /addPost in MongoDB'}
        </Text>

        {Boolean(error) && (
          <View style={styles.alertBox}>
            <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
            <Text style={styles.alertText}>{error}</Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.field}>
            <Text style={styles.label}>Job Profile / Title *</Text>
            <TextInput
              value={profile}
              onChangeText={setProfile}
              placeholder="e.g. Senior Java Spring Boot Developer"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Experience Required (Years) *</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                onPress={() => adjustExp(-1)}
                style={styles.stepBtn}
                accessibilityLabel="Decrease years of experience"
              >
                <Ionicons name="remove" size={20} color={COLORS.text} />
              </TouchableOpacity>

              <TextInput
                value={exp}
                onChangeText={setExp}
                keyboardType="number-pad"
                style={[styles.input, styles.expInput]}
                maxLength={2}
              />

              <TouchableOpacity
                onPress={() => adjustExp(1)}
                style={styles.stepBtn}
                accessibilityLabel="Increase years of experience"
              >
                <Ionicons name="add" size={20} color={COLORS.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Role Description *</Text>
            <TextInput
              value={desc}
              onChangeText={setDesc}
              placeholder="Describe responsibilities, architecture focus, and what the engineer will build..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              style={[styles.input, styles.textArea]}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Tech Stack *</Text>
            <View style={styles.tagsWrap}>
              {techs.map((tech) => (
                <View key={tech} style={styles.tagChip}>
                  <Text style={styles.tagChipText}>{tech}</Text>
                  <TouchableOpacity
                    onPress={() => removeTechTag(tech)}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  >
                    <Ionicons name="close" size={14} color={COLORS.primaryDark} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            <View style={styles.addTechRow}>
              <TextInput
                value={techInput}
                onChangeText={setTechInput}
                onSubmitEditing={() => addTechTag(techInput)}
                placeholder="Type a skill (e.g. Kafka)..."
                placeholderTextColor={COLORS.textMuted}
                returnKeyType="done"
                style={[styles.input, styles.flex]}
              />
              <TouchableOpacity
                onPress={() => addTechTag(techInput)}
                style={styles.addTechBtn}
                activeOpacity={0.85}
              >
                <Ionicons name="add" size={18} color={COLORS.white} />
                <Text style={styles.addTechBtnText}>Add</Text>
              </TouchableOpacity>
            </View>

            {quickSuggestions.length > 0 && (
              <View style={styles.suggestionsWrap}>
                {quickSuggestions.map((tech) => (
                  <TouchableOpacity
                    key={tech}
                    onPress={() => addTechTag(tech)}
                    style={styles.suggestPill}
                  >
                    <Text style={styles.suggestText}>+ {tech}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <TouchableOpacity
            onPress={handlePublish}
            disabled={isSubmitting}
            style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Ionicons name="cloud-upload-outline" size={18} color={COLORS.white} />
            )}
            <Text style={styles.submitText}>
              {isSubmitting ? 'Publishing...' : 'Publish Job Post'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: RADII.md,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: 12,
  },
  alertText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.danger,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    fontSize: 15,
    color: COLORS.text,
  },
  textArea: {
    minHeight: 110,
    paddingTop: 12,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    width: 46,
    height: 46,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expInput: {
    width: 80,
    textAlign: 'center',
    fontWeight: '700',
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.primarySoft,
  },
  tagChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  addTechRow: {
    flexDirection: 'row',
    gap: 8,
  },
  addTechBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
  },
  addTechBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  suggestionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  suggestPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surfaceMuted,
  },
  suggestText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 50,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primary,
    marginTop: 4,
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  submitText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
});
