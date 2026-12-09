import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { StatusBar } from "expo-status-bar";
import { AFFILIATES, AUDIO_DEMOS, CONTACT, OUTDOOR, PACKAGE, SERVICES, SOCIALS, STATS, VIDEO_PROMOS } from "./src/data";
import { COLORS } from "./src/theme";

type TabKey = "home" | "demos" | "promos" | "book";

const SERVICE_OPTIONS = [
  PACKAGE.title,
  "Voiceover Production",
  "Video Production",
  "Event Promo Package",
  "Social Media Advertising",
  "Billboard Advertising",
  "Digital Marketing",
  "Brand Development & AI Content"
];

function formatSeconds(sec: number): string {
  const totalSec = Math.max(0, Math.floor(sec || 0));
  const mins = Math.floor(totalSec / 60);
  const rem = totalSec % 60;
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("home");

  // Audio player state (expo-audio)
  const [playingId, setPlayingId] = useState<string | null>(null);
  const player = useAudioPlayer(AUDIO_DEMOS[0].source);
  const playerStatus = useAudioPlayerStatus(player);

  // Contact form state
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [selectedService, setSelectedService] = useState(SERVICE_OPTIONS[0]);
  const [timeline, setTimeline] = useState("");
  const [message, setMessage] = useState("");
  const [outdoorCity, setOutdoorCity] = useState("");

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true
    }).catch(() => {});
  }, []);

  const handleToggleDemo = async (demoId: string, source: number) => {
    try {
      if (playingId === demoId) {
        if (playerStatus.playing) {
          player.pause();
        } else {
          if (playerStatus.didJustFinish || (playerStatus.duration > 0 && playerStatus.currentTime >= playerStatus.duration)) {
            await player.seekTo(0);
          }
          player.play();
        }
        return;
      }

      player.pause();
      player.replace(source);
      setPlayingId(demoId);
      player.play();
    } catch {
      Alert.alert("Playback Error", "Unable to play this audio demo right now.");
    }
  };

  const jumpToBook = (serviceTitle?: string) => {
    if (serviceTitle) setSelectedService(serviceTitle);
    setActiveTab("book");
  };

  const bookOutdoor = (city: string) => {
    setOutdoorCity(city);
    jumpToBook("Billboard Advertising");
  };

  const buildInquiryBody = () =>
    [
      `Name: ${name.trim() || "Not provided"}`,
      `Business / Event: ${business.trim() || "Not provided"}`,
      `Interested in: ${selectedService}`,
      ...(outdoorCity ? [`City: ${outdoorCity}`] : []),
      `Target timeline: ${timeline.trim() || "Flexible"}`,
      "",
      message.trim() || "I'd like to discuss an upcoming project."
    ].join("\n");

  const handleSendEmail = () => {
    if (!name.trim() || !message.trim()) {
      Alert.alert("Missing details", "Please enter your name and a quick note about your project.");
      return;
    }
    const subject = `Project inquiry${business.trim() ? ` — ${business.trim()}` : ""}`;
    const url = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildInquiryBody())}`;
    Linking.openURL(url).catch(() => Alert.alert("Email unavailable", `Email us directly at ${CONTACT.email}`));
  };

  const handleSendWhatsApp = () => {
    if (!name.trim() || !message.trim()) {
      Alert.alert("Missing details", "Please enter your name and a quick note about your project.");
      return;
    }
    const text = `Hi Kommercial Kings!\n\n${buildInquiryBody()}`;
    const appUrl = `whatsapp://send?phone=${CONTACT.whatsappNumber}&text=${encodeURIComponent(text)}`;
    const webUrl = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(text)}`;
    Linking.openURL(appUrl).catch(() =>
      Linking.openURL(webUrl).catch(() => Alert.alert("WhatsApp unavailable", `Message us at ${CONTACT.phonePrimary}`))
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      {/* Top Brand Bar */}
      <View style={styles.header}>
        <Image source={require("./assets/images/logo.png")} style={styles.logo} resizeMode="contain" />
        <Pressable style={styles.headerCta} onPress={() => Linking.openURL(`tel:+1${CONTACT.phonePrimary.replace(/-/g, "")}`)}>
          <Text style={styles.headerCtaText}>CALL NOW</Text>
        </Pressable>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activeTab === "home" && (
          <>
            <View style={styles.heroCard}>
              <Text style={styles.eyebrow}>ADVERTISING &amp; MEDIA SINCE 1996</Text>
              <Text style={styles.heroTitle}>
                MAKE A SCENE.{"\n"}
                <Text style={styles.pinkText}>MAKE IT MATTER.</Text>
              </Text>
              <Text style={styles.bodyText}>
                Radio and broadcast since 1996. Spots written, voiced, and cut for air from Miami, for New York, and for clients worldwide.
              </Text>
              <View style={styles.rowButtons}>
                <Pressable style={styles.primaryBtn} onPress={() => jumpToBook()}>
                  <Text style={styles.primaryBtnText}>START A PROJECT</Text>
                </Pressable>
                <Pressable style={styles.outlineBtn} onPress={() => setActiveTab("demos")}>
                  <Text style={styles.outlineBtnText}>HEAR DEMOS</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.statsGrid}>
              {STATS.map(item => (
                <View key={item.value} style={styles.statBox}>
                  <Text style={styles.statValue}>{item.value}</Text>
                  <Text style={styles.statLabel}>{item.label}</Text>
                </View>
              ))}
            </View>

            <Image source={require("./assets/images/package-flyer.jpg")} style={styles.flyer} resizeMode="contain" accessibilityLabel="Audio and video advertising package starting at $250" />
            <View style={styles.card}>
              <Text style={styles.cardTag}>{PACKAGE.kicker}</Text>
              <Text style={styles.cardTitle}>{PACKAGE.title}</Text>
              <Text style={styles.cardDesc}>
                {PACKAGE.tiers.map(tier => `${tier.length} ${tier.detail.toLowerCase()}`).join(". ")}. {PACKAGE.audience} Starting at {PACKAGE.price}.
              </Text>
              <Pressable style={styles.inlineLink} onPress={() => jumpToBook(PACKAGE.title)}>
                <Text style={styles.inlineLinkText}>BOOK THIS PACKAGE →</Text>
              </Pressable>
            </View>

            <Text style={styles.sectionEyebrow}>MEDIA AFFILIATES</Text>
            <View style={styles.affiliateRow}>
              {AFFILIATES.map(affiliate => (
                <Pressable key={affiliate.id} style={styles.affiliatePlate} onPress={() => Linking.openURL(affiliate.url)}>
                  <Image source={affiliate.image} style={styles.affiliateLogo} resizeMode="contain" accessibilityLabel={affiliate.name} />
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionEyebrow}>OUTDOOR · ANY CITY</Text>
            <View style={styles.card}>
              <Text style={styles.cardTag}>OUTFRONT</Text>
              <Text style={styles.cardTitle}>{OUTDOOR.title}</Text>
              <Text style={styles.cardDesc}>{OUTDOOR.lede}</Text>
              {OUTDOOR.formats.map(format => (
                <Text key={format.name} style={styles.cardDesc}>{format.name}. {format.detail}</Text>
              ))}
              <Text style={styles.cardDesc}>{OUTDOOR.note}</Text>
              <View style={styles.affiliateRow}>
                {OUTDOOR.cities.map(city => (
                  <Pressable key={city} style={styles.outlineBtn} onPress={() => bookOutdoor(city)}>
                    <Text style={styles.outlineBtnText}>{city.toUpperCase()}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <Text style={styles.sectionEyebrow}>WHAT WE DO</Text>
            <Text style={styles.sectionTitle}>
              YOUR STORY DESERVES <Text style={styles.pinkText}>A BIGGER STAGE.</Text>
            </Text>

            {SERVICES.map(service => (
              <View key={service.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTag}>{service.tag}</Text>
                  <Text style={styles.cardNum}>{service.number}</Text>
                </View>
                <Text style={styles.cardTitle}>{service.title}</Text>
                <Text style={styles.cardDesc}>{service.description}</Text>
                <Pressable style={styles.inlineLink} onPress={() => jumpToBook(service.title)}>
                  <Text style={styles.inlineLinkText}>INQUIRE ABOUT THIS →</Text>
                </Pressable>
              </View>
            ))}

            <View style={styles.viceCard}>
              <Text style={styles.eyebrow}>A KOMMERCIAL KINGS PROJECT</Text>
              <Text style={styles.sectionTitle}>
                MEET <Text style={styles.pinkText}>VICE CITY CONNECT.</Text>
              </Text>
              <Text style={styles.bodyText}>
                A mobile-first community guide to Miami meetups, gaming culture, nightlife, and local experiences.
              </Text>
              <Pressable style={styles.outlineBtn} onPress={() => Linking.openURL(CONTACT.viceCityUrl)}>
                <Text style={styles.outlineBtnText}>EXPLORE PREVIEW ↗</Text>
              </Pressable>
            </View>
          </>
        )}

        {activeTab === "demos" && (
          <>
            <Text style={styles.sectionEyebrow}>VOICEOVER &amp; RADIO DEMOS</Text>
            <Text style={styles.sectionTitle}>
              VOICES THAT COMMAND <Text style={styles.pinkText}>THE AIRWAVES.</Text>
            </Text>
            <Text style={styles.bodyText}>
              Tap play to hear full-production radio spots and high-energy event commercials produced by Kommercial Kings.
            </Text>

            {AUDIO_DEMOS.map(demo => {
              const isCurrent = playingId === demo.id;
              const currentSec = isCurrent ? playerStatus.currentTime || 0 : 0;
              const totalSec = isCurrent ? playerStatus.duration || 0 : 0;
              const progress = isCurrent && totalSec > 0 ? Math.min(100, (currentSec / totalSec) * 100) : 0;
              return (
                <View key={demo.id} style={[styles.card, isCurrent && styles.cardActive]}>
                  <View style={styles.cardHeader}>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{demo.badge}</Text>
                    </View>
                    <Text style={styles.durationText}>{demo.duration}</Text>
                  </View>
                  <Text style={styles.cardTitle}>{demo.title}</Text>
                  <Text style={styles.cardDesc}>{demo.description}</Text>

                  <View style={styles.playerRow}>
                    <Pressable style={styles.playBtn} onPress={() => handleToggleDemo(demo.id, demo.source)}>
                      <Text style={styles.playBtnText}>{isCurrent && playerStatus.playing ? "PAUSE" : "PLAY"}</Text>
                    </Pressable>
                    <View style={styles.progressWrap}>
                      <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: `${progress}%` }]} />
                      </View>
                      <Text style={styles.timeText}>
                        {isCurrent && totalSec > 0 ? `${formatSeconds(currentSec)} / ${formatSeconds(totalSec)}` : `0:00 / ${demo.duration}`}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}

            <Pressable style={styles.primaryBtn} onPress={() => jumpToBook("Voiceover Production")}>
              <Text style={styles.primaryBtnText}>BOOK A VOICEOVER SPOT →</Text>
            </Pressable>
          </>
        )}

        {activeTab === "promos" && (
          <>
            <Text style={styles.sectionEyebrow}>RECENT WORK</Text>
            <Text style={styles.sectionTitle}>
              PROMOS THAT BRING <Text style={styles.pinkText}>THE ENERGY.</Text>
            </Text>
            <Text style={styles.bodyText}>
              Tap any spot below to watch on the Kommercial Kings YouTube channel.
            </Text>

            {VIDEO_PROMOS.map(video => (
              <Pressable key={video.id} style={styles.videoCard} onPress={() => Linking.openURL(video.url)}>
                <Image source={{ uri: video.thumbnail }} style={styles.videoThumb} resizeMode="cover" />
                <View style={styles.videoBody}>
                  <Text style={styles.badgeText}>{video.sourceLabel} · {video.duration}</Text>
                  <Text style={styles.videoTitle}>{video.title}</Text>
                </View>
              </Pressable>
            ))}

            <View style={styles.pillWrap}>
              {SOCIALS.map(social => (
                <Pressable key={social.label} style={styles.pill} onPress={() => Linking.openURL(social.url)}>
                  <Text style={styles.pillText}>{social.label} ↗</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {activeTab === "book" && (
          <>
            <Text style={styles.sectionEyebrow}>LET'S TALK</Text>
            <Text style={styles.sectionTitle}>
              READY FOR YOUR <Text style={styles.pinkText}>CLOSE-UP?</Text>
            </Text>
            <Text style={styles.bodyText}>
              Send your project details straight to {CONTACT.email} or message us on WhatsApp at {CONTACT.phonePrimary}.
            </Text>

            <View style={styles.card}>
              <Text style={styles.inputLabel}>YOUR NAME *</Text>
              <TextInput
                style={styles.input}
                placeholder="Name"
                placeholderTextColor={COLORS.mutedDim}
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.inputLabel}>BUSINESS OR EVENT</Text>
              <TextInput
                style={styles.input}
                placeholder="Company, brand, or event"
                placeholderTextColor={COLORS.mutedDim}
                value={business}
                onChangeText={setBusiness}
              />

              <Text style={styles.inputLabel}>SERVICE</Text>
              <View style={styles.pillWrap}>
                {SERVICE_OPTIONS.map(option => {
                  const active = selectedService === option;
                  return (
                    <Pressable
                      key={option}
                      style={[styles.pill, active && styles.pillActive]}
                      onPress={() => setSelectedService(option)}
                    >
                      <Text style={[styles.pillText, active && styles.pillTextActive]}>{option}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.inputLabel}>TARGET TIMELINE</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Next month, ASAP"
                placeholderTextColor={COLORS.mutedDim}
                value={timeline}
                onChangeText={setTimeline}
              />

              <Text style={styles.inputLabel}>PROJECT DETAILS *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="What are you looking to make happen?"
                placeholderTextColor={COLORS.mutedDim}
                value={message}
                onChangeText={setMessage}
                multiline
              />

              <Pressable style={styles.primaryBtn} onPress={handleSendEmail}>
                <Text style={styles.primaryBtnText}>SEND VIA EMAIL</Text>
              </Pressable>
              <Pressable style={[styles.whatsappBtn, { marginTop: 10 }]} onPress={handleSendWhatsApp}>
                <Text style={styles.whatsappBtnText}>SEND VIA WHATSAPP ({CONTACT.phonePrimary})</Text>
              </Pressable>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>DIRECT LINES</Text>
              <Pressable style={styles.directRow} onPress={() => Linking.openURL(`tel:+19549313745`)}>
                <Text style={styles.directText}>Call {CONTACT.phonePrimary}</Text>
              </Pressable>
              <Pressable style={styles.directRow} onPress={() => Linking.openURL(`tel:+19549313923`)}>
                <Text style={styles.directText}>Call {CONTACT.phoneSecondary}</Text>
              </Pressable>
              <Pressable style={styles.directRow} onPress={() => Linking.openURL(CONTACT.website)}>
                <Text style={styles.directText}>kommercialkingsmedia.com</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      {/* Bottom Tab Bar */}
      <View style={styles.tabBar}>
        {(
          [
            { key: "home", label: "Home" },
            { key: "demos", label: "Demos" },
            { key: "promos", label: "Promos" },
            { key: "book", label: "Book" }
          ] as const
        ).map(tab => {
          const active = activeTab === tab.key;
          return (
            <Pressable key={tab.key} style={styles.tabBtn} onPress={() => setActiveTab(tab.key)}>
              <View style={[styles.tabDot, active && styles.tabDotActive]} />
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.ink },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    backgroundColor: COLORS.inkDeep
  },
  logo: { width: 155, height: 42 },
  flyer: { width: "100%", height: 360, marginBottom: 12, backgroundColor: "#000" },
  affiliateRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 18 },
  affiliatePlate: { backgroundColor: "#fff", borderWidth: 2, borderColor: "#ffe14a", padding: 8, minWidth: 140, height: 72, alignItems: "center", justifyContent: "center" },
  affiliateLogo: { width: 140, height: 52 },
  headerCta: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.cyan
  },
  headerCtaText: { color: COLORS.inkDeep, fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  scroll: { flex: 1 },
  scrollContent: { padding: 18, paddingBottom: 36, gap: 14 },
  heroCard: {
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.lineStrong,
    backgroundColor: COLORS.surfaceElevated,
    gap: 12
  },
  eyebrow: { color: COLORS.cyan, fontSize: 11, fontWeight: "800", letterSpacing: 1.5 },
  sectionEyebrow: { color: COLORS.cyan, fontSize: 11, fontWeight: "800", letterSpacing: 1.5, marginTop: 8 },
  heroTitle: { color: COLORS.paper, fontSize: 32, fontWeight: "900", lineHeight: 34, letterSpacing: 0.5 },
  sectionTitle: { color: COLORS.paper, fontSize: 24, fontWeight: "900", lineHeight: 28, marginBottom: 4 },
  pinkText: { color: COLORS.pink },
  bodyText: { color: COLORS.muted, fontSize: 14, lineHeight: 21 },
  rowButtons: { flexDirection: "row", gap: 10, marginTop: 4 },
  primaryBtn: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: COLORS.cyan,
    alignItems: "center"
  },
  primaryBtnText: { color: COLORS.inkDeep, fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  outlineBtn: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.pinkLine,
    backgroundColor: "rgba(255, 107, 214, 0.1)",
    alignItems: "center"
  },
  outlineBtnText: { color: COLORS.paper, fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  whatsappBtn: {
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.lineStrong,
    backgroundColor: "rgba(116, 255, 226, 0.12)",
    alignItems: "center"
  },
  whatsappBtnText: { color: COLORS.cyan, fontSize: 12, fontWeight: "800", letterSpacing: 0.8 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statBox: {
    width: "48%",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface
  },
  statValue: { color: COLORS.cyan, fontSize: 18, fontWeight: "900" },
  statLabel: { color: COLORS.muted, fontSize: 12, marginTop: 3 },
  card: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
    gap: 8
  },
  cardActive: { borderColor: COLORS.cyan, backgroundColor: COLORS.surfaceElevated },
  viceCard: {
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.pinkLine,
    backgroundColor: "#21142c",
    gap: 10,
    marginTop: 6
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTag: { color: COLORS.mutedDim, fontSize: 10, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase" },
  cardNum: { color: COLORS.mutedDim, fontSize: 13, fontWeight: "800" },
  cardTitle: { color: COLORS.paper, fontSize: 18, fontWeight: "800" },
  cardDesc: { color: COLORS.muted, fontSize: 13, lineHeight: 20 },
  inlineLink: { marginTop: 6 },
  inlineLinkText: { color: COLORS.cyan, fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.pinkLine,
    backgroundColor: "rgba(255, 107, 214, 0.12)"
  },
  badgeText: { color: COLORS.pink, fontSize: 10, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase" },
  durationText: { color: COLORS.cyan, fontSize: 13, fontWeight: "800" },
  playerRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 8 },
  playBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: COLORS.cyan,
    minWidth: 78,
    alignItems: "center"
  },
  playBtnText: { color: COLORS.inkDeep, fontSize: 11, fontWeight: "900", letterSpacing: 1 },
  progressWrap: { flex: 1, gap: 6 },
  progressTrack: { height: 6, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: COLORS.pink },
  timeText: { color: COLORS.mutedDim, fontSize: 11, fontWeight: "600" },
  videoCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
    overflow: "hidden"
  },
  videoThumb: { width: "100%", height: 185, backgroundColor: "#231c36" },
  videoBody: { padding: 14, gap: 6 },
  videoTitle: { color: COLORS.paper, fontSize: 15, fontWeight: "700", lineHeight: 21 },
  inputLabel: { color: COLORS.paper, fontSize: 10, fontWeight: "800", letterSpacing: 1.2, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    backgroundColor: COLORS.inkDeep,
    color: COLORS.paper,
    fontSize: 14
  },
  textArea: { minHeight: 92, textAlignVertical: "top", marginBottom: 6 },
  pillWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 4 },
  pill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.inkDeep
  },
  pillActive: { borderColor: COLORS.cyan, backgroundColor: "rgba(116, 255, 226, 0.14)" },
  pillText: { color: COLORS.muted, fontSize: 11, fontWeight: "700" },
  pillTextActive: { color: COLORS.cyan },
  directRow: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.07)" },
  directText: { color: COLORS.cyan, fontSize: 14, fontWeight: "700" },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    backgroundColor: COLORS.inkDeep,
    paddingVertical: 10,
    paddingBottom: 12
  },
  tabBtn: { flex: 1, alignItems: "center", gap: 4 },
  tabDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "transparent" },
  tabDotActive: { backgroundColor: COLORS.cyan },
  tabText: { color: COLORS.mutedDim, fontSize: 11, fontWeight: "700", letterSpacing: 0.6, textTransform: "uppercase" },
  tabTextActive: { color: COLORS.cyan }
});
