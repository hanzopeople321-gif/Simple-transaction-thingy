cat > screens/SettingsScreen.js << 'EOF'
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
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
      console.log('📤 Export started...');
      
      // Step 1: Get transactions
      const stored = await AsyncStorage.getItem('transactions');
      console.log('📦 Data from storage:', stored ? 'Found' : 'None');
      
      if (!stored) {
        Alert.alert('No Data', 'No transactions to export. Add some first!');
        return;
      }

      const transactions = JSON.parse(stored);
      console.log('📊 Transactions count:', transactions.length);
      
      if (transactions.length === 0) {
        Alert.alert('No Data', 'No transactions to export. Add some first!');
        return;
      }

      // Step 2: Create CSV
      const headers = ['Date', 'Amount', 'Description', 'Reason'];
      const csvRows = [];
      csvRows.push(headers.join(','));

      for (const transaction of transactions) {
        const date = transaction.date || '';
        const amount = (transaction.amount || 0).toFixed(2);
        const description = `"${(transaction.description || '').replace(/"/g, '""')}"`;
        const reason = `"${(transaction.reason || '').replace(/"/g, '""')}"`;
        csvRows.push([date, amount, description, reason].join(','));
      }

      const csvString = csvRows.join('\n');
      console.log('📝 CSV created, length:', csvString.length);

      // Step 3: Save to file
      const fileName = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
      const fileUri = FileSystem.documentDirectory + fileName;
      console.log('💾 Saving to:', fileUri);
      
      await FileSystem.writeAsStringAsync(fileUri, csvString, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      console.log('✅ File saved successfully!');

      // Step 4: Share the file
      console.log('📤 Sharing file...');
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Transactions',
          UTI: 'public.comma-separated-values-text',
        });
        console.log('✅ Share dialog opened!');
      } else {
        Alert.alert('Error', 'Sharing is not available on this device.');
      }

    } catch (error) {
      console.error('❌ Export error:', error);
      Alert.alert('Error', 'Failed to export data: ' + error.message);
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
          <Text style={styles.version}>1.0.0</Text>
        </View>
        <TouchableOpacity style={styles.item}>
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
  version: { fontSize: 16, color: '#999' },
  help: { backgroundColor: '#007AFF', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  helpText: { color: '#fff', fontSize: 16, fontWeight: '500' },
});

export default SettingsScreen;
EOF
