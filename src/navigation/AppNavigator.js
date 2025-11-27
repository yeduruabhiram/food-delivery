import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';

import SplashScreen from '../screens/SplashScreen';
import DeliveryAgentLogin from '../screens/DeliveryAgentLogin';
import DeliveryAgentSignup from '../screens/DeliveryAgentSignup';
import DeliveryActiveOrders from '../screens/DeliveryActiveOrders';
import DeliveryHistory from '../screens/DeliveryHistory';
import DeliveryEarnings from '../screens/DeliveryEarnings';
import DeliverySupport from '../screens/DeliverySupport';

import { COLORS } from '../constants/theme';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="DeliveryAgentLogin" component={DeliveryAgentLogin} />
        <Stack.Screen name="DeliveryAgentSignup" component={DeliveryAgentSignup} />
        <Stack.Screen name="DeliveryActiveOrders" component={DeliveryActiveOrders} />
        <Stack.Screen name="DeliveryHistory" component={DeliveryHistory} />
        <Stack.Screen name="DeliveryEarnings" component={DeliveryEarnings} />
        <Stack.Screen name="DeliverySupport" component={DeliverySupport} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
