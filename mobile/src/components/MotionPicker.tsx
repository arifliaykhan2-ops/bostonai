import { useEvent } from 'expo';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { presetLabel, type Preset } from '@/lib/presets';
import { makeStyles, radius, space } from '@/theme';

/**
 * Camera-move library for video prompts: one card per move with its demo still.
 * Only the selected card plays its clip, so the row stays light.
 */
export function MotionPicker({
  presets,
  value,
  onChange,
}: {
  presets: Preset[];
  value: string;
  onChange: (id: string) => void;
}) {
  const s = useStyles();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
      {presets.map((p) => {
        const selected = p.id === value;
        return (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={presetLabel(p)}
            onPress={() => {
              if (Platform.OS !== 'web') void Haptics.selectionAsync();
              onChange(p.id);
            }}
            style={({ pressed }) => [s.card, selected && s.cardSelected, pressed && s.pressed]}
          >
            <View style={s.thumb}>
              {p.poster ? (
                <Image source={{ uri: p.poster }} style={s.fill} contentFit="cover" transition={150} />
              ) : (
                <View style={[s.fill, s.iconBox]}>
                  <Text style={s.icon}>{p.id.startsWith('none') ? '∅' : '🎥'}</Text>
                </View>
              )}
              {selected && p.demo ? <DemoClip url={p.demo} /> : null}
            </View>
            <Text numberOfLines={1} style={[s.label, selected && s.labelSelected]}>
              {presetLabel(p)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Shown only once it actually plays: demo clips often open on a black frame. */
function DemoClip({ url }: { url: string }) {
  const s = useStyles();
  const player = useVideoPlayer(url, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  return (
    <VideoView
      player={player}
      style={[s.fill, { opacity: isPlaying ? 1 : 0 }]}
      contentFit="cover"
      nativeControls={false}
      pointerEvents="none"
    />
  );
}

const useStyles = makeStyles((c) => ({
  row: { gap: space.sm, paddingVertical: 2 },
  card: {
    width: 92,
    borderRadius: radius.md,
    padding: 4,
    paddingBottom: 6,
    backgroundColor: c.surface,
    borderWidth: 1.5,
    borderColor: c.border,
  },
  cardSelected: { borderColor: c.accent },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  thumb: { width: '100%', aspectRatio: 3 / 4, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: c.surfaceAlt },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  iconBox: { alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 24, color: c.textMuted },
  label: { color: c.textMuted, fontSize: 12, fontWeight: '600', marginTop: 6, textAlign: 'center' },
  labelSelected: { color: c.text },
}));
