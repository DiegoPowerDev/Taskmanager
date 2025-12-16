import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  Pressable,
  TextInput,
  Image,
  Alert,
  Platform,
} from 'react-native';
import { getAuth } from 'firebase/auth';
import { useFireStore } from '../src/store/fireStore';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { X } from 'lucide-react-native';

export default function CreateTask({ open, setOpen }) {
  const [descrition, setDescrition] = useState('');
  const [name, setName] = useState('');
  const [endDate, setEndDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [newImageUri, setNewImageUri] = useState(null);
  const [every, setEvery] = useState('0');
  const { newTask, lastTaskId, theme, textTheme, period } = useFireStore();
  const auth = getAuth();
  const uid = auth.currentUser?.uid;

  // Función para subir imagen (necesitarás adaptarla a tu backend)
  async function uploadTaskImage(taskId, uri) {
    const formData = new FormData();

    // En React Native necesitas crear el objeto file así:
    const filename = uri.split('/').pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : `image`;

    formData.append('file', {
      uri,
      name: filename,
      type,
    } as any);

    formData.append('taskId', taskId);

    const res = await fetch(`/api/task/${uid}/${taskId}`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) throw new Error('Upload failed');

    return await res.json();
  }

  // Seleccionar imagen desde la galería
  const pickImage = async () => {
    // Pedir permisos
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need camera roll permissions to select images');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setNewImageUri(result.assets[0].uri);
    }
  };

  // Tomar foto con la cámara
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need camera permissions to take photos');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setNewImageUri(result.assets[0].uri);
    }
  };

  const onSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a task name');
      return;
    }

    if (!descrition.trim()) {
      Alert.alert('Error', 'Please enter a task description');
      return;
    }

    const nextId = lastTaskId + 1;
    let uploadedImageUrl = null;

    if (newImageUri) {
      try {
        const upload = await uploadTaskImage(nextId, newImageUri);
        uploadedImageUrl = upload.secure_url;
      } catch (err) {
        Alert.alert('Error', 'Error uploading image');
        console.error(err);
      }
    }

    let finalEndDate = null;
    let finalFrequency = 'none';

    if (period === 'special' || period === 'all') {
      finalFrequency = 'special';
      finalEndDate = endDate;
    }

    if (period === 'daily') {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      finalFrequency = 'daily';
      finalEndDate = end;
    }

    if (period === 'monthly') {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      end.setHours(23, 59, 59, 999);
      finalFrequency = 'monthly';
      finalEndDate = end;
    }

    if (period === 'weekly') {
      const now = new Date();
      const currentDay = now.getDay();
      const targetDay = Number(every);

      let diff = targetDay - currentDay;
      if (diff <= 0) diff += 7;

      const end = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + diff,
        23,
        59,
        59,
        999
      );

      finalFrequency = 'weekly';
      finalEndDate = end;
    }

    if (!finalEndDate || finalEndDate <= new Date()) {
      Alert.alert('Error', 'End date must be greater than the current time');
      return;
    }

    const form = {
      id: nextId,
      name,
      descrition,
      startDate: new Date(),
      endDate: finalEndDate,
      frequency: finalFrequency,
      state: 'active',
      notes: [],
      image: uploadedImageUrl ?? '',
    };

    await newTask(form);
    setOpen(false);
    Alert.alert('Success', 'Task created');

    // Limpiar formulario
    setName('');
    setDescrition('');
    setEndDate(new Date());
    setNewImageUri(null);
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const currentDate = endDate || new Date();
      const newDate = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        currentDate.getHours(),
        currentDate.getMinutes()
      );
      setEndDate(newDate);

      // En iOS, después de elegir fecha, mostrar selector de hora
      if (Platform.OS === 'ios') {
        setTimeout(() => setShowTimePicker(true), 500);
      }
    }
  };

  const onTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const currentDate = endDate || new Date();
      const newDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate(),
        selectedTime.getHours(),
        selectedTime.getMinutes()
      );
      setEndDate(newDate);
    }
  };

  const showImageOptions = () => {
    Alert.alert('Add Image', 'Choose an option', [
      { text: 'Take Photo', onPress: takePhoto },
      { text: 'Choose from Gallery', onPress: pickImage },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  useEffect(() => {
    if (!open) {
      setName('');
      setDescrition('');
      setEndDate(new Date());
      setNewImageUri(null);
      setEvery('0');
    }
  }, [open]);

  return (
    <Modal visible={open} animationType="slide" transparent={true}>
      <View className="flex-1 items-center justify-center bg-black/80">
        <View
          style={{
            backgroundColor: theme,
            borderColor: 'white',
            borderWidth: 2,
          }}
          className="max-h-[90%] w-11/12 rounded-xl">
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-gray-700 p-4">
            <View className="flex-1">
              <Text
                style={{ color: textTheme }}
                className="text-center text-xl font-bold uppercase">
                CREATE NEW TASK
              </Text>
            </View>
            <Pressable onPress={() => setOpen(false)} className="absolute right-4">
              <X size={28} color={textTheme} />
            </Pressable>
          </View>

          <ScrollView className="p-4">
            {/* Sección de imagen */}
            <Pressable
              onPress={showImageOptions}
              style={{
                borderWidth: 1,
                borderStyle: newImageUri ? 'solid' : 'dashed',
                borderColor: textTheme,
              }}
              className="mb-4 items-center justify-center">
              {newImageUri ? (
                <Image source={{ uri: newImageUri }} className="h-48 w-full" resizeMode="contain" />
              ) : (
                <View className="h-48 items-center justify-center">
                  <Text style={{ color: textTheme }} className="font-bold">
                    TAP TO ADD IMAGE
                  </Text>
                </View>
              )}
            </Pressable>

            {/* Campos del formulario */}
            <View className="gap-4">
              {/* Nombre */}
              <View>
                <Text style={{ color: textTheme }} className="mb-2 font-bold">
                  NAME
                </Text>
                <TextInput
                  placeholder="Task name"
                  value={name}
                  onChangeText={setName}
                  style={{
                    color: textTheme,
                    borderColor: textTheme,
                    borderWidth: 1,
                  }}
                  className="rounded p-3"
                  placeholderTextColor={textTheme + '80'}
                />
              </View>

              {/* Descripción */}
              <View>
                <Text style={{ color: textTheme }} className="mb-2 font-bold">
                  TASK DESCRIPTION
                </Text>
                <TextInput
                  placeholder="Description"
                  value={descrition}
                  onChangeText={setDescrition}
                  style={{
                    color: textTheme,
                    borderColor: textTheme,
                    borderWidth: 1,
                  }}
                  className="min-h-24 rounded p-3"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  placeholderTextColor={textTheme + '80'}
                />
              </View>

              {/* Selector de fecha/hora según período */}
              <View className="items-center justify-center py-4">
                {(period === 'special' || period === 'all') && (
                  <View className="w-full gap-2">
                    <Pressable
                      onPress={() => setShowDatePicker(true)}
                      style={{
                        backgroundColor: theme,
                        borderColor: textTheme,
                        borderWidth: 1,
                      }}
                      className="rounded p-3">
                      <Text style={{ color: textTheme }} className="text-center font-bold">
                        📅 Select Date: {endDate.toLocaleDateString()}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setShowTimePicker(true)}
                      style={{
                        backgroundColor: theme,
                        borderColor: textTheme,
                        borderWidth: 1,
                      }}
                      className="rounded p-3">
                      <Text style={{ color: textTheme }} className="text-center font-bold">
                        🕐 Select Time: {endDate.toLocaleTimeString()}
                      </Text>
                    </Pressable>

                    {showDatePicker && (
                      <DateTimePicker
                        value={endDate}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onDateChange}
                        minimumDate={new Date()}
                      />
                    )}

                    {showTimePicker && (
                      <DateTimePicker
                        value={endDate}
                        mode="time"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onTimeChange}
                      />
                    )}
                  </View>
                )}

                {period === 'daily' && (
                  <View className="rounded bg-gray-800 p-4">
                    <Text style={{ color: textTheme }} className="text-center font-bold">
                      ALL DAY
                    </Text>
                  </View>
                )}

                {period === 'monthly' && (
                  <View className="rounded bg-gray-800 p-4">
                    <Text style={{ color: textTheme }} className="text-center font-bold">
                      LAST DAY OF MONTH
                    </Text>
                  </View>
                )}

                {period === 'weekly' && (
                  <View className="w-full">
                    <Text style={{ color: textTheme }} className="mb-2 text-center font-bold">
                      Every
                    </Text>
                    <View
                      style={{
                        borderColor: textTheme,
                        borderWidth: 1,
                      }}
                      className="overflow-hidden rounded">
                      <Picker
                        selectedValue={every}
                        onValueChange={setEvery}
                        style={{ color: textTheme }}
                        dropdownIconColor={textTheme}>
                        <Picker.Item label="Sunday" value="0" />
                        <Picker.Item label="Monday" value="1" />
                        <Picker.Item label="Tuesday" value="2" />
                        <Picker.Item label="Wednesday" value="3" />
                        <Picker.Item label="Thursday" value="4" />
                        <Picker.Item label="Friday" value="5" />
                        <Picker.Item label="Saturday" value="6" />
                      </Picker>
                    </View>
                  </View>
                )}
              </View>

              {/* Botón crear */}
              <Pressable onPress={onSubmit} className="rounded bg-black p-4 active:opacity-50">
                <Text className="text-center text-lg font-bold text-white">CREATE TASK</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
