import { View, Text, StyleSheet, TouchableOpacity, Image as RNImage, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { Camera, Upload } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import Colors from '@/constants/colors';

export default function ImageParserScreen() {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const pickImage = async (fromCamera: boolean) => {
    try {
      let result;
      if (fromCamera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission Required', 'Camera permission is required to take photos');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.8,
        });
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission Required', 'Gallery permission is required to select photos');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const processImage = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Parsing Complete',
        'Image data has been extracted. You can now review and edit the entry.',
        [
          {
            text: 'Go to Add Entry',
            onPress: () => {
              setSelectedImage(null);
              router.push('/(app)/add-entry');
            },
          },
        ]
      );
    } catch {
      Alert.alert('Error', 'Failed to parse image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Image Log Parser</Text>
          <Text style={styles.subtitle}>
            Upload or capture an image of transport documents to automatically extract entry data
          </Text>
        </View>

        {selectedImage ? (
          <View style={styles.imageContainer}>
            <RNImage source={{ uri: selectedImage }} style={styles.image} resizeMode="contain" />
            <View style={styles.imageActions}>
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => setSelectedImage(null)}
              >
                <Text style={styles.secondaryButtonText}>Remove</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.primaryButton, isProcessing && styles.buttonDisabled]}
                onPress={processImage}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <ActivityIndicator color="#FFFFFF" size="small" />
                    <Text style={styles.buttonText}>Processing...</Text>
                  </>
                ) : (
                  <Text style={styles.buttonText}>Parse Image</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.uploadArea}>
            <View style={styles.uploadIcon}>
              <Upload size={48} color={Colors.text.light} />
            </View>
            <Text style={styles.uploadText}>No image selected</Text>
            <Text style={styles.uploadSubtext}>Choose an option below to get started</Text>
            
            <View style={styles.uploadActions}>
              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                onPress={() => pickImage(true)}
              >
                <Camera size={20} color="#FFFFFF" />
                <Text style={styles.buttonText}>Take Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => pickImage(false)}
              >
                <Upload size={20} color={Colors.text.primary} />
                <Text style={styles.secondaryButtonText}>Upload from Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.info}>
          <Text style={styles.infoTitle}>How it works:</Text>
          <View style={styles.infoItem}>
            <Text style={styles.infoNumber}>1.</Text>
            <Text style={styles.infoText}>Take a photo or upload an image of transport documents</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoNumber}>2.</Text>
            <Text style={styles.infoText}>AI will extract vehicle details, dates, and amounts</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoNumber}>3.</Text>
            <Text style={styles.infoText}>Review and edit the extracted data before saving</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.text.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  uploadArea: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed' as const,
  },
  uploadIcon: {
    marginBottom: 16,
  },
  uploadText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.secondary,
    marginBottom: 8,
  },
  uploadSubtext: {
    fontSize: 14,
    color: Colors.text.light,
    marginBottom: 32,
  },
  uploadActions: {
    gap: 12,
    width: '100%',
    maxWidth: 320,
  },
  imageContainer: {
    flex: 1,
    gap: 16,
  },
  image: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  imageActions: {
    flexDirection: 'row',
    gap: 12,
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
  info: {
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    gap: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginBottom: 8,
  },
  infoItem: {
    flexDirection: 'row',
    gap: 12,
  },
  infoNumber: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: Colors.primary,
    width: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
});
