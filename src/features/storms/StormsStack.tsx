import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { StormsListScreen } from './screens/StormsListScreen';
import { StormDetailScreen } from './screens/StormDetailScreen';

export type StormsStackParamList = {
  Storms: undefined;
  StormDetail: { id: string };
};

const Stack = createNativeStackNavigator<StormsStackParamList>();

export function StormsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Storms" component={StormsListScreen} options={{ title: 'Storm Log' }} />
      <Stack.Screen name="StormDetail" component={StormDetailScreen} options={{ title: 'Report' }} />
    </Stack.Navigator>
  );
}

