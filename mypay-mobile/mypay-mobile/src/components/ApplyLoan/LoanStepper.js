import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const LoanStepper = ({ currentStep }) => {
  return (
    <View style={styles.stepperContainer}>
      <View style={styles.stepperRow}>
        {/* Node 1 */}
        <View style={[styles.stepCircle, styles.stepCircleActive]}>
          {currentStep > 1 ? (
            <Ionicons name="checkmark" size={16} color={theme.colors.surface} />
          ) : (
            <Text style={styles.stepTextActive}>1</Text>
          )}
        </View>

        {/* Line nối 1 -> 2 */}
        <View style={[styles.stepLine, currentStep === 2 && styles.stepLineActive]} />

        {/* Node 2 */}
        <View style={[styles.stepCircle, currentStep === 2 ? styles.stepCircleActive : styles.stepCircleInactive]}>
          <Text style={currentStep === 2 ? styles.stepTextActive : styles.stepTextInactive}>2</Text>
        </View>
      </View>

      {/* Nhãn của các bước */}
      <View style={styles.stepperLabels}>
        <Text style={[styles.stepLabel, styles.stepLabelActive]}>Nhu cầu vay</Text>
        <Text style={[styles.stepLabel, currentStep === 2 ? styles.stepLabelActive : styles.stepLabelInactive]}>Thẩm định</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  stepperContainer: {
    marginBottom: 32,
    paddingHorizontal: 10,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  stepCircleActive: {
    backgroundColor: theme.colors.primary, 
  },
  stepCircleInactive: {
    backgroundColor: theme.colors.background, 
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  stepTextActive: {
    color: theme.colors.primaryText,
    fontSize: 14,
    fontWeight: '700',
  },
  stepTextInactive: {
    color: theme.colors.placeholder,
    fontSize: 14,
    fontWeight: '700',
  },
  stepLine: {
    flex: 1,
    height: 3,
    backgroundColor: theme.colors.background, 
    marginHorizontal: -2, 
    zIndex: 1,
  },
  stepLineActive: {
    backgroundColor: theme.colors.primary,
  },
  stepperLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    width: 80,
  },
  stepLabelActive: {
    color: theme.colors.textPrimary,
  },
  stepLabelInactive: {
    color: theme.colors.placeholder,
  },
});

export default LoanStepper;
