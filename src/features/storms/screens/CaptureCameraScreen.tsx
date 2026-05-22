import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../core/ThemeProvider';
import type { CaptureStackParamList } from '../CaptureStack';
import { InlineNotice } from '../../../components/InlineNotice';

type Nav = NativeStackNavigationProp<CaptureStackParamList, 'Camera'>;

export function CaptureCameraScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Nav>();
  const cameraRef = useRef<CameraView | null>(null);
  const [cameraPerm, requestCameraPerm] = useCameraPermissions();
  const [locPerm, setLocPerm] = useState<Location.PermissionStatus | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await Location.requestForegroundPermissionsAsync();
      setLocPerm(p.status);
    })();
  }, []);

  const canUseCamera = cameraPerm?.granted === true;
  const canUseLocation = locPerm === 'granted';

  async function capture() {
    if (!cameraRef.current) return;
    try {
      setBusy(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.85 });
      if (!photo?.uri) throw new Error('No photo uri');

      let coords = { latitude: 0, longitude: 0 };
      if (canUseLocation) {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        coords = pos.coords;
      }

      navigation.navigate('Metadata', {
        tempPhotoUri: photo.uri,
        lat: coords.latitude,
        lon: coords.longitude,
        occurredAt: new Date().toISOString(),
      });
    } catch (e: any) {
      Alert.alert('Capture failed', e?.message ?? 'Could not take photo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      {!cameraPerm ? null : !canUseCamera ? (
        <View style={{ padding: theme.spacing.l, gap: theme.spacing.m }}>
          <InlineNotice
            tone="warning"
            title="Camera permission is required"
            detail="Enable camera access to capture storm photos."
          />
          <Pressable
            onPress={requestCameraPerm}
            style={{
              backgroundColor: theme.colors.primary,
              paddingVertical: 12,
              borderRadius: theme.radius.s,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.isDark ? '#081028' : '#FFFFFF', fontWeight: '700' }}>
              Grant Camera Permission
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={{ flex: 1 }}>
            <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back" />
          </View>
          <View
            style={{
              padding: theme.spacing.l,
              backgroundColor: theme.colors.surface,
              borderTopWidth: 1,
              borderTopColor: theme.colors.border,
              gap: 8,
            }}
          >
            {!canUseLocation ? (
              <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
                Location permission not granted. Photo will be saved with 0,0 coordinates.
              </Text>
            ) : null}
            <Pressable
              onPress={capture}
              disabled={busy}
              style={({ pressed }) => ({
                opacity: pressed ? 0.9 : 1,
                backgroundColor: busy ? theme.colors.border : theme.colors.primary,
                paddingVertical: 14,
                borderRadius: theme.radius.s,
                alignItems: 'center',
              })}
            >
              <Text style={{ color: theme.isDark ? '#081028' : '#FFFFFF', fontWeight: '800' }}>
                {busy ? 'Capturing...' : 'Capture Photo'}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}
