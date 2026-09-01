import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text } from 'react-native';

import HomeScreen from './screens/HomeScreen';
import AddExpenseScreen from './screens/AddExpenseScreen';
import ReimbursementScreen from './screens/ReimbursementScreen';
import SettingsScreen from './screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadTransactions(); }, []);

  const loadTransactions = async () => {
    try {
      const stored = await AsyncStorage.getItem('transactions');
      if (stored) setTransactions(JSON.parse(stored));
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  const saveTransactions = async (newTransactions) => {
    try {
      await AsyncStorage.setItem('transactions', JSON.stringify(newTransactions));
      setTransactions(newTransactions);
    } catch (error) { console.error(error); }
  };

  const addTransaction = (transaction) => {
    const newTransactions = [...transactions, { ...transaction, id: Date.now().toString() }];
    saveTransactions(newTransactions);
  };

  const updateTransaction = (id, updates) => {
    const newTransactions = transactions.map(t => t.id === id ? { ...t, ...updates } : t);
    saveTransactions(newTransactions);
  };

  if (loading) return null;

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, size }) => {
              const emojis = {
                Home: '🏠',
                Add: '➕',
                Reimbursements: '💰',
                Settings: '⚙️'
              };
              return <Text style={{ fontSize: size + 4, opacity: focused ? 1 : 0.6 }}>{emojis[route.name]}</Text>;
            },
            tabBarActiveTintColor: '#007AFF',
            tabBarInactiveTintColor: 'gray',
            tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
          })}
        >
          <Tab.Screen name="Home">
            {() => <HomeScreen transactions={transactions} updateTransaction={updateTransaction} />}
          </Tab.Screen>
          <Tab.Screen name="Add">
            {() => <AddExpenseScreen addTransaction={addTransaction} />}
          </Tab.Screen>
          <Tab.Screen name="Reimbursements">
            {() => <ReimbursementScreen transactions={transactions} updateTransaction={updateTransaction} />}
          </Tab.Screen>
          <Tab.Screen name="Settings">
            {() => <SettingsScreen />}
          </Tab.Screen>
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
