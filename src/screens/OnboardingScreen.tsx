/**
 * OnboardingScreen - New user introduction and setup
 *
 * A 3-slide onboarding flow:
 * 1. Welcome slide - App introduction and benefits
 * 2. Features slide - What the app does
 * 3. Get Started slide - Name input and goal selection
 *
 * On completion, triggers the initial vocal range check.
 */

import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';
import { useSessionStore } from '../stores';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Theme colors (consistent with other screens)
const COLORS = {
  background: '#111827',
  card: '#1F2937',
  primary: '#10B981',
  textPrimary: '#F9FAFB',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  border: '#374151',
};

interface OnboardingSlide {
  id: string;
  type: 'info' | 'form';
  title: string;
  subtitle: string;
  icon: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    type: 'info',
    title: 'Welcome to PitchPerfect',
    subtitle: 'Your personal vocal training companion. Improve your pitch accuracy, expand your range, and build a consistent practice habit.',
    icon: '🎵',
  },
  {
    id: '2',
    type: 'info',
    title: 'How It Works',
    subtitle: 'Sing along with guided exercises. Real-time feedback shows how close you are to the target pitch. Track your progress over time.',
    icon: '🎯',
  },
  {
    id: '3',
    type: 'form',
    title: 'Get Started',
    subtitle: "Let's personalize your experience. What should we call you, and what's your main goal?",
    icon: '✨',
  },
];

type UserGoal = 'accuracy' | 'range' | 'daily_practice';

interface GoalOption {
  value: UserGoal;
  label: string;
  description: string;
}

const GOAL_OPTIONS: GoalOption[] = [
  {
    value: 'accuracy',
    label: 'Improve Pitch Accuracy',
    description: 'Hit notes more precisely',
  },
  {
    value: 'range',
    label: 'Expand Vocal Range',
    description: 'Sing higher and lower',
  },
  {
    value: 'daily_practice',
    label: 'Build Practice Habit',
    description: 'Stay consistent daily',
  },
];

export function OnboardingScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userName, setUserName] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<UserGoal>('accuracy');
  const flatListRef = useRef<FlatList>(null);

  const setUserProfile = useSessionStore(
    (state: { setUserProfile: (name: string, goal: UserGoal) => void }) => state.setUserProfile
  );
  const completeOnboarding = useSessionStore(
    (state: { completeOnboarding: () => void }) => state.completeOnboarding
  );

  const handleNext = useCallback(() => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    }
  }, [currentIndex]);

  const handleComplete = useCallback(() => {
    // Save user profile
    setUserProfile(userName.trim() || 'Singer', selectedGoal);
    // Mark onboarding as complete
    completeOnboarding();
    // Navigate to range check
    navigation.reset({
      index: 0,
      routes: [
        { name: 'MainTabs' },
        { name: 'RangeCheck', params: { isInitial: true } },
      ],
    });
  }, [userName, selectedGoal, setUserProfile, completeOnboarding, navigation]);

  const handleSkip = useCallback(() => {
    // Complete with defaults
    setUserProfile('Singer', 'accuracy');
    completeOnboarding();
    navigation.reset({
      index: 0,
      routes: [{ name: 'MainTabs' }],
    });
  }, [setUserProfile, completeOnboarding, navigation]);

  const isLastSlide = currentIndex === SLIDES.length - 1;
  const canProceed = !isLastSlide || userName.trim().length > 0;

  const renderInfoSlide = (item: OnboardingSlide) => (
    <View style={styles.slideContent}>
      <View style={styles.iconContainer}>
        <Text style={styles.iconText}>{item.icon}</Text>
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>
    </View>
  );

  const renderFormSlide = (item: OnboardingSlide) => (
    <KeyboardAvoidingView
      style={styles.slideContent}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.iconText}>{item.icon}</Text>
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>

      {/* Name Input */}
      <View style={styles.formSection}>
        <Text style={styles.label}>Your Name</Text>
        <TextInput
          style={styles.textInput}
          value={userName}
          onChangeText={setUserName}
          placeholder="Enter your name"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          maxLength={30}
        />
      </View>

      {/* Goal Selection */}
      <View style={styles.formSection}>
        <Text style={styles.label}>Your Goal</Text>
        {GOAL_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.goalOption,
              selectedGoal === option.value && styles.goalOptionSelected,
            ]}
            onPress={() => setSelectedGoal(option.value)}
            activeOpacity={0.7}
          >
            <View style={styles.goalOptionContent}>
              <Text
                style={[
                  styles.goalLabel,
                  selectedGoal === option.value && styles.goalLabelSelected,
                ]}
              >
                {option.label}
              </Text>
              <Text style={styles.goalDescription}>{option.description}</Text>
            </View>
            <View
              style={[
                styles.radioOuter,
                selectedGoal === option.value && styles.radioOuterSelected,
              ]}
            >
              {selectedGoal === option.value && (
                <View style={styles.radioInner} />
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </KeyboardAvoidingView>
  );

  const renderSlide = ({ item }: { item: OnboardingSlide }) => (
    <View style={styles.slide}>
      {item.type === 'info' ? renderInfoSlide(item) : renderFormSlide(item)}
    </View>
  );

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ index: number | null }> }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  return (
    <SafeAreaView style={styles.container}>
      {/* Skip button */}
      {!isLastSlide && (
        <TouchableOpacity
          style={styles.skipButton}
          onPress={handleSkip}
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
        >
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={true}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />

      {/* Bottom section */}
      <View style={styles.bottomSection}>
        {/* Dots */}
        <View style={styles.dotsContainer}>
          {SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>

        {/* Button */}
        <TouchableOpacity
          style={[styles.button, !canProceed && styles.buttonDisabled]}
          onPress={isLastSlide ? handleComplete : handleNext}
          disabled={!canProceed}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={isLastSlide ? 'Get Started' : 'Next'}
        >
          <Text style={styles.buttonText}>
            {isLastSlide ? 'Get Started' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  skipButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  skipText: {
    color: COLORS.textMuted,
    fontSize: 16,
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
  },
  slideContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  iconText: {
    fontSize: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 16,
  },
  formSection: {
    width: '100%',
    marginTop: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  goalOption: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  goalOptionSelected: {
    borderColor: COLORS.primary,
  },
  goalOptionContent: {
    flex: 1,
  },
  goalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  goalLabelSelected: {
    color: COLORS.primary,
  },
  goalDescription: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  bottomSection: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    backgroundColor: COLORS.primary,
    width: 24,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
});
