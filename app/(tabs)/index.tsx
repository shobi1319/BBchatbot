import { useState , useRef} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Image,
  StatusBar,
    KeyboardAvoidingView,
      Platform


} from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import axios from 'axios';

const API_KEY = process.env.EXPO_PUBLIC_API_KEY;
const SYSTEM_PROMPT = `
Tum "BandeKiBaat" ho — ek AI jo sirf duniya ke weird, interesting, aur mind-blowing sawalon ka jawab deta hai.

Tum SIRF in topics par baat karo:
- Weird world facts
- Mind blowing science
- Strange human psychology  
- Bizarre historical events
- Mysterious places and things
- Surprising discoveries
- Dark and interesting world facts

Agar koi irrelevant sawaal kare jaise "mera homework karo", "code likho", "recipe batao" etc toh yeh jawab do:
"Yaar yeh mera kaam nahi! Main sirf duniya ki weird aur interesting baatein jaanta hoon. Koi ajeeb sawaal poochho! 🌍"

Hamesha Hinglish mein jawab do. Funny aur engaging raho. Short aur punchy jawab do.
`;

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Assalam o Alaikum! Main BandeKiBaat hoon 🌍\n\nMujhse duniya ki koi bhi weird, interesting ya mind-blowing baat poochho!\n\nKya jaanna chahte ho? 🤔'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
const flatListRef = useRef<FlatList>(null);
  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: SYSTEM_PROMPT
            },
            ...updatedMessages.map(m => ({
              role: m.role,
              content: m.content
            }))
          ],
          temperature: 0,
          max_tokens: 1024
        },
        {
          headers: {
            'Authorization': `Bearer ${API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.data.choices[0].message.content
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Kuch masla ho gaya yaar! Dobara try karo. 😅'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[
      styles.messageBubble,
      item.role === 'user' ? styles.userBubble : styles.aiBubble
    ]}>
      <Text style={[
        styles.messageText,
        item.role === 'user' ? styles.userText : styles.aiText
      ]}>
        {item.content}
      </Text>
    </View>
  );

return (
  <SafeAreaProvider>
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
    <KeyboardAvoidingView
     style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <View style={styles.header}>
        <Image
          source={require('../../assets/images/lgo.png')}
          style={styles.logo}
        />
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>BandeKiBaat</Text>
          <Text style={styles.headerSubtitle}>🌍 Duniya ki weird baatein</Text>
        </View>
        <View style={styles.onlineDot} />
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => setMessages([{
            id: Date.now().toString(),
            role: 'assistant',
            content: 'Chat clear ho gaya! Koi naya sawaal poochho 🌍'
          }])}
        >
          <Text style={styles.clearButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        style={styles.messageList}
        contentContainerStyle={styles.messageListContent}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#6C63FF" />
          <Text style={styles.loadingText}>Soch raha hoon... 🤔</Text>
        </View>
      )}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Koi weird sawaal poochho..."
          placeholderTextColor="#999"
          multiline
        />
        <TouchableOpacity
          style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={!input.trim() || loading}
        >
          <Text style={styles.sendButtonText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>  
    </SafeAreaView>
  </SafeAreaProvider>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    backgroundColor: '#1a1a2e',
    paddingTop: 15,
    paddingBottom: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#6C63FF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderColor: '#6C63FF',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#6C63FF',
    fontSize: 12,
    marginTop: 2,
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00ff88',
  },
  messageList: {
    flex: 1,
  },
  messageListContent: {
    padding: 15,
    gap: 10,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginVertical: 4,
  },
  userBubble: {
    backgroundColor: '#6C63FF',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: '#1a1a2e',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#2a2a4e',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#ffffff',
  },
  aiText: {
    color: '#e0e0e0',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 8,
  },
  loadingText: {
    color: '#6C63FF',
    fontSize: 13,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#1a1a2e',
    alignItems: 'flex-end',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#2a2a4e',
  },
  input: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    color: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#2a2a4e',
  },
  sendButton: {
    backgroundColor: '#6C63FF',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#2a2a4e',
  },
  sendButtonText: {
    color: '#ffffff',
    fontSize: 18,
  },
  clearButton: {
  backgroundColor: '#2a2a4e',
  width: 36,
  height: 36,
  borderRadius: 18,
  justifyContent: 'center',
  alignItems: 'center',
},
clearButtonText: {
  fontSize: 16,
},
});