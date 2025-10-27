import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Platform, Alert } from 'react-native';
import { useState } from 'react';
import { Save, X } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useData } from '@/contexts/DataContext';
import { VehicleType } from '@/types';
import { validateVehicleNumber, validateLRNo, validateNumeric } from '@/utils/validation';
import Colors from '@/constants/colors';

export default function AddEntryScreen() {
  const router = useRouter();
  const { addEntry } = useData();

  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [lrNo, setLrNo] = useState<string>('');
  const [vehicleNumber, setVehicleNumber] = useState<string>('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('LPT');
  const [fromPlace, setFromPlace] = useState<string>('');
  const [toPlace, setToPlace] = useState<string>('');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');
  const [goodsWeight, setGoodsWeight] = useState<string>('');
  const [rent, setRent] = useState<string>('');
  const [holting, setHolting] = useState<string>('0');
  const [collectionPoint, setCollectionPoint] = useState<string>('');
  const [collectionPointAmount, setCollectionPointAmount] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'unpaid'>('unpaid');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const calculateTotalRent = (): number => {
    const rentValue = parseFloat(rent) || 0;
    const holtingValue = parseFloat(holting) || 0;
    const cpaValue = parseFloat(collectionPointAmount) || 0;
    return rentValue + holtingValue + cpaValue;
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!lrNo || !validateLRNo(lrNo)) {
      newErrors.lrNo = 'LR No. is required (max 4 characters)';
    }

    if (!vehicleNumber || !validateVehicleNumber(vehicleNumber)) {
      newErrors.vehicleNumber = 'Invalid vehicle number format';
    }

    if (!fromPlace.trim()) {
      newErrors.fromPlace = 'From Place is required';
    }

    if (!toPlace.trim()) {
      newErrors.toPlace = 'To Place is required';
    }

    if (!invoiceNumber.trim()) {
      newErrors.invoiceNumber = 'Invoice Number is required';
    }

    if (!goodsWeight || !validateNumeric(goodsWeight) || parseFloat(goodsWeight) <= 0) {
      newErrors.goodsWeight = 'Valid goods weight is required';
    }

    if (!rent || !validateNumeric(rent) || parseFloat(rent) <= 0) {
      newErrors.rent = 'Valid rent amount is required';
    }

    if (holting && (!validateNumeric(holting) || parseFloat(holting) < 0)) {
      newErrors.holting = 'Invalid holting amount';
    }

    if (!collectionPoint.trim()) {
      newErrors.collectionPoint = 'Collection Point is required';
    }

    if (!collectionPointAmount || !validateNumeric(collectionPointAmount) || parseFloat(collectionPointAmount) < 0) {
      newErrors.collectionPointAmount = 'Valid collection point amount is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      Alert.alert('Validation Error', 'Please fix the errors in the form');
      return;
    }

    setIsSubmitting(true);
    try {
      await addEntry({
        date: date.toISOString(),
        lrNo,
        vehicleNumber: vehicleNumber.toUpperCase(),
        vehicleType,
        fromPlace,
        toPlace,
        invoiceNumber,
        goodsWeight: parseFloat(goodsWeight),
        rent: parseFloat(rent),
        holting: parseFloat(holting),
        collectionPoint,
        collectionPointAmount: parseFloat(collectionPointAmount),
        totalRent: calculateTotalRent(),
        paymentStatus,
      });

      Alert.alert('Success', 'Transport entry added successfully', [
        {
          text: 'OK',
          onPress: () => {
            handleClear();
            router.replace('/(app)/all-entries');
          },
        },
      ]);
    } catch {
      Alert.alert('Error', 'Failed to add entry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    setDate(new Date());
    setLrNo('');
    setVehicleNumber('');
    setVehicleType('LPT');
    setFromPlace('');
    setToPlace('');
    setInvoiceNumber('');
    setGoodsWeight('');
    setRent('');
    setHolting('0');
    setCollectionPoint('');
    setCollectionPointAmount('');
    setPaymentStatus('unpaid');
    setErrors({});
  };

  const handleLRNoChange = (text: string) => {
    if (text.length <= 4) {
      setLrNo(text);
      if (errors.lrNo) {
        setErrors({ ...errors, lrNo: '' });
      }
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Transport Details</Text>
        <Text style={styles.sectionSubtitle}>Fill in all the required information for the transport entry</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date *</Text>
          <TouchableOpacity style={styles.dateInput} onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateText}>{date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(_, selectedDate) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (selectedDate) {
                  setDate(selectedDate);
                }
              }}
            />
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>LR No.</Text>
          <TextInput
            style={[styles.input, errors.lrNo && styles.inputError]}
            placeholder="e.g., 1234"
            value={lrNo}
            onChangeText={handleLRNoChange}
            maxLength={4}
          />
          <Text style={styles.helperText}>Max 4 characters</Text>
          {errors.lrNo && <Text style={styles.errorText}>{errors.lrNo}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Vehicle Number *</Text>
          <TextInput
            style={[styles.input, errors.vehicleNumber && styles.inputError]}
            placeholder="e.g., TN-01-AB-1234"
            value={vehicleNumber}
            onChangeText={(text) => {
              setVehicleNumber(text);
              if (errors.vehicleNumber) setErrors({ ...errors, vehicleNumber: '' });
            }}
            autoCapitalize="characters"
          />
          {errors.vehicleNumber && <Text style={styles.errorText}>{errors.vehicleNumber}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Vehicle Type *</Text>
          <View style={styles.radioGroup}>
            {(['LPT', 'Pickup'] as VehicleType[]).map((type) => (
              <TouchableOpacity
                key={type}
                style={styles.radioOption}
                onPress={() => setVehicleType(type)}
              >
                <View style={[styles.radio, vehicleType === type && styles.radioSelected]}>
                  {vehicleType === type && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.radioLabel}>{type}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>From Place *</Text>
          <TextInput
            style={[styles.input, errors.fromPlace && styles.inputError]}
            placeholder="e.g., Chennai"
            value={fromPlace}
            onChangeText={(text) => {
              setFromPlace(text);
              if (errors.fromPlace) setErrors({ ...errors, fromPlace: '' });
            }}
          />
          {errors.fromPlace && <Text style={styles.errorText}>{errors.fromPlace}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>To Place *</Text>
          <TextInput
            style={[styles.input, errors.toPlace && styles.inputError]}
            placeholder="e.g., Bangalore"
            value={toPlace}
            onChangeText={(text) => {
              setToPlace(text);
              if (errors.toPlace) setErrors({ ...errors, toPlace: '' });
            }}
          />
          {errors.toPlace && <Text style={styles.errorText}>{errors.toPlace}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Invoice Number *</Text>
          <TextInput
            style={[styles.input, errors.invoiceNumber && styles.inputError]}
            placeholder="e.g., INV-001"
            value={invoiceNumber}
            onChangeText={(text) => {
              setInvoiceNumber(text);
              if (errors.invoiceNumber) setErrors({ ...errors, invoiceNumber: '' });
            }}
          />
          {errors.invoiceNumber && <Text style={styles.errorText}>{errors.invoiceNumber}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Goods Weight (kg) *</Text>
          <TextInput
            style={[styles.input, errors.goodsWeight && styles.inputError]}
            placeholder="0"
            value={goodsWeight}
            onChangeText={(text) => {
              setGoodsWeight(text);
              if (errors.goodsWeight) setErrors({ ...errors, goodsWeight: '' });
            }}
            keyboardType="numeric"
          />
          {errors.goodsWeight && <Text style={styles.errorText}>{errors.goodsWeight}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Rent (₹) *</Text>
          <TextInput
            style={[styles.input, errors.rent && styles.inputError]}
            placeholder="0"
            value={rent}
            onChangeText={(text) => {
              setRent(text);
              if (errors.rent) setErrors({ ...errors, rent: '' });
            }}
            keyboardType="numeric"
          />
          {errors.rent && <Text style={styles.errorText}>{errors.rent}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Holting (₹)</Text>
          <TextInput
            style={[styles.input, errors.holting && styles.inputError]}
            placeholder="0"
            value={holting}
            onChangeText={(text) => {
              setHolting(text);
              if (errors.holting) setErrors({ ...errors, holting: '' });
            }}
            keyboardType="numeric"
          />
          <Text style={styles.helperText}>Optional field</Text>
          {errors.holting && <Text style={styles.errorText}>{errors.holting}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Collection Point *</Text>
          <TextInput
            style={[styles.input, errors.collectionPoint && styles.inputError]}
            placeholder="0"
            value={collectionPoint}
            onChangeText={(text) => {
              setCollectionPoint(text);
              if (errors.collectionPoint) setErrors({ ...errors, collectionPoint: '' });
            }}
          />
          {errors.collectionPoint && <Text style={styles.errorText}>{errors.collectionPoint}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Collection Point Amount (₹) *</Text>
          <TextInput
            style={[styles.input, errors.collectionPointAmount && styles.inputError]}
            placeholder="0"
            value={collectionPointAmount}
            onChangeText={(text) => {
              setCollectionPointAmount(text);
              if (errors.collectionPointAmount) setErrors({ ...errors, collectionPointAmount: '' });
            }}
            keyboardType="numeric"
          />
          {errors.collectionPointAmount && <Text style={styles.errorText}>{errors.collectionPointAmount}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Total Rent (₹) *</Text>
          <View style={styles.calculatedInput}>
            <Text style={styles.calculatedValue}>₹{calculateTotalRent().toFixed(2)}</Text>
          </View>
          <Text style={styles.helperText}>Automatically calculated: Rent + Holting + Collection Point Amount</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Payment Status *</Text>
          <View style={styles.radioGroup}>
            {(['paid', 'unpaid'] as const).map((status) => (
              <TouchableOpacity
                key={status}
                style={styles.radioOption}
                onPress={() => setPaymentStatus(status)}
              >
                <View style={[styles.radio, paymentStatus === status && styles.radioSelected]}>
                  {paymentStatus === status && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.radioLabel}>{status.charAt(0).toUpperCase() + status.slice(1)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton, isSubmitting && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Save size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Save Entry</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleClear}
            disabled={isSubmitting}
          >
            <X size={20} color={Colors.text.primary} />
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: Colors.surface,
    color: Colors.text.primary,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  dateInput: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  dateText: {
    fontSize: 16,
    color: Colors.text.primary,
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 24,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: Colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  radioLabel: {
    fontSize: 16,
    color: Colors.text.primary,
  },
  calculatedInput: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: '#F0F9FF',
  },
  calculatedValue: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  helperText: {
    fontSize: 12,
    color: Colors.text.light,
  },
  errorText: {
    fontSize: 12,
    color: Colors.danger,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
  },
  secondaryButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
});
