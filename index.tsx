import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Book = {
  id: string;
  name: string;
  description: string;
  price: number;
};

type UserRole = 'reader' | 'admin';

type AppUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

type AuthMode = 'signIn' | 'signUp';

type BookDraft = {
  name: string;
  description: string;
  price: string;
};

const initialBooks: Book[] = [
  {
    id: 'book-1',
    name: 'Тіні забутих предків',
    description:
      'Класична повість Михайла Коцюбинського про кохання, природу Карпат і давні традиції.',
    price: 320,
  },
  {
    id: 'book-2',
    name: 'Місто',
    description:
      'Роман Валер’яна Підмогильного про молодого чоловіка, який підкорює Київ 1920-х років.',
    price: 280,
  },
  {
    id: 'book-3',
    name: 'Захар Беркут',
    description:
      'Історична повість Івана Франка про боротьбу карпатських громад проти монгольської навали.',
    price: 250,
  },
  {
    id: 'book-4',
    name: 'Лісова пісня',
    description:
      'Драма-феєрія Лесі Українки про кохання лісової дівчини Мавки та людську жорстокість.',
    price: 210,
  },
];

const initialUsers: AppUser[] = [
  {
    id: 'user-admin',
    name: 'Адміністратор',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    id: 'user-reader',
    name: 'Читач',
    email: 'reader@example.com',
    password: 'reader123',
    role: 'reader',
  },
];

const emptyDraft: BookDraft = {
  name: '',
  description: '',
  price: '',
};

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatPrice(price: number) {
  return `${price.toFixed(Number.isInteger(price) ? 0 : 2)} ₴`;
}

export default function BookCatalog() {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [users, setUsers] = useState<AppUser[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signIn');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [draft, setDraft] = useState<BookDraft>(emptyDraft);
  const [adminError, setAdminError] = useState('');

  const isAdmin = currentUser?.role === 'admin';

  const accountLabel = currentUser
    ? isAdmin
      ? 'Адміністратор'
      : 'Читач'
    : 'Гість';

  const submitAuth = () => {
    setAuthError('');
    const email = authEmail.trim().toLowerCase();
    const password = authPassword;

    if (!email || password.length < 6) {
      setAuthError('Введіть email і пароль (від 6 символів).');
      return;
    }

    if (authMode === 'signUp') {
      const name = authName.trim();
      if (!name) {
        setAuthError('Введіть своє ім’я.');
        return;
      }

      if (users.some((user) => user.email === email)) {
        setAuthError('Ця електронна адреса вже зареєстрована.');
        return;
      }

      const newUser: AppUser = {
        id: createId('user'),
        name,
        email,
        password,
        role: 'reader',
      };

      setUsers((value) => [...value, newUser]);
      setCurrentUser(newUser);
    } else {
      const foundUser = users.find(
        (user) => user.email === email && user.password === password
      );

      if (!foundUser) {
        setAuthError('Неправильна електронна адреса або пароль.');
        return;
      }

      setCurrentUser(foundUser);
    }

    setIsAuthModalOpen(false);
    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
  };

  const handleSignOut = () => {
    setAuthError('');
    setCurrentUser(null);
    setIsAuthModalOpen(false);
  };

  const addBook = () => {
    setAdminError('');
    const name = draft.name.trim();
    const description = draft.description.trim();
    const price = Number(draft.price.replace(',', '.'));

    if (!name || !description || !Number.isFinite(price) || price <= 0) {
      setAdminError('Заповніть усі поля коректно.');
      return;
    }

    setBooks((value) => [
      { id: createId('book'), name, description, price },
      ...value,
    ]);
    setDraft(emptyDraft);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>КНИЖКОВИЙ КЛУБ</Text>
            <Text style={styles.tagline}>Знайдіть історію до душі</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            style={styles.accountButton}
            onPress={() => {
              setAuthError('');
              setIsAuthModalOpen(true);
            }}>
            <Text style={styles.accountIcon}>♙</Text>
            <Text style={styles.accountButtonText}>{accountLabel}</Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>ВАША НАСТУПНА УЛЮБЛЕНА КНИГА</Text>
          <Text style={styles.heroTitle}>Читайте більше.{'\n'}Відкривайте нове.</Text>
          <Text style={styles.heroText}>
            Каталог історій, які залишаються з вами надовго.
          </Text>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionEyebrow}>КАТАЛОГ</Text>
            <Text style={styles.sectionTitle}>Книги для вас</Text>
          </View>
          <Text style={styles.bookCount}>{books.length} книжок</Text>
        </View>

        {books.length > 0 ? (
          <View style={styles.bookGrid}>
            {books.map((book) => (
              <Pressable
                key={book.id}
                accessibilityRole="button"
                style={styles.bookCard}
                onPress={() => setSelectedBook(book)}>
                <View style={styles.bookCardBody}>
                  <Text numberOfLines={2} style={styles.bookTitle}>
                    {book.name}
                  </Text>
                  <Text numberOfLines={3} style={styles.bookDescription}>
                    {book.description}
                  </Text>
                  <Text style={styles.bookPrice}>{formatPrice(book.price)}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>▤</Text>
            <Text style={styles.emptyTitle}>Каталог поки порожній</Text>
            <Text style={styles.emptyText}>
              Адміністратор може додати перші книги через панель нижче.
            </Text>
          </View>
        )}

        {isAdmin && (
          <View style={styles.adminPanel}>
            <Text style={styles.adminEyebrow}>ПАНЕЛЬ АДМІНІСТРАТОРА</Text>
            <Text style={styles.adminTitle}>Додати книгу</Text>
            <TextInput
              accessibilityLabel="Назва книги"
              onChangeText={(name) => setDraft((value) => ({ ...value, name }))}
              placeholder="Назва книги"
              placeholderTextColor={palette.muted}
              value={draft.name}
              style={styles.input}
            />
            <TextInput
              accessibilityLabel="Опис книги"
              multiline
              onChangeText={(description) =>
                setDraft((value) => ({ ...value, description }))
              }
              placeholder="Опис книги"
              placeholderTextColor={palette.muted}
              textAlignVertical="top"
              value={draft.description}
              style={[styles.input, styles.summaryInput]}
            />
            <TextInput
              accessibilityLabel="Ціна книги"
              keyboardType="decimal-pad"
              onChangeText={(price) =>
                setDraft((value) => ({ ...value, price }))
              }
              placeholder="Ціна, ₴"
              placeholderTextColor={palette.muted}
              value={draft.price}
              style={styles.input}
            />
            {adminError !== '' && (
              <Text accessibilityRole="alert" style={styles.formError}>
                {adminError}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={addBook}
              style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Додати книгу</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.footer}>
          Книжковий клуб · З любов’ю до читання
        </Text>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={selectedBook !== null}
        onRequestClose={() => setSelectedBook(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.detailModal}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Закрити подробиці"
              onPress={() => setSelectedBook(null)}
              style={styles.closeIcon}>
              <Text style={styles.closeIconText}>×</Text>
            </Pressable>
            {selectedBook && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.detailTitle}>{selectedBook.name}</Text>
                <Text style={styles.detailPrice}>
                  {formatPrice(selectedBook.price)}
                </Text>
                <View style={styles.detailDivider} />
                <Text style={styles.summaryHeading}>Опис</Text>
                <Text style={styles.summaryText}>
                  {selectedBook.description}
                </Text>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent
        visible={isAuthModalOpen}
        onRequestClose={() => setIsAuthModalOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}>
          <View style={styles.authModal}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Закрити вікно авторизації"
              onPress={() => setIsAuthModalOpen(false)}
              style={styles.closeIcon}>
              <Text style={styles.closeIconText}>×</Text>
            </Pressable>
            {currentUser ? (
              <>
                <Text style={styles.modalEyebrow}>ВАШ ПРОФІЛЬ</Text>
                <Text style={styles.modalTitle}>
                  {currentUser.name || currentUser.email}
                </Text>
                <Text style={styles.profileRole}>
                  Роль: {isAdmin ? 'адміністратор' : 'читач'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={handleSignOut}
                  style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Вийти з акаунту</Text>
                </Pressable>
                {authError !== '' && (
                  <Text accessibilityRole="alert" style={styles.formError}>
                    {authError}
                  </Text>
                )}
              </>
            ) : (
              <>
                <Text style={styles.modalEyebrow}>РАДІ ВАС БАЧИТИ</Text>
                <Text style={styles.modalTitle}>
                  {authMode === 'signIn' ? 'Вхід у профіль' : 'Створити профіль'}
                </Text>
                <Text style={styles.authIntro}>
                  Увійдіть, щоб долучитися до читацької спільноти.
                </Text>
                {authMode === 'signUp' && (
                  <TextInput
                    accessibilityLabel="Ваше ім’я"
                    autoCapitalize="words"
                    onChangeText={setAuthName}
                    placeholder="Ваше ім’я"
                    placeholderTextColor={palette.muted}
                    value={authName}
                    style={styles.input}
                  />
                )}
                <TextInput
                  accessibilityLabel="Електронна адреса"
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  onChangeText={setAuthEmail}
                  placeholder="Електронна адреса"
                  placeholderTextColor={palette.muted}
                  value={authEmail}
                  style={styles.input}
                />
                <TextInput
                  accessibilityLabel="Пароль"
                  autoComplete={
                    authMode === 'signUp' ? 'new-password' : 'current-password'
                  }
                  onChangeText={setAuthPassword}
                  placeholder="Пароль (від 6 символів)"
                  placeholderTextColor={palette.muted}
                  secureTextEntry
                  value={authPassword}
                  style={styles.input}
                />
                {authError !== '' && (
                  <Text accessibilityRole="alert" style={styles.formError}>
                    {authError}
                  </Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  onPress={submitAuth}
                  style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>
                    {authMode === 'signIn' ? 'Увійти' : 'Зареєструватися'}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setAuthError('');
                    setAuthMode((mode) =>
                      mode === 'signIn' ? 'signUp' : 'signIn'
                    );
                  }}
                  style={styles.authModeButton}>
                  <Text style={styles.authModeText}>
                    {authMode === 'signIn'
                      ? 'Ще не маєте профілю? Зареєструватися'
                      : 'Вже є профіль? Увійти'}
                  </Text>
                </Pressable>
                <Text style={styles.authHint}>
                  Демо-адміністратор: admin@example.com / admin123
                </Text>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const palette = {
  background: '#F6F4EF',
  card: '#FFFFFF',
  ink: '#1F3029',
  muted: '#7C877F',
  green: '#315C47',
  greenDark: '#244634',
  paleGreen: '#E8EFE9',
  border: '#E6E7E1',
  peach: '#F0D9C5',
  error: '#A73737',
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 48,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  brand: {
    color: palette.green,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  tagline: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
  },
  accountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: palette.paleGreen,
  },
  accountIcon: {
    color: palette.green,
    fontSize: 16,
  },
  accountButtonText: {
    color: palette.greenDark,
    fontSize: 12,
    fontWeight: '700',
  },
  hero: {
    padding: 24,
    marginBottom: 28,
    borderRadius: 20,
    backgroundColor: palette.green,
  },
  heroEyebrow: {
    color: '#D5E4D9',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  heroTitle: {
    marginTop: 13,
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 36,
  },
  heroText: {
    maxWidth: 300,
    marginTop: 12,
    color: '#E1EBE3',
    fontSize: 14,
    lineHeight: 21,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionEyebrow: {
    color: palette.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  sectionTitle: {
    marginTop: 5,
    color: palette.ink,
    fontSize: 24,
    fontWeight: '700',
  },
  bookCount: {
    paddingBottom: 3,
    color: palette.muted,
    fontSize: 12,
  },
  bookGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
  bookCard: {
    width: '48%',
    overflow: 'hidden',
    borderRadius: 14,
    backgroundColor: palette.card,
    shadowColor: '#18251D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  bookCardBody: {
    padding: 14,
  },
  bookTitle: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 21,
  },
  bookDescription: {
    marginTop: 8,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  bookPrice: {
    marginTop: 12,
    color: palette.green,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
    borderRadius: 16,
    backgroundColor: palette.card,
  },
  emptyIcon: {
    color: palette.green,
    fontSize: 38,
  },
  emptyTitle: {
    marginTop: 12,
    color: palette.ink,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    maxWidth: 320,
    marginTop: 8,
    color: palette.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  adminPanel: {
    padding: 18,
    marginTop: 28,
    borderWidth: 1,
    borderColor: '#D7E2D9',
    borderRadius: 16,
    backgroundColor: '#EEF4EF',
  },
  adminEyebrow: {
    color: palette.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  adminTitle: {
    marginTop: 6,
    marginBottom: 14,
    color: palette.ink,
    fontSize: 20,
    fontWeight: '700',
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 13,
    paddingVertical: 11,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 9,
    backgroundColor: palette.card,
    color: palette.ink,
    fontSize: 14,
  },
  summaryInput: {
    minHeight: 100,
  },
  formError: {
    marginBottom: 10,
    color: palette.error,
    fontSize: 13,
    lineHeight: 18,
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: palette.green,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    alignItems: 'center',
    minHeight: 46,
    justifyContent: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 10,
  },
  secondaryButtonText: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    marginTop: 32,
    color: palette.muted,
    fontSize: 11,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(24, 37, 29, 0.55)',
  },
  modalTitle: {
    marginBottom: 14,
    color: palette.ink,
    fontSize: 22,
    fontWeight: '700',
  },
  detailModal: {
    maxHeight: '90%',
    padding: 18,
    borderRadius: 18,
    backgroundColor: palette.card,
  },
  closeIcon: {
    position: 'absolute',
    zIndex: 1,
    top: 10,
    right: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  closeIconText: {
    color: palette.ink,
    fontSize: 27,
    lineHeight: 30,
  },
  detailTitle: {
    marginTop: 24,
    color: palette.ink,
    fontSize: 25,
    fontWeight: '700',
    lineHeight: 31,
  },
  detailPrice: {
    marginTop: 10,
    color: palette.green,
    fontSize: 20,
    fontWeight: '800',
  },
  detailDivider: {
    height: 1,
    marginVertical: 18,
    backgroundColor: palette.border,
  },
  summaryHeading: {
    marginBottom: 8,
    color: palette.ink,
    fontSize: 17,
    fontWeight: '700',
  },
  summaryText: {
    marginBottom: 16,
    color: '#536158',
    fontSize: 14,
    lineHeight: 22,
  },
  authModal: {
    padding: 22,
    borderRadius: 18,
    backgroundColor: palette.card,
  },
  modalEyebrow: {
    marginBottom: 8,
    color: palette.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  authIntro: {
    marginTop: -4,
    marginBottom: 18,
    color: palette.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  authModeButton: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  authModeText: {
    color: palette.green,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  authHint: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
  profileRole: {
    color: palette.muted,
    fontSize: 14,
  },
});
