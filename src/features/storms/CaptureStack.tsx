import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { CaptureCameraScreen } from './screens/CaptureCameraScreen';
import { CaptureMetadataScreen } from './screens/CaptureMetadataScreen';

export type CaptureStackParamList = {
  Camera: undefined;
  Metadata: { tempPhotoUri: string; lat: number; lon: number; occurredAt: string };
};

const Stack = createNativeStackNavigator<CaptureStackParamList>();

export function CaptureStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Camera" component={CaptureCameraScreen} options={{ title: 'Capture' }} />
      <Stack.Screen name="Metadata" component={CaptureMetadataScreen} options={{ title: 'Details' }} />
    </Stack.Navigator>
  );
}

