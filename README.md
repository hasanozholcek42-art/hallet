# hallet
HALLET - Sen söyle, biz halledelim.

## Mobil uygulama

Expo ve React Native ile hazırlanan iOS/Android uygulaması `mobile/` dizinindedir.

```sh
cd mobile
npm install
npm start
```

Expo terminalinden iOS Simulator veya Android Emulator seçilebilir; doğrudan
`npm run ios` ya da `npm run android` komutları da kullanılabilir. Mobil demo,
hizmet taleplerini ve teklifleri cihazda saklar. Web sürümü olan `index.html`
ayrı tutulmuştur.

### iPhone'da Expo Go ile test (GitHub Codespaces)

Bu proje Expo SDK 59 kullanır. iPhone App Store'daki güncel Expo Go da SDK 59
gerektirir; Expo Go ve uygulama SDK'sı eşleşmelidir. SDK sürümünü kontrol etmek
için `mobile/package.json` içindeki `expo` sürümüne bakın.

1. iPhone Safari'de [HALLET deposunu](https://github.com/hasanozholcek42-art/hallet)
   açın, **Code → Codespaces → Create codespace on main** seçin ve Codespace'in
   terminalinin hazır olmasını bekleyin.
2. Codespaces terminalinde uygulama dizinine geçip bağımlılıkları kurun:

   ```sh
   cd mobile
   npm ci
   ```

3. Tunnel modunda geliştirme sunucusunu başlatın:

   ```sh
   npm i -g @expo/ngrok
   npm run start:tunnel
   ```

   Terminalde görünen `exp://...` adresini kopyalayın. Expo Go bağlantısı
   Codespaces tüneli üzerinden kurulduğundan `8081` portunu ayrıca public olarak
   açmanız gerekmez. Tünel adresi herkese açık olduğundan başkalarıyla
   paylaşmayın.
4. iPhone'da App Store'dan **Expo Go**'yu açın; URL girme seçeneğine terminaldeki
   `exp://...` adresini yapıştırın. Codespace ve terminal çalışır durumda
   kalmalıdır; durdurulursa uygulama bağlantısı kesilir.

SDK ve bağımlılık uyumluluğunu doğrulamak için `mobile/` dizininde
`npx expo install --check` ve `npx expo-doctor` çalıştırın. Expo Go sürüm
uyumsuzluğu hakkında [Expo'nun resmi açıklamasına](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/)
ve [tunnel yönergelerine](https://docs.expo.dev/more/expo-cli/#tunneling) bakın.
