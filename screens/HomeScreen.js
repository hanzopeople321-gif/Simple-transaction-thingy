import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';

const HomeScreen = ({ transactions = [], updateTransaction }) => {
  const [filter, setFilter] = useState('all');
  const getPending = () => transactions.filter(t => t.isReimbursable && !t.reimbursed) || [];
  const getTotal = () => transactions.reduce((s, t) => s + (t.amount || 0), 0) || 0;
  const getPendingTotal = () => getPending().reduce((s, t) => s + (t.amount || 0), 0);
  const getFiltered = () => {
    if (!transactions) return [];
    if (filter === 'reimbursable') return transactions.filter(t => t.isReimbursable && !t.reimbursed);
    if (filter === 'reimbursed') return transactions.filter(t => t.reimbursed);
    return transactions;
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => {
      if (item.isReimbursable && !item.reimbursed && updateTransaction) {
        Alert.alert('Update', 'Mark as reimbursed?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Yes', onPress: () => updateTransaction(item.id, { reimbursed: true }) }
        ]);
      }
    }}>
      <View style={styles.row}>
        <View style={styles.left}>
          <Icon name={item.isReimbursable ? 'people' : 'person'} size={20} color={item.isReimbursable ? '#FF9500' : '#007AFF'} />
          <Text style={styles.desc}>{item.description || 'No description'}</Text>
        </View>
        <Text style={[styles.amount, item.isReimbursable && styles.reimbAmount]}>${(item.amount || 0).toFixed(2)}</Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.date}>{moment(item.date).format('MMM DD, YYYY')}</Text>
        {item.reason && <Text style={styles.reason}>Reason: {item.reason}</Text>}
        {item.isReimbursable && (
          <View style={styles.status}>
            <Icon name={item.reimbursed ? 'check-circle' : 'hourglass-empty'} size={16} color={item.reimbursed ? '#34C759' : '#FF9500'} />
            <Text style={[styles.statusText, item.reimbursed ? styles.reimbText : styles.pendingText]}>{item.reimbursed ? 'Reimbursed' : 'Pending'}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.stats}>
        <View style={styles.statRow}>
          <View style={styles.statCard}><Text style={styles.statLabel}>Total Spent</Text><Text style={styles.statValue}>${getTotal().toFixed(2)}</Text></View>
          <View style={[styles.statCard, styles.reimbStat]}><Text style={styles.statLabel}>Pending Reimbursements</Text><Text style={[styles.statValue, styles.reimbValue]}>${getPendingTotal().toFixed(2)}</Text></View>
        </View>
        <View style={styles.filterRow}>
          {['all','reimbursable','reimbursed'].map(f => (
            <TouchableOpacity key={f} style={[styles.filterBtn, filter === f && styles.activeFilter]} onPress={() => setFilter(f)}>
              <Text style={styles.filterText}>{f === 'all' ? 'All' : f === 'reimbursable' ? 'Pending' : 'Reimbursed'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <FlatList data={getFiltered()} renderItem={renderItem} keyExtractor={item => item.id || Math.random().toString()} contentContainerStyle={styles.list} ListEmptyComponent={
        <View style={styles.empty}><Icon name="receipt-long" size={64} color="#ccc" /><Text style={styles.emptyText}>No transactions yet</Text><Text style={styles.emptySub}>Add your first expense!</Text></View>
      } />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  stats: { backgroundColor: '#fff', paddingBottom: 12 },
  statRow: { flexDirection: 'row', padding: 16 },
  statCard: { flex: 1, backgroundColor: '#f8f8f8', padding: 16, borderRadius: 12, marginHorizontal: 4 },
  reimbStat: { backgroundColor: '#FFF8E1' },
  statLabel: { fontSize: 12, color: '#666', marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  reimbValue: { color: '#FF9500' },
  filterRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, marginRight: 8, backgroundColor: '#f0f0f0' },
  activeFilter: { backgroundColor: '#007AFF' },
  filterText: { fontSize: 14, color: '#333' },
  list: { padding: 16, paddingBottom: 80 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  left: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  desc: { fontSize: 16, fontWeight: '500', marginLeft: 8, flex: 1 },
  amount: { fontSize: 18, fontWeight: '600', color: '#333' },
  reimbAmount: { color: '#FF9500' },
  details: { marginLeft: 28 },
  date: { fontSize: 12, color: '#999' },
  reason: { fontSize: 14, color: '#666', marginTop: 2 },
  status: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  statusText: { fontSize: 12, marginLeft: 4 },
  pendingText: { color: '#FF9500' },
  reimbText: { color: '#34C759' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 18, color: '#666', marginTop: 16 },
  emptySub: { fontSize: 14, color: '#999', marginTop: 8 },
});

export default HomeScreen;
