import React, { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/theme';

/** Shows a problem and has screen readers say it. The role does that on the web, the live region on Android. */
export function ProblemMessage({ message }: { message: string }) {
  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
  }, [message]);

  return (
    <Text role="alert" accessibilityLiveRegion="assertive" style={styles.message}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  message: { fontSize: 16, lineHeight: 24, color: Colors.light.error },
});
