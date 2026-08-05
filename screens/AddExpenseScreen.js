import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';

const AddExpenseScreen = ({ route, navigation }) => {
  const { addTransaction } = route.params || {};
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [reason, setReason] = useState('');
  const [isReimbursable, setIsReimbursable] = useState(false);
  const [image, setImage] = useState(null);
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant permission to access photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      // Try to parse transaction from image (simplified)
      parseTransactionFromImage(result.assets[0].uri);
    }
  };

  const parseTransactionFromImage = (imageUri) => {
    // In a real app, you would use OCR or image recognition here
    // For demo, we'll show a manual entry suggestion
    Alert.alert(
      'Image Captured',
      'Would you like to manually enter the transaction details from this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Use Manual Entry', onPress: () => {} },
      ]
    );
  };

  const handleSubmit = () => {
    if (!amount || !description) {
      Alert.alert('Missing Information', 'Please enter amount and description');
      return;
    }

    const transaction = {
      amount: parseFloat(amount),
      description,
      reason: reason || 'No reason provided',
      isReimbursable,
      reimbursed: false,
      date: date,
      imageUri: image,
      createdAt: new Date().toISOString(),
    };

    addTransaction(transaction);
    Alert.alert('Success', 'Transaction added!', [
      { text: 'OK', onPress: () => {
        // Reset form
        setAmount('');
        setDescription('');
        setReason('');
        setIsReimbursable(false);
        setImage(null);
        navigation.navigate('Home');
      }},
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Amount (SGD)</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.input}
          placeholder="What was this for?"
          value={description}
          onChangeText={setDescription}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Reason for Transaction</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Why did you make this transaction?"
          value={reason}
          onChangeText={setReason}
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Date</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
        />
      </View>

      <View style={styles.formGroup}>
        <View style={styles.switchContainer}>
          <Text style={styles.label}>This is a reimbursable expense</Text>
          <Switch
            value={isReimbursable}
            onValueChange={setIsReimbursable}
            trackColor={{ false: '#767577', true: '#007AFF' }}
          />
        </View>
        {isReimbursable && (
          <Text style={styles.hint}>
            This transaction will appear in your reimbursements list
          </Text>
        )}
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Attach Image</Text>
        <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
          <Icon name="photo-camera" size={24} color="#007AFF" />
          <Text style={styles.imageButtonText}>Add Receipt/Transaction Image</Text>
        </TouchableOpacity>
        {image && (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: image }} style={styles.imagePreview} />
            <TouchableOpacity 
              style={styles.removeImage}
              onPress={() => setImage(null)}
            >
              <Icon name="close" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>Add Transaction</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fafafa',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 16,
  },
  imageButtonText: {
    marginLeft: 8,
    color: '#007AFF',
    fontSize: 16,
  },
  imagePreviewContainer: {
    marginTop: 12,
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  removeImage: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 4,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 40,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default AddExpenseScreen;