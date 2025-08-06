import React, { useState, useEffect } from 'react';
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Keyboard,
  TouchableWithoutFeedback,
  FlatList,
  Modal,
  Platform
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';

const Stack = createNativeStackNavigator();

function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🧭 Coherence Compass</Text>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('CheckIn')}>
        <Text style={styles.buttonText}>Start Check-In</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Journal')}>
        <Text style={styles.secondaryButtonText}>View Journal</Text>
      </TouchableOpacity>
    </View>
  );
}

function CheckInScreen() {
  const [form, setForm] = useState({
    date: '',
    time: '',
    body: '',
    heart: '',
    mind: '',
    energy: '',
    action: '',
    eveningAlign: '',
    eveningOutOfSync: '',
    eveningLesson: ''
  });
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDate(false);
    if (selectedDate) {
      const formatted = selectedDate.toISOString().split('T')[0];
      handleChange('date', formatted);
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTime(false);
    if (selectedTime) {
      const hours = selectedTime.getHours().toString().padStart(2, '0');
      const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
      handleChange('time', `${hours}:${minutes}`);
    }
  };

  const handleSubmit = async () => {
    try {
      const existing = await AsyncStorage.getItem('checkins');
      const checkins = existing ? JSON.parse(existing) : [];

      const newEntry = {
        ...form,
        timestamp: new Date().toISOString()
      };

      checkins.push(newEntry);
      await AsyncStorage.setItem('checkins', JSON.stringify(checkins));

      Alert.alert('Check-in saved ✅');
      setForm({
        date: '',
        time: '',
        body: '',
        heart: '',
        mind: '',
        energy: '',
        action: '',
        eveningAlign: '',
        eveningOutOfSync: '',
        eveningLesson: ''
      });
    } catch (e) {
      Alert.alert('Error saving entry 😢');
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContainer}
        enableOnAndroid
        extraScrollHeight={100}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>🧭 Coherence Compass</Text>

        <View style={styles.card}>
          <TouchableOpacity onPress={() => setShowDate(true)} style={styles.input}>
            <Text>{form.date || 'Select Date'}</Text>
          </TouchableOpacity>
          {showDate && (
            <DateTimePicker
              value={new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}
        </View>

        <View style={styles.card}>
          <TouchableOpacity onPress={() => setShowTime(true)} style={styles.input}>
            <Text>{form.time || 'Select Time'}</Text>
          </TouchableOpacity>
          {showTime && (
            <DateTimePicker
              value={new Date()}
              mode="time"
              display="default"
              onChange={handleTimeChange}
            />
          )}
        </View>

        <View style={styles.card}><Section label="🧍 Body" value={form.body} onChange={(text) => handleChange('body', text)} /></View>
        <View style={styles.card}><Section label="❤️ Heart" value={form.heart} onChange={(text) => handleChange('heart', text)} /></View>
        <View style={styles.card}><Section label="🧠 Mind" value={form.mind} onChange={(text) => handleChange('mind', text)} /></View>
        <View style={styles.card}><Section label="✨ Energy" value={form.energy} onChange={(text) => handleChange('energy', text)} /></View>
        <View style={styles.card}><Section label="✅ Mini Realignment" value={form.action} onChange={(text) => handleChange('action', text)} /></View>

        <View style={styles.card}>
          <Text style={styles.subheading}>🌙 Evening Reflection</Text>
          <TextInput style={styles.textarea} placeholder="Where did you feel most aligned today?" multiline value={form.eveningAlign} onChangeText={(text) => handleChange('eveningAlign', text)} />
          <TextInput style={styles.textarea} placeholder="Where were you out of sync?" multiline value={form.eveningOutOfSync} onChangeText={(text) => handleChange('eveningOutOfSync', text)} />
          <TextInput style={styles.textarea} placeholder="Lesson about coherence?" multiline value={form.eveningLesson} onChangeText={(text) => handleChange('eveningLesson', text)} />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Save Check-In</Text>
        </TouchableOpacity>
      </KeyboardAwareScrollView>
    </TouchableWithoutFeedback>
  );
}

function JournalScreen() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    const load = async () => {
      const stored = await AsyncStorage.getItem('checkins');
      const parsed = stored ? JSON.parse(stored) : [];
      setEntries(parsed.reverse());
    };
    load();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.subheading}>📓 Journal Entries</Text>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.timestamp}
        renderItem={({ item }) => (
          <View style={styles.entryCard}>
            <Text style={{ fontWeight: 'bold' }}>{item.date} at {item.time}</Text>
            <Text numberOfLines={1}>🧠 {item.mind}</Text>
            <Text numberOfLines={1}>❤️ {item.heart}</Text>
          </View>
        )}
      />
    </View>
  );
}

function Section({ label, value, onChange }) {
  return (
    <View style={styles.section}>
      <Text style={styles.subheading}>{label}</Text>
      <TextInput
        style={styles.textarea}
        placeholder={`Describe your ${label.toLowerCase()}`}
        multiline
        value={value}
        onChangeText={onChange}
      />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="CheckIn" component={CheckInScreen} options={{ title: 'New Check-In' }} />
        <Stack.Screen name="Journal" component={JournalScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 120,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  section: {
    marginBottom: 12,
  },
  subheading: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  textarea: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    height: 80,
    textAlignVertical: 'top',
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 3,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 12,
    marginTop: 16,
    shadowColor: '#007AFF',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  secondaryButton: {
    backgroundColor: '#F0F0F0',
    padding: 14,
    borderRadius: 12,
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
  secondaryButtonText: {
    color: '#333',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
  entryCard: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
  },
});
