import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';

const HomeScreen = ({ route }) => {
  const { transactions, updateTransaction } = route.params || {};
  const [filter, setFilter] = useState('all');

  const getPendingReimbursements = () => {
    return transactions?.filter(t => 
      t.isReimbursable && !t.reimbursed
    ) || [];
  };

  const getTotalSpent = () => {
    return transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;
  };

  const getTotalReimbursable = () => {
    return getPendingReimbursements().reduce((sum, t) => sum + t.amount, 0);
  };

  const getFilteredTransactions = () => {
    if (!transactions) return [];
    if (filter === 'reimbursable') {
      return transactions.filter(t => t.isReimbursable && !t.reimbursed);
    }
    if (filter === 'reimbursed') {
      return transactions.filter(t => t.reimbursed);
    }
    return transactions;
  };

  const renderTransaction = ({ item }) => (
    <TouchableOpacity
      style={styles.transactionCard}
      onPress={() => {
        Alert.alert(
          'Update Transaction',
          'Mark as reimbursed?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Mark Reimbursed',
              onPress: () => updateTransaction(item.id, { reimbursed: true }),
            },
          ]
        );
      }}
    >
      <View style={styles.transactionHeader}>
        <View style={styles.transactionType}>
          <Icon 
            name={item.isReimbursable ? 'people' : 'person'} 
            size={20} 
            color={item.isReimbursable ? '#FF9500' : '#007AFF'} 
          />
          <Text style={styles.transactionDescription}>
            {item.description || 'No description'}
          </Text>
        </View>
        <Text style={[
          styles.transactionAmount,
          item.isReimbursable && styles.reimbursableAmount
        ]}>
          ${item.amount?.toFixed(2)}
        </Text>
      </View>
      
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionDate}>
          {moment(item.date).format('MMM DD, YYYY')}
        </Text>
        {item.reason && (
          <Text style={styles.transactionReason}>Reason: {item.reason}</Text>
        )}
        {item.isReimbursable && (
          <View style={styles.reimbursementStatus}>
            <Icon 
              name={item.reimbursed ? 'check-circle' : 'hourglass-empty'} 
              size={16} 
              color={item.reimbursed ? '#34C759' : '#FF9500'} 
            />
            <Text style={[
              styles.reimbursementText,
              item.reimbursed ? styles.reimbursedText : styles.pendingText
            ]}>
              {item.reimbursed ? 'Reimbursed' : 'Pending'}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Spent</Text>
            <Text style={styles.statValue}>${getTotalSpent().toFixed(2)}</Text>
          </View>
          <View style={[styles.statCard, styles.reimbursableStat]}>
            <Text style={styles.statLabel}>Pending Reimbursements</Text>
            <Text style={[styles.statValue, styles.reimbursableValue]}>
              ${getTotalReimbursable().toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={styles.filterContainer}>
          <TouchableOpacity 
            style={[styles.filterButton, filter === 'all' && styles.activeFilter]}
            onPress={() => setFilter('all')}
          >
            <Text style={styles.filterText}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterButton, filter === 'reimbursable' && styles.activeFilter]}
            onPress={() => setFilter('reimbursable')}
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
      </ScrollView>

      <FlatList
        data={getFilteredTransactions()}
        renderItem={renderTransaction}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="receipt-long" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubText}>Add your first expense!</Text>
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
  statsContainer: {
    backgroundColor: '#fff',
    paddingBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    padding: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  reimbursableStat: {
    backgroundColor: '#FFF8E1',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  reimbursableValue: {
    color: '#FF9500',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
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
  transactionCard: {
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
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionType: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  reimbursableAmount: {
    color: '#FF9500',
  },
  transactionDetails: {
    marginLeft: 28,
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
  },
  transactionReason: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  reimbursementStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  reimbursementText: {
    fontSize: 12,
    marginLeft: 4,
  },
  pendingText: {
    color: '#FF9500',
  },
  reimbursedText: {
    color: '#34C759',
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
  },
});

export default HomeScreen;