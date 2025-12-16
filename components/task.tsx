import { useEffect, useState } from 'react';
import { View, Text, Pressable, Modal, ScrollView, Image, TextInput, Alert } from 'react-native';
import { Check, AlarmClock, Eraser, Plus, X } from 'lucide-react-native';
import { useFireStore } from '../src/store/fireStore';
import { useClock } from '../src/hooks/useClock';
import * as ImagePicker from 'expo-image-picker';

export default function Task({ task }) {
  const { theme, textTheme, deleteTask, addNote, completeTask, restoreTask, updateEndDateTask } =
    useFireStore();
  const time = useClock();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [newEndDate, setNewEndDate] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [comment, setComment] = useState('');
  const [newImageUri, setNewImageUri] = useState(null);
  const [movilSeccion, setMovilSeccion] = useState('description');
  const [selectedNote, setSelectedNote] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageToShow, setImageToShow] = useState(null);

  const startDate = task.startDate?.toDate?.() ?? task.startDate;
  const endDate = task.endDate?.toDate?.() ?? task.endDate;
  const total = endDate.getTime() - startDate.getTime();
  const firstThird = startDate.getTime() + total * (1 / 3);
  const secondThird = startDate.getTime() + total * (2 / 3);

  const updateEndDate = (taskid) => {
    if (!newEndDate || newEndDate <= new Date()) {
      Alert.alert('Error', 'End date must be greater than the current time');
      return;
    }
    updateEndDateTask(taskid, newEndDate);
    Alert.alert('Success', 'Date Updated');
  };

  const colorCondition = () => {
    if (!startDate || !endDate) return 'transparent';

    const now = time.getTime();

    if (task.state === 'completed') {
      return 'transparent';
    }

    if (now >= secondThird) {
      return '#E31B1C';
    }

    if (now >= firstThird && now < secondThird) {
      return '#D8C901';
    }

    if (now < firstThird) {
      return '#b2dddd';
    }

    return '#b2dddd';
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setNewImageUri(result.assets[0].uri);
    }
  };

  const showImage = (uri) => {
    setImageToShow(uri);
    setShowImageModal(true);
  };

  useEffect(() => {
    if (!openForm) {
      setTitle('');
      setComment('');
      setNewImageUri(null);
    }
  }, [openForm]);

  return (
    <>
      {/* Card de tarea */}
      <Pressable
        onPress={() => setOpen(true)}
        style={{
          shadowColor: colorCondition(),
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 1,
          shadowRadius: 5,
          elevation: 8,
          backgroundColor: theme,
        }}
        className={`relative h-16 w-full rounded-xl p-2 ${
          task.state === 'completed' ? 'opacity-50' : ''
        }`}>
        <View className="flex h-full w-full flex-col items-center justify-center">
          {task.state === 'completed' && (
            <View
              style={{
                backgroundColor: theme,
                shadowColor: colorCondition(),
                shadowRadius: 5,
                elevation: 5,
              }}
              className="absolute -top-3 -left-3 rounded-xl">
              <Check size={25} color={textTheme} />
            </View>
          )}
          {time > endDate && task.state !== 'completed' && (
            <View
              style={{
                backgroundColor: theme,
                shadowColor: colorCondition(),
                shadowRadius: 5,
                elevation: 5,
              }}
              className="absolute -top-3 -left-4 rounded-xl">
              <AlarmClock size={30} color={textTheme} />
            </View>
          )}
          <Text
            style={{ color: textTheme }}
            className="text-center text-sm font-bold uppercase"
            numberOfLines={2}>
            {task.name}
          </Text>
        </View>
      </Pressable>

      {/* Modal principal de tarea */}
      <Modal visible={open} animationType="slide" transparent={true}>
        <View className="flex-1 items-center justify-center bg-black/80">
          <View
            style={{
              backgroundColor: theme,
              borderColor: colorCondition(),
              borderWidth: 2,
            }}
            className="max-h-[90%] w-11/12 rounded-xl p-4">
            {/* Header */}
            <View className="mb-4 flex-row items-center justify-between">
              <Text
                style={{ color: textTheme }}
                className="flex-1 text-center text-xl font-bold uppercase">
                {task.name}
              </Text>
              <Pressable onPress={() => setOpen(false)}>
                <X size={28} color={textTheme} />
              </Pressable>
            </View>

            {/* Botones de navegación móvil */}
            <View className="mb-4 flex-row justify-center gap-2">
              <Pressable
                onPress={() => setMovilSeccion('description')}
                style={{
                  borderWidth: movilSeccion === 'description' ? 1 : 0,
                  borderColor: 'white',
                }}
                className="rounded bg-gray-800 px-4 py-2">
                <Text style={{ color: textTheme }}>DESCRIPTION</Text>
              </Pressable>
              <Pressable
                onPress={() => setMovilSeccion('notes')}
                style={{
                  borderWidth: movilSeccion === 'notes' ? 1 : 0,
                  borderColor: 'white',
                }}
                className="rounded bg-gray-800 px-4 py-2">
                <Text style={{ color: textTheme }}>NOTES</Text>
              </Pressable>
            </View>

            <ScrollView className="flex-1">
              {/* Sección de descripción */}
              {movilSeccion === 'description' && (
                <View className="gap-4">
                  {/* Imagen */}
                  {task.image && (
                    <Pressable onPress={() => showImage(task.image)}>
                      <Image
                        source={{ uri: task.image }}
                        className="h-48 w-full rounded-lg"
                        resizeMode="cover"
                      />
                    </Pressable>
                  )}

                  {/* Descripción */}
                  <View>
                    <Text style={{ color: textTheme }} className="mb-2 font-bold">
                      DESCRIPTION
                    </Text>
                    <View
                      style={{
                        backgroundColor: theme,
                        borderColor: textTheme,
                        borderWidth: 2,
                      }}
                      className="min-h-16 rounded p-2">
                      <Text style={{ color: textTheme }} className="text-sm">
                        {task.descrition}
                      </Text>
                    </View>
                  </View>

                  {/* Fechas */}
                  <View className="flex-row gap-4">
                    <View className="flex-1">
                      <Text style={{ color: textTheme }} className="text-center font-bold">
                        STARTED
                      </Text>
                      <View
                        style={{
                          borderWidth: 2,
                          borderColor: textTheme,
                          backgroundColor: theme,
                        }}
                        className="rounded p-2">
                        <Text style={{ color: textTheme }} className="text-center text-xs">
                          {startDate.toLocaleString('en-GB')}
                        </Text>
                      </View>
                    </View>

                    <View className="flex-1">
                      <Text style={{ color: textTheme }} className="text-center font-bold">
                        END
                      </Text>
                      <View
                        style={{
                          borderWidth: 2,
                          borderColor: textTheme,
                          backgroundColor: theme,
                        }}
                        className="rounded p-2">
                        <Text style={{ color: textTheme }} className="text-center text-xs">
                          {endDate.toLocaleString('en-GB')}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Frecuencia */}
                  <View className="items-center">
                    <Text style={{ color: textTheme }} className="text-xl font-bold">
                      Frequency: {task.frequency !== 'none' && task.frequency}
                    </Text>
                  </View>

                  {/* Botones de acción */}
                  <View className="gap-2">
                    {task.state === 'completed' ? (
                      <Pressable
                        onPress={() => {
                          restoreTask(task.id);
                          setOpen(false);
                          Alert.alert('Success', 'Task restored');
                        }}
                        className="flex-row items-center justify-center gap-2 rounded border-2 border-white bg-black p-3">
                        <Text className="font-bold text-white">RESTORE</Text>
                        <Eraser color="white" size={20} />
                      </Pressable>
                    ) : (
                      <Pressable
                        onPress={() => {
                          completeTask(task.id);
                          setOpen(false);
                          Alert.alert('Success', 'Task completed');
                        }}
                        className="flex-row items-center justify-center gap-2 rounded border-2 border-white bg-black p-3">
                        <Text className="font-bold text-white">COMPLETE</Text>
                        <Eraser color="white" size={20} />
                      </Pressable>
                    )}

                    <Pressable
                      onPress={() => {
                        Alert.alert(
                          'Delete Task',
                          'Are you absolutely sure? This action cannot be undone.',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Delete',
                              style: 'destructive',
                              onPress: async () => {
                                setOpen(false);
                                await deleteTask(task.id);
                                Alert.alert('Success', 'Task deleted');
                              },
                            },
                          ]
                        );
                      }}
                      className="flex-row items-center justify-center gap-2 rounded border-2 border-white bg-red-600 p-3">
                      <Text className="font-bold text-white">DELETE</Text>
                      <Eraser color="white" size={20} />
                    </Pressable>
                  </View>
                </View>
              )}

              {/* Sección de notas */}
              {movilSeccion === 'notes' && (
                <View className="gap-4">
                  <Text style={{ color: textTheme }} className="text-center font-bold">
                    NOTES
                  </Text>
                  <View className="gap-2">
                    {task.notes &&
                      task.notes.map((note, i) => (
                        <Pressable
                          key={i}
                          onPress={() => setSelectedNote(note)}
                          style={{
                            borderWidth: 1,
                            borderColor: textTheme,
                            backgroundColor: theme,
                          }}
                          className="rounded p-4">
                          <Text style={{ color: textTheme }} className="mb-2 text-xs">
                            {new Date(note.createdAt).toLocaleString('en-GB')}
                          </Text>
                          <Text style={{ color: textTheme }} numberOfLines={1}>
                            {note.title}
                          </Text>
                        </Pressable>
                      ))}
                    <Pressable
                      onPress={() => setOpenForm(true)}
                      style={{
                        borderWidth: 1,
                        borderStyle: 'dashed',
                        borderColor: textTheme,
                        backgroundColor: theme,
                      }}
                      className="h-12 items-center justify-center rounded">
                      <Plus color={textTheme} size={20} />
                    </Pressable>
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal para ver imagen completa */}
      <Modal visible={showImageModal} transparent={true}>
        <View className="flex-1 items-center justify-center bg-black/90">
          <Pressable
            onPress={() => setShowImageModal(false)}
            className="absolute top-10 right-10 z-10">
            <X size={32} color="white" />
          </Pressable>
          <Image source={{ uri: imageToShow }} className="h-4/5 w-11/12" resizeMode="contain" />
        </View>
      </Modal>

      {/* Modal para ver nota completa */}
      <Modal visible={selectedNote !== null} transparent={true}>
        <View className="flex-1 items-center justify-center bg-black/80">
          <View
            style={{
              backgroundColor: theme,
              borderColor: textTheme,
              borderWidth: 1,
            }}
            className="max-h-[80%] w-11/12 rounded-xl p-4">
            <View className="mb-4 flex-row items-center justify-between">
              <Text
                style={{ color: textTheme }}
                className="flex-1 text-center text-lg font-bold uppercase">
                {selectedNote?.title}
              </Text>
              <Pressable onPress={() => setSelectedNote(null)}>
                <X size={24} color={textTheme} />
              </Pressable>
            </View>

            <ScrollView>
              {selectedNote?.imageUrl && (
                <Pressable onPress={() => showImage(selectedNote.imageUrl)}>
                  <Image
                    source={{ uri: selectedNote.imageUrl }}
                    className="mb-4 h-48 w-full rounded-lg"
                    resizeMode="cover"
                  />
                </Pressable>
              )}

              <View
                style={{
                  backgroundColor: theme,
                  borderColor: textTheme,
                  borderWidth: 2,
                }}
                className="min-h-16 rounded p-2">
                <Text style={{ color: textTheme }} className="text-sm">
                  {selectedNote?.text}
                </Text>
              </View>
            </ScrollView>

            <Pressable onPress={() => setSelectedNote(null)} className="mt-4 rounded bg-black p-3">
              <Text className="text-center font-bold text-white">OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Modal para crear nota */}
      <Modal visible={openForm} transparent={true}>
        <View className="flex-1 items-center justify-center bg-black/80">
          <View
            style={{
              backgroundColor: theme,
              borderColor: textTheme,
              borderWidth: 1,
            }}
            className="max-h-[80%] w-11/12 rounded-xl p-4">
            <View className="mb-4 flex-row items-center justify-between">
              <Text style={{ color: textTheme }} className="flex-1 text-center text-lg font-bold">
                NEW NOTE
              </Text>
              <Pressable onPress={() => setOpenForm(false)}>
                <X size={24} color={textTheme} />
              </Pressable>
            </View>

            <ScrollView>
              <View className="gap-4">
                <View>
                  <Text style={{ color: textTheme }} className="mb-2 font-bold">
                    TITLE
                  </Text>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    style={{
                      color: textTheme,
                      borderColor: textTheme,
                      borderWidth: 1,
                    }}
                    className="rounded p-2"
                    placeholderTextColor={textTheme + '80'}
                  />
                </View>

                <Pressable
                  onPress={pickImage}
                  style={{ borderColor: textTheme, borderWidth: 1, borderStyle: 'dashed' }}
                  className="min-h-32 items-center justify-center rounded">
                  {newImageUri ? (
                    <Image
                      source={{ uri: newImageUri }}
                      className="h-64 w-full"
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={{ color: textTheme }}>Click to select an image</Text>
                  )}
                </Pressable>

                <View>
                  <Text style={{ color: textTheme }} className="mb-2 font-bold">
                    COMMENT
                  </Text>
                  <TextInput
                    value={comment}
                    onChangeText={setComment}
                    style={{
                      color: textTheme,
                      borderColor: textTheme,
                      borderWidth: 1,
                    }}
                    className="min-h-24 rounded p-2"
                    multiline
                    numberOfLines={4}
                    placeholderTextColor={textTheme + '80'}
                  />
                </View>

                <Pressable
                  onPress={async () => {
                    await addNote(task.id, {
                      text: comment,
                      title,
                      image: newImageUri,
                    });
                    setOpenForm(false);
                    Alert.alert('Success', 'Note added');
                  }}
                  className="rounded bg-black p-3">
                  <Text className="text-center font-bold text-white">CREATE NOTE</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
