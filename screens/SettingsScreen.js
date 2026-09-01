import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
  Share,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import Icon from 'react-native-vector-icons/MaterialIcons';

const SettingsScreen = () => {
  const [notifications, setNotifications] = useState(false);
  const [autoDetect, setAutoDetect] = useState(true);

  const exportToCSV = async () => {
    try {
      const stored = await AsyncStorage.getItem('transactions');
      if (!stored) {
        Alert.alert('No Data', 'No transactions to export.');
        return;
      }

      const transactions = JSON.parse(stored);
      if (transactions.length === 0) {
        Alert.alert('No Data', 'No transactions to export.');
        return;
      }

      // Build CSV string
      let csv = 'Date,Amount,Description,Reason\n';
      for (const t of transactions) {
        const date = t.date || '';
        const amount = (t.amount || 0).toFixed(2);
        const description = `"${(t.description || '').replace(/"/g, '""')}"`;
        const reason = `"${(t.reason || '').replace(/"/g, '""')}"`;
        csv += `${date},${amount},${description},${reason}\n`;
      }

      // For Web: Download directly
      if (Platform.OS === 'web') {
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        Alert.alert('Success', 'CSV downloaded!');
        return;
      }

      // For Mobile: Save and share
      try {
        const fileName = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
        const fileUri = FileSystem.documentDirectory + fileName;
        
        // Add BOM for UTF-8
        const csvWithBOM = '\uFEFF' + csv;
        
        await FileSystem.writeAsStringAsync(fileUri, csvWithBOM, {
          encoding: 'utf8',
        });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'text/csv',
            dialogTitle: 'Export Transactions',
          });
        } else {
          await Share.share({
            message: csv,
            title: 'Export Transactions',
          });
        }
      } catch (fileError) {
        // Fallback: Share as text
        await Share.share({
          message: csv,
          title: 'Export Transactions',
        });
      }

    } catch (error) {
      Alert.alert('Error', 'Failed to export: ' + error.message);
    }
  };

  const clearAllData = () => {
    Alert.alert('Clear All Data', 'Delete all transactions? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear All', style: 'destructive', onPress: async () => {
          try { 
            await AsyncStorage.clear(); 
            Alert.alert('Success', 'All data cleared'); 
          } catch (error) { 
            Alert.alert('Error', 'Failed to clear data'); 
          }
        }
      }
    ]);
  };

  const showPrivacyPolicy = () => {
    Alert.alert(
      'Privacy Policy',
      'We have no guarantee of any privacy once you have downloaded our app :)',
      [{ text: 'OK', style: 'default' }]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.item}>
          <Text style={styles.label}>Enable Notifications</Text>
          <Switch value={notifications} onValueChange={setNotifications} trackColor={{ false: '#767577', true: '#007AFF' }} />
        </View>
        <View style={styles.item}>
          <Text style={styles.label}>Auto-detect from DBS App</Text>
          <Switch value={autoDetect} onValueChange={setAutoDetect} trackColor={{ false: '#767577', true: '#007AFF' }} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Management</Text>
        <TouchableOpacity style={styles.item} onPress={exportToCSV}>
          <Text style={styles.label}>Export Data (CSV)</Text>
          <Icon name="file-download" size={24} color="#007AFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.item} onPress={clearAllData}>
          <Text style={[styles.label, styles.danger]}>Clear All Data</Text>
          <Icon name="delete" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.item}>
          <Text style={styles.label}>Version</Text>
          <Text style={styles.version}>1.1.1</Text>
        </View>
        <TouchableOpacity style={styles.item} onPress={showPrivacyPolicy}>
          <Text style={styles.label}>Privacy Policy</Text>
          <Icon name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.help}>
        <Text style={styles.helpText}>Need Help? Contact Support</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  section: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  label: { fontSize: 16, color: '#333' },
  danger: { color: '#FF3B30' },
  version: { fontSize: 16, fontWeight: 'bold', color: '#007AFF' },
  help: { backgroundColor: '#007AFF', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  helpText: { color: '#fff', fontSize: 16, fontWeight: '500' },
});

export default SettingsScreen;
