import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui';
import {
  createCharacter,
  deleteCharacter,
  MAX_CHARACTER_PHOTOS,
  useCharacters,
  type Character,
} from '@/lib/characters';
import { t } from '@/i18n';
import { makeStyles, radius, space, useTheme } from '@/theme';

/**
 * My Characters: save 1–5 photos of a person once, then pick them in Create,
 * the Apps and the Home templates instead of choosing photos every time.
 */
export default function CharactersScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { characters, loading, loaded } = useCharacters();

  const [name, setName] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [consented, setConsented] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = name.trim().length > 0 && photos.length > 0 && consented;

  async function addPhotos() {
    const room = MAX_CHARACTER_PHOTOS - photos.length;
    if (room <= 0) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: room,
      quality: 0.9,
    });
    if (!result.canceled) setPhotos((prev) => [...prev, ...result.assets.map((a) => a.uri)].slice(0, MAX_CHARACTER_PHOTOS));
  }

  async function save() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      await createCharacter(name, photos);
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setName('');
      setPhotos([]);
      setConsented(false);
    } catch (e) {
      setError((e as { code?: string }).code === 'too_many' ? t('character.tooMany') : e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(character: Character) {
    const run = () =>
      deleteCharacter(character).catch((e) => Alert.alert(t('character.deleteFailed'), e instanceof Error ? e.message : String(e)));
    if (Platform.OS === 'web') {
      void run();
      return;
    }
    Alert.alert(t('character.deleteTitle', { name: character.name }), t('character.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => void run() },
    ]);
  }

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={[s.content, { paddingBottom: Math.max(insets.bottom, 24) + space.lg }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={s.intro}>{t('character.intro')}</Text>

      {!loaded && loading ? <ActivityIndicator color={colors.textMuted} /> : null}

      {characters.map((c) => (
        <View key={c.id} style={s.card}>
          <View style={s.cardHeader}>
            <Text style={s.name} numberOfLines={1}>
              {c.name}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => confirmDelete(c)} hitSlop={8}>
              <Text style={s.delete}>{t('common.delete')}</Text>
            </Pressable>
          </View>
          <View style={s.thumbs}>
            {c.photos.map((p) => (
              <Image key={p.path} source={{ uri: p.url }} style={s.thumb} contentFit="cover" />
            ))}
          </View>
        </View>
      ))}

      <View style={s.card}>
        <Text style={s.sectionTitle}>{t('character.newTitle')}</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={t('character.namePlaceholder')}
          placeholderTextColor={colors.textSubtle}
          maxLength={40}
          style={s.input}
        />
        <Text style={s.tip}>{t('character.photoTip', { max: MAX_CHARACTER_PHOTOS })}</Text>
        <View style={s.thumbs}>
          {photos.map((uri, i) => (
            <Pressable
              key={uri}
              accessibilityRole="button"
              accessibilityLabel={t('slots.remove', { what: t('effect.photo') })}
              onPress={() => setPhotos((prev) => prev.filter((_, j) => j !== i))}
            >
              <Image source={{ uri }} style={s.thumb} contentFit="cover" />
              <View style={s.remove}>
                <Text style={s.removeText}>×</Text>
              </View>
            </Pressable>
          ))}
          {photos.length < MAX_CHARACTER_PHOTOS ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('character.addPhotos')}
              onPress={addPhotos}
              style={({ pressed }) => [s.thumb, s.addThumb, pressed && s.pressed]}
            >
              <Text style={s.plus}>+</Text>
            </Pressable>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: consented }}
          onPress={() => setConsented((v) => !v)}
          style={s.consentRow}
        >
          <View style={[s.checkbox, consented && s.checkboxOn]}>
            {consented ? <Text style={s.checkMark}>✓</Text> : null}
          </View>
          <Text style={s.consentText}>{t('character.consent')}</Text>
        </Pressable>

        {error ? <Text style={s.error}>{error}</Text> : null}
        <Button title={t('character.save')} onPress={save} disabled={!ready} loading={saving} style={{ height: 52 }} />
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.bg },
  content: { padding: space.md, gap: space.md },
  intro: { color: c.textMuted, fontSize: 14, lineHeight: 20 },
  card: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.sm,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  name: { flex: 1, color: c.text, fontSize: 16, fontWeight: '800' },
  delete: { color: c.danger, fontSize: 13, fontWeight: '700' },
  sectionTitle: { color: c.text, fontSize: 16, fontWeight: '800' },
  input: {
    color: c.text,
    fontSize: 16,
    backgroundColor: c.surfaceAlt,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
  },
  tip: { color: c.textMuted, fontSize: 13 },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  thumb: { width: 60, height: 76, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: c.surfaceAlt },
  addThumb: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.borderActive },
  pressed: { opacity: 0.8 },
  plus: { color: c.textMuted, fontSize: 26, fontWeight: '300' },
  remove: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', marginTop: -1 },
  consentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 4 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: c.borderActive,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxOn: { backgroundColor: c.accent, borderColor: c.accent },
  checkMark: { color: '#000000', fontSize: 14, fontWeight: '800' },
  consentText: { flex: 1, color: c.textSoft, fontSize: 13, lineHeight: 18 },
  error: { color: c.danger, fontSize: 13 },
}));
