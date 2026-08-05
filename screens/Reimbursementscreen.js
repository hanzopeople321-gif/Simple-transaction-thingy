import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';

const ReimbursementScreen = ({ route }) => {
  const { transactions, updateTransaction } = route.params || {};
  const [filter, setFilter] = useState('pending');

  const getReimbursableTransactions = () => {
    const reimbursable = transactions?.filter(t => t.isReimbursable) || [];
    if (filter === 'pending') {
      return reimbursable.filter(t => !t.reimbursed);
    }
    return reimbursable.filter(t => t.reimbursed);
  };

  const getPendingTotal = () => {
    const pending = transactions?.filter(t => t.isReimbursable && !t.reimbursed) || [];
    return pending.reduce((sum, t) => sum + t.amount, 0);
  };

  const handleMarkReimbursed = (id) => {
    Alert.alert(
      'Mark as Reimbursed',
      'Confirm this transaction has been reimbursed?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => updateTransaction(id, { reimbursed: true }) },
      ]
    );
  };

  const handleUnmarkReimbursed = (id) => {
    Alert.alert(
      'Unmark Reimbursed',
      'Revert reimbursement status?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => updateTransaction(id, { reimbursed: false }) },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.reimbursementCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.description}>{item.description}</Text>
        <Text style={styles.amount}>${item.amount?.toFixed(2)}</Text>
      </View>
      
      <Text style={styles.reason}>{item.reason}</Text>
      <Text style={styles.date}>{moment(item.date).format('MMM DD, YYYY')}</Text>
      
      <View style={styles.actionContainer}>
        <View style={styles.statusContainer}>
          <Icon 
            name={item.reimbursed ? 'check-circle' : 'pending'} 
            size={20} 
            color={item.reimbursed ? '#34C759' : '#FF9500'} 
          />
          <Text style={[
            styles.statusText,
            item.reimbursed ? styles.reimbursedText : styles.pendingText
          ]}>
            {item.reimbursed ? 'Reimbursed' : 'Pending'}
          </Text>
        </View>
        
        {!item.reimbursed ? (
          <TouchableOpacity 
            style={styles.reimburseButton}
            onPress={() => handleMarkReimbursed(item.id)}
          >
            <Text style={styles.buttonText}>Mark Reimbursed</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.reimburseButton, styles.unmarkButton]}
            onPress={() => handleUnmarkReimbursed(item.id)}
          >
            <Text style={[styles.buttonText, styles.unmarkText]}>Unmark</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total Pending Reimbursements</Text>
          <Text style={styles.totalAmount}>${getPendingTotal().toFixed(2)}</Text>
        </View>
        
        <View style={styles.filterContainer}>
          <TouchableOpacity 
            style={[styles.filterButton, filter === 'pending' && styles.activeFilter]}
            onPress={() => setFilter('pending')}
          >
            <Text style={styles.filterText}>Pending</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterButton, filter === 'reimbursed' && styles.activeFilter]}
            onPress={() => setFilter('reimbursed')}
          >
            <Text style={styles.filterText}>Reimbursed</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={getReimbursableTransactions()}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="payments" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No reimbursable transactions</Text>
            <Text style={styles.emptySubText}>Mark expenses as reimbursable when adding them</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  totalContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  totalLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF9500',
  },
  filterContainer: {
    flexDirection: 'row',
    marginTop: 12,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 4,
    backgroundColor: '#f0f0f0',
  },
  activeFilter: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    color: '#333',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  reimbursementCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  amount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF9500',
  },
  reason: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginBottom: 12,
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    marginLeft: 4,
    fontSize: 14,
  },
  pendingText: {
    color: '#FF9500',
  },
  reimbursedText: {
    color: '#34C759',
  },
  reimburseButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  unmarkButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  unmarkText: {
    color: '#fff',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default ReimbursementScreen;