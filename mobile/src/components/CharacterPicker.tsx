import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useCharacters, type Character } from '@/lib/characters';
import { t } from '@/i18n';
import { makeStyles, radius, space } from '@/theme';

/**
 * "Use my character": one tap fills the photo slots with a saved character's
 * photos. Shows a "+ New" bubble that opens My Characters.
 */
export function CharacterPicker({
  selectedId,
  onPick,
}: {
  selectedId: string | null;
  onPick: (character: Character | null) => void;
}) {
  const s = useStyles();
  const { characters } = useCharacters();
  const usable = characters.filter((c) => c.photos.length > 0);

  const tap = (fn: () => void) => () => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    fn();
  };

  return (
    <View>
      <Text style={s.label}>{t('character.use')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
        {usable.map((c) => {
          const selected = c.id === selectedId;
          return (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={c.name}
              onPress={tap(() => onPick(selected ? null : c))}
              style={({ pressed }) => [s.item, pressed && s.pressed]}
            >
              <View style={[s.avatar, selected && s.avatarSelected]}>
                <Image source={{ uri: c.photos[0].url }} style={s.fill} contentFit="cover" />
              </View>
              <Text numberOfLines={1} style={[s.name, selected && s.nameSelected]}>
                {c.name}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('character.new')}
          onPress={tap(() => router.push('/characters'))}
          style={({ pressed }) => [s.item, pressed && s.pressed]}
        >
          <View style={[s.avatar, s.add]}>
            <Text style={s.plus}>+</Text>
          </View>
          <Text numberOfLines={1} style={s.name}>
            {usable.length ? t('character.new') : t('character.create')}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  label: { color: c.textMuted, fontSize: 13, fontWeight: '600', marginBottom: space.xs },
  row: { gap: space.md, paddingVertical: 2 },
  item: { width: 64, alignItems: 'center' },
  pressed: { opacity: 0.8 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    overflow: 'hidden',
    backgroundColor: c.surfaceAlt,
    borderWidth: 2,
    borderColor: c.border,
  },
  avatarSelected: { borderColor: c.accent },
  add: { alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed' },
  plus: { color: c.textMuted, fontSize: 24, fontWeight: '300' },
  fill: { width: '100%', height: '100%' },
  name: { color: c.textMuted, fontSize: 11, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  nameSelected: { color: c.text },
}));
