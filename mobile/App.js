import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const STORAGE_KEY = 'halletJobs';
const SERVICES = [
  '🔧 Usta',
  '🧹 Temizlik',
  '🚘 Araç bakım',
  '🛵 Kurye',
  '🚚 Nakliye',
  '⚡ Elektrikçi',
  '🚰 Tesisatçı',
  '🛠️ Montaj',
  '❄️ Klima',
];

function ActionButton({ children, onPress, secondary = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondaryButton,
        pressed && styles.pressedButton,
        style,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>
        {children}
      </Text>
    </Pressable>
  );
}

function Field({ style, ...props }) {
  return (
    <TextInput
      placeholderTextColor="#7b8b81"
      style={[styles.input, style]}
      {...props}
    />
  );
}

function OfferForm({ onSubmit }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');

  function submit() {
    const amount = Number(price.replace(',', '.'));
    if (!name.trim() || !Number.isFinite(amount) || amount <= 0) {
      setError('İşletme adı ve geçerli bir teklif tutarı girin.');
      return;
    }

    onSubmit(name.trim(), amount);
    setName('');
    setPrice('');
    setError('');
  }

  return (
    <View style={styles.form}>
      <Field
        accessibilityLabel="İşletme adı"
        onChangeText={setName}
        placeholder="İşletme adı"
        value={name}
      />
      <Field
        accessibilityLabel="Teklif tutarı TL"
        keyboardType="decimal-pad"
        onChangeText={setPrice}
        placeholder="Teklif tutarı TL"
        value={price}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <ActionButton onPress={submit} style={styles.fullButton}>
        Teklif gönder
      </ActionButton>
    </View>
  );
}

function JobSummary({ job }) {
  return (
    <>
      <Text style={styles.cardTitle}>{job.service}</Text>
      <Text style={styles.detailText}>{job.detail}</Text>
      <Text style={styles.metaText}>{job.district}</Text>
      <Text style={styles.metaText}>
        {job.date} · {job.time}
      </Text>
      <Text style={styles.statusText}>{job.status}</Text>
    </>
  );
}

export default function App() {
  const [screen, setScreen] = useState('home');
  const [selectedService, setSelectedService] = useState('');
  const [jobs, setJobs] = useState([]);
  const [district, setDistrict] = useState('');
  const [detail, setDetail] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [storageError, setStorageError] = useState('');
  const [storageLoaded, setStorageLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((storedJobs) => {
        if (!active || storedJobs === null) return;
        const parsedJobs = JSON.parse(storedJobs);
        if (!Array.isArray(parsedJobs)) {
          throw new Error('Stored job data must be an array.');
        }
        setJobs(parsedJobs);
      })
      .catch(() => {
        if (active) setStorageError('Kayıtlı işler yüklenemedi.');
      })
      .finally(() => {
        if (active) setStorageLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  async function saveJobs(nextJobs) {
    setJobs(nextJobs);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextJobs));
      setStorageError('');
    } catch {
      setStorageError('Değişiklikler cihaza kaydedilemedi.');
    }
  }

  function openRequest(service) {
    setSelectedService(service);
    setDistrict('');
    setDetail('');
    setDate('');
    setTime('');
    setScreen('request');
  }

  function createJob() {
    if (!district.trim() || !detail.trim() || !date.trim() || !time.trim()) {
      setStorageError('Lütfen tüm alanları doldurun.');
      return;
    }

    const newJob = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      service: selectedService,
      district: district.trim(),
      detail: detail.trim(),
      date: date.trim(),
      time: time.trim(),
      offers: [],
      status: 'Teklif bekliyor',
    };
    setStorageError('');
    saveJobs([...jobs, newJob]);
    setScreen('jobs');
  }

  function sendOffer(jobId, name, price) {
    const nextJobs = jobs.map((job) =>
      job.id === jobId
        ? {
            ...job,
            offers: [...job.offers, { name, price }],
            status: 'Teklif geldi',
          }
        : job,
    );
    saveJobs(nextJobs);
  }

  function acceptOffer(jobId, offer) {
    const nextJobs = jobs.map((job) =>
      job.id === jobId
        ? { ...job, accepted: offer, status: 'Randevu onaylandı' }
        : job,
    );
    saveJobs(nextJobs);
  }

  function completeJob(jobId) {
    const nextJobs = jobs.map((job) =>
      job.id === jobId ? { ...job, status: 'Tamamlandı' } : job,
    );
    saveJobs(nextJobs);
  }

  function renderHome() {
    return (
      <>
        <Text style={styles.heading}>Bugün neyi halledelim?</Text>
        <View style={styles.grid}>
          {SERVICES.map((service) => (
            <Pressable
              accessibilityRole="button"
              key={service}
              onPress={() => openRequest(service)}
              style={({ pressed }) => [
                styles.serviceCard,
                pressed && styles.pressedCard,
              ]}
            >
              <Text style={styles.serviceText}>{service}</Text>
            </Pressable>
          ))}
        </View>
        <ActionButton
          onPress={() => setScreen('jobs')}
          style={styles.fullButton}
        >
          İşlerim ve tekliflerim
        </ActionButton>
        <Text style={styles.caption}>HALLET demo sürümü</Text>
      </>
    );
  }

  function renderRequest() {
    return (
      <>
        <ActionButton
          onPress={() => setScreen('home')}
          secondary
          style={styles.backButton}
        >
          Hizmetlere dön
        </ActionButton>
        <View style={styles.panel}>
          <Text style={styles.heading}>{selectedService}</Text>
          <Field
            accessibilityLabel="Şehir / İlçe"
            onChangeText={setDistrict}
            placeholder="Şehir / İlçe"
            value={district}
          />
          <Field
            accessibilityLabel="Yapılacak işi anlat"
            multiline
            onChangeText={setDetail}
            placeholder="Yapılacak işi anlat"
            style={styles.multilineInput}
            textAlignVertical="top"
            value={detail}
          />
          <Text style={styles.fieldLabel}>Randevu tarihi</Text>
          <Field
            accessibilityLabel="Randevu tarihi"
            onChangeText={setDate}
            placeholder="YYYY-AA-GG"
            value={date}
          />
          <Field
            accessibilityLabel="Randevu saati"
            onChangeText={setTime}
            placeholder="Saat (ör. 14:30)"
            value={time}
          />
          <ActionButton onPress={createJob} style={styles.fullButton}>
            Fiyat teklifi iste
          </ActionButton>
        </View>
      </>
    );
  }

  function renderJobs() {
    return (
      <>
        <Text style={styles.heading}>İşlerim</Text>
        {jobs.length ? (
          jobs.map((job) => (
            <View key={job.id} style={styles.panel}>
              <JobSummary job={job} />
              {job.offers.map((offer, index) => (
                <View key={`${job.id}-${index}`} style={styles.offerRow}>
                  <Text style={styles.offerText}>
                    {offer.name} — {offer.price} TL
                  </Text>
                  {job.status === 'Teklif geldi' ? (
                    <ActionButton
                      onPress={() => acceptOffer(job.id, offer)}
                      secondary
                      style={styles.offerButton}
                    >
                      Teklifi kabul et
                    </ActionButton>
                  ) : null}
                </View>
              ))}
              {job.accepted ? (
                <Text style={styles.offerText}>
                  Onaylanan fiyat: {job.accepted.price} TL
                </Text>
              ) : null}
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Henüz talebin yok.</Text>
        )}
        <ActionButton onPress={() => setScreen('home')} secondary>
          Yeni hizmet seç
        </ActionButton>
      </>
    );
  }

  function renderProvider() {
    return (
      <>
        <Text style={styles.heading}>Hizmet sağlayıcı paneli</Text>
        {jobs.length ? (
          jobs.map((job) => (
            <View key={job.id} style={styles.panel}>
              <JobSummary job={job} />
              {['Teklif bekliyor', 'Teklif geldi'].includes(job.status) ? (
                <OfferForm
                  onSubmit={(name, price) => sendOffer(job.id, name, price)}
                />
              ) : job.status === 'Randevu onaylandı' ? (
                <ActionButton
                  onPress={() => completeJob(job.id)}
                  style={styles.fullButton}
                >
                  İşi tamamla
                </ActionButton>
              ) : null}
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Henüz hizmet talebi yok.</Text>
        )}
      </>
    );
  }

  let content;
  if (!storageLoaded) {
    content = <Text style={styles.emptyText}>Yükleniyor…</Text>;
  } else if (screen === 'request') content = renderRequest();
  else if (screen === 'jobs') content = renderJobs();
  else if (screen === 'provider') content = renderProvider();
  else content = renderHome();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" backgroundColor="#124535" />
      <View style={styles.header}>
        <Text style={styles.brand}>hallet.</Text>
        <Text style={styles.tagline}>Sen söyle, biz halledelim.</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.navigation}>
          <ActionButton
            onPress={() => setScreen('home')}
            style={styles.navButton}
          >
            Müşteri
          </ActionButton>
          <ActionButton
            onPress={() => setScreen('provider')}
            style={styles.navButton}
          >
            Hizmet sağlayıcı
          </ActionButton>
        </View>
        {storageError ? (
          <Text accessibilityRole="alert" style={styles.errorText}>
            {storageError}
          </Text>
        ) : null}
        {content}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f2f6f3',
  },
  header: {
    backgroundColor: '#124535',
    paddingHorizontal: 25,
    paddingVertical: 22,
  },
  brand: {
    color: '#ffffff',
    fontSize: 40,
    fontWeight: '700',
  },
  tagline: {
    color: '#ffffff',
    fontSize: 16,
    marginTop: 2,
  },
  content: {
    width: '100%',
    maxWidth: 650,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 32,
  },
  navigation: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  navButton: {
    flex: 1,
  },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#176b4c',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  secondaryButton: {
    backgroundColor: '#ffffff',
    borderColor: '#dce5df',
    borderWidth: 1,
  },
  secondaryButtonText: {
    color: '#124535',
  },
  pressedButton: {
    opacity: 0.78,
  },
  heading: {
    color: '#163e30',
    fontSize: 23,
    fontWeight: '700',
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  serviceCard: {
    flexBasis: '30%',
    flexGrow: 1,
    minWidth: 88,
    minHeight: 90,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dce5df',
    padding: 8,
    backgroundColor: '#ffffff',
  },
  pressedCard: {
    backgroundColor: '#e8f0eb',
  },
  serviceText: {
    color: '#124535',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  fullButton: {
    width: '100%',
    marginTop: 8,
  },
  caption: {
    color: '#68796e',
    fontSize: 13,
    marginTop: 14,
  },
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
  },
  input: {
    width: '100%',
    minHeight: 48,
    borderColor: '#ccd8d0',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
    marginVertical: 5,
    backgroundColor: '#ffffff',
    color: '#163e30',
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 100,
  },
  fieldLabel: {
    color: '#163e30',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  form: {
    marginTop: 12,
  },
  cardTitle: {
    color: '#163e30',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  detailText: {
    color: '#163e30',
    fontSize: 15,
    marginBottom: 8,
  },
  metaText: {
    color: '#68796e',
    fontSize: 14,
    marginBottom: 5,
  },
  statusText: {
    color: '#176b4c',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 6,
  },
  offerRow: {
    borderTopColor: '#e4ebe6',
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 12,
  },
  offerText: {
    color: '#163e30',
    fontSize: 15,
    marginVertical: 5,
  },
  offerButton: {
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  emptyText: {
    color: '#68796e',
    fontSize: 15,
    marginBottom: 16,
  },
  errorText: {
    color: '#a12b24',
    fontSize: 14,
    marginBottom: 8,
  },
});
