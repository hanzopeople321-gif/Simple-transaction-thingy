import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Switch, Alert, ScrollView } from 'react-native';
import moment from 'moment';

const AddExpenseScreen = ({ addTransaction }) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [reason, setReason] = useState('');
  const [isReimbursable, setIsReimbursable] = useState(false);
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));

  const handleSubmit = () => {
    if (!amount || !description) {
      Alert.alert('Missing Information', 'Please enter amount and description');
      return;
    }
    addTransaction({
      amount: parseFloat(amount),
      description,
      reason: reason || 'No reason provided',
      isReimbursable,
      reimbursed: false,
      date,
      createdAt: new Date().toISOString(),
    });
    Alert.alert('Success', 'Transaction added!', [{ text: 'OK', onPress: () => { setAmount(''); setDescription(''); setReason(''); setIsReimbursable(false); } }]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.group}><Text style={styles.label}>Amount (SGD)</Text><TextInput style={styles.input} placeholder="0.00" value={amount} onChangeText={setAmount} keyboardType="numeric" /></View>
      <View style={styles.group}><Text style={styles.label}>Description</Text><TextInput style={styles.input} placeholder="What was this for?" value={description} onChangeText={setDescription} /></View>
      <View style={styles.group}><Text style={styles.label}>Reason</Text><TextInput style={[styles.input, styles.textArea]} placeholder="Why did you make this?" value={reason} onChangeText={setReason} multiline numberOfLines={3} /></View>
      <View style={styles.group}><Text style={styles.label}>Date</Text><TextInput style={styles.input} placeholder="YYYY-MM-DD" value={date} onChangeText={setDate} /></View>
      <View style={styles.group}>
        <View style={styles.switchRow}><Text style={styles.label}>This is a reimbursable expense</Text><Switch value={isReimbursable} onValueChange={setIsReimbursable} trackColor={{ false: '#767577', true: '#007AFF' }} /></View>
        {isReimbursable && <Text style={styles.hint}>This will appear in your reimbursements list</Text>}
      </View>
      <TouchableOpacity style={styles.submit} onPress={handleSubmit}><Text style={styles.submitText}>Add Transaction</Text></TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  group: { marginBottom: 20, backgroundColor: '#fff', padding: 16, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  label: { fontSize: 16, fontWeight: '500', color: '#333', marginBottom: 8 },
  input: { fontSize: 16, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, backgroundColor: '#fafafa' },
  textArea: { height: 80, textAlignVertical: 'top' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hint: { fontSize: 12, color: '#666', marginTop: 8 },
  submit: { backgroundColor: '#007AFF', padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 40 },
  submitText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});

export default AddExpenseScreen;
