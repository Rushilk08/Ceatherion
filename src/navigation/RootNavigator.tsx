import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { WelcomeScreen } from '../app/welcome/WelcomeScreen';
import { LoginScreen } from '../app/login/LoginScreen';
import { OtpLoginScreen } from '../app/login/OtpLoginScreen';
import { RegisterScreen } from '../app/login/RegisterScreen';
import { HomeScreen } from '../app/home/HomeScreen';
import { MyComplaintsScreen } from '../app/complaints/MyComplaintsScreen';
import { SubmitGrievanceScreen } from '../app/grievance/SubmitGrievanceScreen';
import { AIAnalysisScreen } from '../app/ai-analysis/AIAnalysisScreen';
import { NotificationsScreen } from '../app/notifications/NotificationsScreen';
import { ProfileScreen } from '../app/profile/ProfileScreen';
import { BottomNavBar, MainTabKey } from '../components/navigation/BottomNavBar';
import { COLORS } from '../constants/theme';
import { useCivicStore } from '../hooks/useCivicStore';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  OtpLogin: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Complaints: undefined;
  Submit: undefined;
  Notifications: undefined;
  Profile: undefined;
};

export type AppStackParamList = {
  MainTabs:
    | {
        screen?: MainTabKey;
        params?: MainTabParamList[MainTabKey];
      }
    | undefined;
  AIAnalysis: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabsNavigator() {
  const { setComplaintsFilter, setFocusedComplaintId } = useCivicStore();

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigation }) => {
        const currentRoute = state.routes[state.index]?.name as MainTabKey;
        return (
          <BottomNavBar
            activeTab={currentRoute}
            onNavigate={(tab) => navigation.navigate(tab)}
          />
        );
      }}
    >
      <Tab.Screen name="Home">
        {({ navigation }) => (
          <HomeScreen
            onNavigateTab={(tab, filterStatus) => {
              if (tab === 'Complaints') {
                setComplaintsFilter(filterStatus ?? 'All');
                setFocusedComplaintId(null);
                navigation.navigate('Complaints');
              } else {
                navigation.navigate(tab);
              }
            }}
          />
        )}
      </Tab.Screen>

      <Tab.Screen name="Complaints" component={MyComplaintsScreen} />

      <Tab.Screen name="Submit">
        {({ navigation }) => (
          <SubmitGrievanceScreen
            onBack={() => navigation.navigate('Home')}
            onRunAnalysis={() => {
              const parent = navigation.getParent();
              parent?.navigate('AIAnalysis');
            }}
          />
        )}
      </Tab.Screen>

      <Tab.Screen name="Notifications">
        {({ navigation }) => (
          <NotificationsScreen
            onOpenComplaint={(complaintId) => {
              setComplaintsFilter('All');
              setFocusedComplaintId(complaintId);
              navigation.navigate('Complaints');
            }}
          />
        )}
      </Tab.Screen>

      <Tab.Screen name="Profile">
        {() => <ProfileScreen onSignedOut={() => {}} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const {
    isHydrated,
    isAuthenticated,
    setComplaintsFilter,
    setFocusedComplaintId,
  } = useCivicStore();

  if (!isHydrated) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.inkBlack} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthStack.Navigator
          initialRouteName="Welcome"
          screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
        >
          <AuthStack.Screen name="Welcome">
            {({ navigation }) => (
              <WelcomeScreen
                onNavigateLogin={() => navigation.navigate('Login')}
              />
            )}
          </AuthStack.Screen>

          <AuthStack.Screen name="Login">
            {({ navigation }) => (
              <LoginScreen
                onBack={() => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation.navigate('Welcome');
                  }
                }}
                onSuccess={() => {}}
                onNavigateOtp={() => navigation.navigate('OtpLogin')}
                onNavigateRegister={() => navigation.navigate('Register')}
              />
            )}
          </AuthStack.Screen>

          <AuthStack.Screen name="OtpLogin">
            {({ navigation }) => (
              <OtpLoginScreen
                onBack={() => navigation.goBack()}
                onSuccess={() => {}}
              />
            )}
          </AuthStack.Screen>

          <AuthStack.Screen name="Register">
            {({ navigation }) => (
              <RegisterScreen
                onBack={() => navigation.goBack()}
                onSuccess={() => {}}
              />
            )}
          </AuthStack.Screen>
        </AuthStack.Navigator>
      ) : (
        <AppStack.Navigator screenOptions={{ headerShown: false }}>
          <AppStack.Screen name="MainTabs" component={MainTabsNavigator} />
          <AppStack.Screen name="AIAnalysis">
            {({ navigation }) => (
              <AIAnalysisScreen
                onBack={() => navigation.goBack()}
                onSubmitComplete={(complaint) => {
                  setComplaintsFilter('All');
                  setFocusedComplaintId(complaint.id);
                  navigation.navigate('MainTabs', {
                    screen: 'Complaints',
                  });
                }}
              />
            )}
          </AppStack.Screen>
        </AppStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
