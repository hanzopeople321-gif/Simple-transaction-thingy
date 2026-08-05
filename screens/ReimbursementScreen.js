import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';

const ReimbursementScreen = ({ transactions = [], updateTransaction }) => {
  const [filter, setFilter] = useState('pending');
  const getData = () => {
    const reimb = transactions.filter(t => t.isReimbursable) || [];
    return filter === 'pending' ? reimb.filter(t => !t.reimbursed) : reimb.filter(t => t.reimbursed);
  };
  const getTotal = () => transactions.filter(t => t.isReimbursable && !t.reimbursed).reduce((s, t) => s + (t.amount || 0), 0);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.header}><Text style={styles.desc}>{item.description || 'No description'}</Text><Text style={styles.amount}>${(item.amount || 0).toFixed(2)}</Text></View>
      <Text style={styles.reason}>{item.reason || 'No reason'}</Text>
      <Text style={styles.date}>{moment(item.date).format('MMM DD, YYYY')}</Text>
      <View style={styles.actions}>
        <View style={styles.status}><Icon name={item.reimbursed ? 'check-circle' : 'pending'} size={20} color={item.reimbursed ? '#34C759' : '#FF9500'} /><Text style={[styles.statusText, item.reimbursed ? styles.reimbText : styles.pendingText]}>{item.reimbursed ? 'Reimbursed' : 'Pending'}</Text></View>
        {!item.reimbursed ? (
          <TouchableOpacity style={styles.btn} onPress={() => Alert.alert('Confirm', 'Mark as reimbursed?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Confirm', onPress: () => updateTransaction(item.id, { reimbursed: true }) }])}><Text style={styles.btnText}>Mark Reimbursed</Text></TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.btn, styles.unmark]} onPress={() => Alert.alert('Confirm', 'Unmark reimbursed?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Confirm', onPress: () => updateTransaction(item.id, { reimbursed: false }) }])}><Text style={[styles.btnText, styles.unmarkText]}>Unmark</Text></TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <View style={styles.total}><Text style={styles.totalLabel}>Total Pending</Text><Text style={styles.totalAmount}>${getTotal().toFixed(2)}</Text></View>
        <View style={styles.filterRow}>
          {['pending','reimbursed'].map(f => (
            <TouchableOpacity key={f} style={[styles.filterBtn, filter === f && styles.activeFilter]} onPress={() => setFilter(f)}>
              <Text style={styles.filterText}>{f === 'pending' ? 'Pending' : 'Reimbursed'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <FlatList data={getData()} renderItem={renderItem} keyExtractor={item => item.id || Math.random().toString()} contentContainerStyle={styles.list} ListEmptyComponent={
        <View style={styles.empty}><Icon name="payments" size={64} color="#ccc" /><Text style={styles.emptyText}>No reimbursable transactions</Text><Text style={styles.emptySub}>Mark expenses as reimbursable when adding them</Text></View>
      } />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  headerBar: { backgroundColor: '#fff', padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
  total: { alignItems: 'center', paddingVertical: 12 },
  totalLabel: { fontSize: 14, color: '#666', marginBottom: 4 },
  totalAmount: { fontSize: 32, fontWeight: 'bold', color: '#FF9500' },
  filterRow: { flexDirection: 'row', marginTop: 12 },
  filterBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8, marginHorizontal: 4, backgroundColor: '#f0f0f0' },
  activeFilter: { backgroundColor: '#007AFF' },
  filterText: { fontSize: 14, color: '#333' },
  list: { padding: 16, paddingBottom: 80 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  desc: { fontSize: 16, fontWeight: '500', flex: 1 },
  amount: { fontSize: 18, fontWeight: '600', color: '#FF9500' },
  reason: { fontSize: 14, color: '#666', marginBottom: 4 },
  date: { fontSize: 12, color: '#999', marginBottom: 12 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  status: { flexDirection: 'row', alignItems: 'center' },
  statusText: { marginLeft: 4, fontSize: 14 },
  pendingText: { color: '#FF9500' },
  reimbText: { color: '#34C759' },
  btn: { backgroundColor: '#007AFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  unmark: { backgroundColor: '#FF3B30' },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  unmarkText: { color: '#fff' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 18, color: '#666', marginTop: 16 },
  emptySub: { fontSize: 14, color: '#999', marginTop: 8, textAlign: 'center' },
});

export default ReimbursementScreen;
