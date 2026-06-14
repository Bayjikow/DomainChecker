<script setup>
import { computed, ref, watch } from 'vue'
import { computeMlRisk, getLearningSnapshot, trainDeepLearningModel } from './mlModel'

const url = ref('')
const isChecking = ref(false)
const result = ref(null)
const reasons = ref([])
const showAlert = ref(false)
const checks = ref([])
const language = ref('ru')
const detectedBrand = ref(null)
const expectedDomain = ref('')
const normalizedInput = ref('')
const normalizedProtocol = ref('')
const mlScore = ref(null)
const learningStats = ref(getLearningSnapshot())

const i18n = {
  en: {
    eyebrow: 'Academic Demo',
    title: 'Phishing Website Detection Portal',
    subtitle: 'A visual dashboard that simulates how a deep learning system flags risky websites and adapts after each URL check.',
    tagTech: 'Vue 3 + PrimeVue',
    tagOffline: 'Offline Heuristics',
    tagDeterministic: 'Deterministic Checks',
    checkTitle: 'Check a Website',
    urlLabel: 'Website URL',
    urlPlaceholder: 'https://example.com',
    buttonCheck: 'Check website',
    resultTitle: 'Result Summary',
    probability: 'probability',
    note: 'Scores are computed locally from offline heuristics and adaptive self-learning.',
    mlTitle: 'Deep learning risk score',
    mlProbability: 'model probability',
    mlNote: 'Adaptive deep learning-based URL risk analysis',
    mlBadgeLow: 'Low deep learning risk',
    mlBadgeMedium: 'Medium deep learning risk',
    mlBadgeHigh: 'High deep learning risk',
    learningTitle: 'Self-learning status',
    learningCount: 'URLs learned',
    learningAdaptation: 'adaptation level',
    learningAverage: 'recent average risk',
    reasonsTitle: 'Key observations',
    tipsTitle: 'How to avoid phishing',
    alertTitle: 'Link analysis details',
    alertDomainLabel: 'Checked domain',
    alertProtocolLabel: 'Protocol',
    alertStatusLabel: 'Risk status',
    alertExpectedLabel: 'Expected domain',
    alertReasonsLabel: 'Observations',
    alertChecksLabel: 'Link checks',
    alertTipsLabel: 'How to protect your data',
    alertClose: 'Close',
    statusSafe: 'Safe',
    statusPhishing: 'Phishing',
    statusSuspicious: 'Suspicious',
    langLabel: 'Lang',
    sslCheck: 'SSL certificate / HTTPS',
    sslPass: 'The link uses HTTPS, which is the minimum safe transport requirement.',
    sslFail: 'The link does not use HTTPS, so data can be intercepted or replaced.',
    hostCheck: 'Domain structure',
    hostPass: 'The domain structure looks normal: no excess nesting or obvious masking.',
    hostWarn: 'The domain structure contains uncommon patterns often used to disguise pages.',
    brandCheck: 'Brand imitation',
    brandPass: 'No obvious typosquatting or fake brand naming was detected.',
    brandFail: 'The domain name looks similar to a well-known brand and may imitate it.',
    symbolsCheck: 'Suspicious symbols',
    symbolsPass: 'No dangerous URL patterns such as @, IP-only host, or excessive encoding were found.',
    symbolsWarn: 'The URL contains symbols or formatting patterns often used in phishing campaigns.',
    mlCheck: 'Deep learning model',
    mlPass: 'The adaptive local model estimates a low phishing probability for this URL.',
    mlWarn: 'The adaptive local model sees a moderate phishing probability and recommends caution.',
    mlFail: 'The adaptive local model estimates a high phishing probability for this URL.',
    verdictCheck: 'Final risk assessment',
    verdictSafe: 'The link passed the main local checks, but this is not a guarantee of safety.',
    verdictSuspicious: 'The link triggered several suspicious signals and should be treated carefully.',
    verdictPhishing: 'The link triggered strong phishing indicators and should not be trusted.',
    checkPass: 'PASS',
    checkWarn: 'WARN',
    checkFail: 'FAIL',
    tips: [
      'Check the URL carefully for extra letters or strange domains.',
      'Avoid entering passwords on sites reached from random links.',
      'Look for HTTPS and a valid certificate before submitting data.',
      'Use a password manager to spot fake domains.'
    ]
  },
  ru: {
    eyebrow: 'Академическая демо-версия',
    title: 'Портал обнаружения фишинговых сайтов',
    subtitle: 'Визуальная панель, которая имитирует работу модели, выявляющей рискованные сайты и адаптирующейся после каждой проверки URL.',
    tagTech: 'Vue 3 + PrimeVue',
    tagOffline: 'Оффлайн-эвристики',
    tagDeterministic: 'Детерминированные проверки',
    checkTitle: 'Проверка сайта',
    urlLabel: 'URL сайта',
    urlPlaceholder: 'https://example.com',
    buttonCheck: 'Проверить сайт',
    resultTitle: 'Итог',
    probability: 'вероятность',
    note: 'Оценка вычисляется локально на основе оффлайн-эвристик и адаптивного самообучения.',
    mlTitle: 'Оценка риска Deep Learning',
    mlProbability: 'вероятность модели',
    mlNote: 'Адаптивный анализ риска URL на основе Deep Learning',
    mlBadgeLow: 'Низкий риск Deep Learning',
    mlBadgeMedium: 'Средний риск Deep Learning',
    mlBadgeHigh: 'Высокий риск Deep Learning',
    learningTitle: 'Статус самообучения',
    learningCount: 'Изучено URL',
    learningAdaptation: 'уровень адаптации',
    learningAverage: 'средний недавний риск',
    reasonsTitle: 'Ключевые наблюдения',
    tipsTitle: 'Как избежать фишинга',
    alertTitle: 'Детальный анализ ссылки',
    alertDomainLabel: 'Проверенный домен',
    alertProtocolLabel: 'Протокол',
    alertStatusLabel: 'Статус риска',
    alertExpectedLabel: 'Ожидаемый домен',
    alertReasonsLabel: 'Наблюдения',
    alertChecksLabel: 'Проверки ссылки',
    alertTipsLabel: 'Как защитить данные',
    alertClose: 'Закрыть',
    statusSafe: 'Безопасно',
    statusPhishing: 'Фишинг',
    statusSuspicious: 'Подозрительно',
    langLabel: 'Язык',
    sslCheck: 'SSL-сертификат / HTTPS',
    sslPass: 'Ссылка использует HTTPS, это минимальное требование безопасной передачи данных.',
    sslFail: 'Ссылка не использует HTTPS, данные могут быть перехвачены или подменены.',
    hostCheck: 'Структура домена',
    hostPass: 'Структура домена выглядит нормально: без лишней вложенности и маскировки.',
    hostWarn: 'В структуре домена есть необычные признаки, которые часто используют для маскировки.',
    brandCheck: 'Имитация бренда',
    brandPass: 'Явных признаков тайпсквоттинга или подделки названия бренда не найдено.',
    brandFail: 'Имя домена похоже на известный бренд и может имитировать его.',
    symbolsCheck: 'Подозрительные символы',
    symbolsPass: 'Не найдено опасных шаблонов URL: @, IP-адрес вместо домена или чрезмерного кодирования.',
    symbolsWarn: 'В URL есть символы или форматирование, часто используемые во фишинговых ссылках.',
    mlCheck: 'Модель глубокого обучения',
    mlPass: 'Адаптивная локальная модель оценивает вероятность фишинга для этого URL как низкую.',
    mlWarn: 'Адаптивная локальная модель видит умеренную вероятность фишинга и рекомендует осторожность.',
    mlFail: 'Адаптивная локальная модель оценивает вероятность фишинга для этого URL как высокую.',
    verdictCheck: 'Итоговая оценка риска',
    verdictSafe: 'Ссылка прошла основные локальные проверки, но это не гарантирует абсолютную безопасность.',
    verdictSuspicious: 'Ссылка вызвала несколько подозрительных сигналов, с ней нужно быть осторожной.',
    verdictPhishing: 'Ссылка содержит сильные признаки фишинга и не должна считаться доверенной.',
    checkPass: 'ПРОЙДЕНО',
    checkWarn: 'ВНИМАНИЕ',
    checkFail: 'ОШИБКА',
    tips: [
      'Внимательно проверяйте URL на лишние буквы или странные домены.',
      'Не вводите пароли на сайтах, открытых по случайным ссылкам.',
      'Ищите HTTPS и действующий сертификат перед вводом данных.',
      'Используйте менеджер паролей, чтобы замечать поддельные домены.'
    ]
  },
  tk: {
    eyebrow: 'Akademiki demo',
    title: 'Fişing websaýtlary anyklamak portaly',
    subtitle: 'Riskli websaýtlary belläp görkezýän we her URL barlagyndan soň uýgunlaşýan ulgamyň işleýşini görkezýän wizual panel.',
    tagTech: 'Vue 3 + PrimeVue',
    tagOffline: 'Offlaýn ewristikalar',
    tagDeterministic: 'Deterministik barlaglar',
    checkTitle: 'Websaýty barla',
    urlLabel: 'Websaýt URL-i',
    urlPlaceholder: 'https://example.com',
    buttonCheck: 'Websaýty barla',
    resultTitle: 'Netije',
    probability: 'ähtimallyk',
    note: 'Bahalar offlaýn ewristikalar we adaptasiýaly öz-özüni öwretmek arkaly ýerli görnüşde hasaplanýar.',
    mlTitle: 'Deep Learning töwekgelçilik bahasy',
    mlProbability: 'model ähtimallygy',
    mlNote: 'Adaptasiýaly Deep Learning esasynda URL töwekgelçilik seljermesi',
    mlBadgeLow: 'Pes Deep Learning töwekgelçiligi',
    mlBadgeMedium: 'Orta Deep Learning töwekgelçiligi',
    mlBadgeHigh: 'Ýokary Deep Learning töwekgelçiligi',
    learningTitle: 'Öz-özüni öwretmek ýagdaýy',
    learningCount: 'Öwrenilen URL',
    learningAdaptation: 'uýgunlaşma derejesi',
    learningAverage: 'soňky ortaça töwekgelçilik',
    reasonsTitle: 'Esasy synlar',
    tipsTitle: 'Fişingden nädip gaça durmaly',
    alertTitle: 'Baglanyşygyň jikme-jik seljermesi',
    alertDomainLabel: 'Barlanan domen',
    alertProtocolLabel: 'Protokol',
    alertStatusLabel: 'Töwekgelçilik ýagdaýy',
    alertExpectedLabel: 'Garaşylýan domen',
    alertReasonsLabel: 'Synlar',
    alertChecksLabel: 'Baglanyşyk barlaglary',
    alertTipsLabel: 'Maglumatlary nädip goramaly',
    alertClose: 'Ýap',
    statusSafe: 'Howpsuz',
    statusPhishing: 'Fişing',
    statusSuspicious: 'Şübheli',
    langLabel: 'Dil',
    sslCheck: 'SSL şahadatnamasy / HTTPS',
    sslPass: 'Baglanyşyk HTTPS ulanýar, bu maglumat geçirişiniň iň pes howpsuzlyk talaby.',
    sslFail: 'Baglanyşyk HTTPS ulanmaýar, maglumatlar saklanyp ýa-da üýtgedilip bilner.',
    hostCheck: 'Domen gurluşy',
    hostPass: 'Domen gurluşy kadaly görünýär: artykmaç gatlaklar ýa-da gizleme alamatlary ýok.',
    hostWarn: 'Domen gurluşynda galp sahypalary gizlemekde ulanylýan adaty bolmadyk alamatlar bar.',
    brandCheck: 'Brendi gaýtalamak',
    brandPass: 'Taýpskwotting ýa-da galp brend ady ýaly açyk alamat tapylmady.',
    brandFail: 'Domen ady belli bir brende meňzeýär we ony galplaşdyrýar bolup biler.',
    symbolsCheck: 'Şübheli nyşanlar',
    symbolsPass: '@, diňe IP host ýa-da aşa kodlanan URL ýaly howply gurluş tapylmady.',
    symbolsWarn: 'URL-de fişing kampaniýalarynda köp duşýan nyşanlar ýa-da format bar.',
    mlCheck: 'Çuňňur öwreniş modeli',
    mlPass: 'Adaptasiýaly ýerli model bu URL üçin fişing ähtimallygyny pes diýip bahalandyrýar.',
    mlWarn: 'Adaptasiýaly ýerli model ortaça fişing ähtimallygyny görýär we seresaplygy maslahat berýär.',
    mlFail: 'Adaptasiýaly ýerli model bu URL üçin fişing ähtimallygyny ýokary diýip bahalandyrýar.',
    verdictCheck: 'Jemleýji töwekgelçilik bahasy',
    verdictSafe: 'Baglanyşyk esasy ýerli barlaglardan geçdi, emma bu doly howpsuzlygy kepillendirmeýär.',
    verdictSuspicious: 'Baglanyşyk birnäçe şübheli signallary görkezdi, seresap bolmaly.',
    verdictPhishing: 'Baglanyşykda fişingiň güýçli alamatlary bar we oňa ynanmaly däl.',
    checkPass: 'GEÇDI',
    checkWarn: 'DUÝDURYŞ',
    checkFail: 'ŞOWSUZ',
    tips: [
      'URL-leri artyk harplar ýa-da geň domenler üçin seresap barlaň.',
      'Tötänleýin baglanyşykdan açylan sahypalarda parol girizmäň.',
      'Maglumat goýmazdan öň HTTPS we dogry sertifikaty gözläň.',
      'Galp domenleri tanamak üçin parol menejerini ulanyň.'
    ]
  }
}

const t = computed(() => i18n[language.value])

const brandList = [
  'google',
  'facebook',
  'instagram',
  'apple',
  'microsoft',
  'amazon',
  'paypal',
  'netflix',
  'linkedin',
  'yahoo',
  'twitter',
  'x',
  'tiktok',
  'github',
  'dropbox',
  'adobe',
  'icloud',
  'whatsapp',
  'telegram',
  'discord',
  'steam',
  'spotify',
  'reddit'
]

const trustedDomains = new Set([
  'google.com',
  'gmail.com',
  'youtube.com',
  'facebook.com',
  'instagram.com',
  'apple.com',
  'icloud.com',
  'microsoft.com',
  'live.com',
  'outlook.com',
  'office.com',
  'amazon.com',
  'amazonaws.com',
  'paypal.com',
  'netflix.com',
  'linkedin.com',
  'yahoo.com',
  'twitter.com',
  'x.com',
  'tiktok.com',
  'github.com',
  'gitlab.com',
  'bitbucket.org',
  'dropbox.com',
  'adobe.com',
  'whatsapp.com',
  'telegram.org',
  'discord.com',
  'steamcommunity.com',
  'steampowered.com',
  'spotify.com',
  'reddit.com'
])

const suspiciousTlds = ['zip', 'mov', 'top', 'xyz', 'icu', 'online', 'cam']

const normalizeHost = (host) =>
  host
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/[^a-z0-9.-]/g, '')

const getCheckSeverity = (status) => {
  if (status === 'pass') return 'success'
  if (status === 'warn') return 'warning'
  return 'danger'
}

const getDomainPillClass = () => {
  if (!result.value) return 'neutral'
  if (result.value.severity === 'success') return 'safe'
  if (result.value.severity === 'warning') return 'warning'
  return 'danger'
}

const getMlSeverity = (label) => {
  if (label === 'low') return 'success'
  if (label === 'medium') return 'warning'
  return 'danger'
}

const getMlBadgeLabel = (label) => {
  if (label === 'low') return t.value.mlBadgeLow
  if (label === 'medium') return t.value.mlBadgeMedium
  return t.value.mlBadgeHigh
}

const getCheckStatusLabel = (status) => {
  if (status === 'pass') return t.value.checkPass
  if (status === 'warn') return t.value.checkWarn
  return t.value.checkFail
}

const getCheckTagClass = (status) => {
  if (status === 'pass') return 'status-tag status-tag-pass'
  if (status === 'warn') return 'status-tag status-tag-warn'
  return 'status-tag status-tag-fail'
}

const toUrl = (input) => {
  const trimmed = input.trim()
  if (!trimmed) return null
  try {
    return new URL(trimmed)
  } catch {
    try {
      return new URL(`https://${trimmed}`)
    } catch {
      return null
    }
  }
}

const levenshtein = (a, b) => {
  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      )
    }
  }
  return dp[m][n]
}

const scoreDomain = (host) => {
  const hostParts = host.split('.').filter(Boolean)
  const tld = hostParts.at(-1) || ''
  const sld = hostParts.at(-2) || ''
  const subdomain = hostParts.slice(0, -2).join('.')
  const findings = []
  let score = 0
  let guessedBrand = null
  let expected = ''

  const rootDomain = [sld, tld].filter(Boolean).join('.')
  if (trustedDomains.has(rootDomain)) {
    if (language.value === 'ru') findings.push('Домен совпадает с доверенным адресом из локального списка.')
    if (language.value === 'tk') findings.push('Domen ýerli ynam sanawyndaky salgy bilen gabat gelýär.')
    if (language.value === 'en') findings.push('Domain matches a trusted address from the local allowlist.')
    return { score: 5, findings, guessedBrand, expected }
  }

  if (hostParts.length >= 4) {
    score += 12
    if (language.value === 'ru') {
      findings.push('Каскад поддоменов может скрывать поддельную страницу входа.')
    }
    if (language.value === 'tk') {
      findings.push('Köp poddomenler galp giriş sahypasyny gizläp biler.')
    }
    if (language.value === 'en') {
      findings.push('Multiple subdomains can be used to hide a fake login page.')
    }
  }

  if (suspiciousTlds.includes(tld)) {
    score += 18
    if (language.value === 'ru') {
      findings.push(`Домен верхнего уровня .${tld} часто используется в фишинге.`)
    }
    if (language.value === 'tk') {
      findings.push(`.${tld} ýokary derejeli domen köplenç fişingde ulanylýar.`)
    }
    if (language.value === 'en') {
      findings.push(`Top-level domain .${tld} is often abused in phishing.`)
    }
  }

  if (/-/.test(sld)) {
    score += 10
    if (language.value === 'ru') {
      findings.push('Домены с дефисами часто используются для имитации брендов.')
    }
    if (language.value === 'tk') {
      findings.push('Defisli domenler köplenç brendleri gaýtalamak üçin ulanylýar.')
    }
    if (language.value === 'en') {
      findings.push('Hyphenated domains are commonly used to mimic brands.')
    }
  }

  if (/[0-9]/.test(sld)) {
    score += 10
    if (language.value === 'ru') {
      findings.push('Цифры в домене могут указывать на тайпсквоттинг.')
    }
    if (language.value === 'tk') {
      findings.push('Domeniň içinde sanlaryň bolmagy ýalňyş ýazylan domeni görkezýär.')
    }
    if (language.value === 'en') {
      findings.push('Digits inside the domain can indicate typosquatting.')
    }
  }

  for (const brand of brandList) {
    const dist = levenshtein(sld, brand)
    if (dist === 1 && sld !== brand) {
      score += 35
      guessedBrand = brand
      expected = `${brand}.com`
      if (language.value === 'ru') {
        findings.push(`Похоже на опечатку бренда ${brand}.`)
      }
      if (language.value === 'tk') {
        findings.push(`${brand} brendiniň ýalňyş ýazylan görnüşine meňzeýär.`)
      }
      if (language.value === 'en') {
        findings.push(`Looks like a typo of the ${brand} brand.`)
      }
      break
    }
    if (dist === 2 && sld.length >= 6) {
      score += 20
      guessedBrand = brand
      expected = `${brand}.com`
      if (language.value === 'ru') {
        findings.push(`Домен близок к названию бренда ${brand}.`)
      }
      if (language.value === 'tk') {
        findings.push(`${brand} brendiniň adyna gaty meňzeýär.`)
      }
      if (language.value === 'en') {
        findings.push(`Close to the ${brand} brand name.`)
      }
      break
    }
  }

  if (subdomain && brandList.some((brand) => subdomain.includes(brand))) {
    score += 20
    if (language.value === 'ru') {
      findings.push('Название бренда находится в поддомене, а не в основном домене.')
    }
    if (language.value === 'tk') {
      findings.push('Brendiň ady esasy domende däl-de, poddomende ýerleşýär.')
    }
    if (language.value === 'en') {
      findings.push('Brand name appears in subdomain, not the main domain.')
    }
  }

  if (score === 0) {
    if (language.value === 'ru') findings.push('Явных признаков фишинга не обнаружено.')
    if (language.value === 'tk') findings.push('Açyk fişing alamatlary tapylmady.')
    if (language.value === 'en') findings.push('No obvious phishing heuristics were detected.')
  }

  return { score, findings, guessedBrand, expected }
}

const computeOutcome = () => {
  const parsed = toUrl(url.value)
  if (!parsed) return

  const host = normalizeHost(parsed.hostname)
  const { score, findings, guessedBrand, expected } = scoreDomain(host)
  const probability = Math.min(95, Math.max(5, score))
  const hasHttps = parsed.protocol === 'https:'
  const hasIpHost = /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
  const hasAtSymbol = parsed.href.includes('@')
  const hasEncoded = /%[0-9A-Fa-f]{2}/.test(parsed.href)
  const hasLongUrl = parsed.href.length > 120
  const hostParts = host.split('.').filter(Boolean)
  const hostDepth = hostParts.length
  const tld = hostParts.at(-1) || ''
  const sld = hostParts.at(-2) || ''
  const hostLooksOdd =
    hostDepth >= 4 || /-/.test(sld) || /[0-9]/.test(sld) || suspiciousTlds.includes(tld)
  const brandLooksFake = Boolean(guessedBrand)
  const symbolWarning = hasIpHost || hasAtSymbol || hasEncoded || hasLongUrl
  const brandInSubdomain = hostParts.slice(0, -2).join('.')
  const features = {
    usesHttps: hasHttps ? 1 : 0,
    trustedDomain: trustedDomains.has([sld, tld].filter(Boolean).join('.')) ? 1 : 0,
    suspiciousTld: suspiciousTlds.includes(tld) ? 1 : 0,
    manySubdomains: hostDepth >= 4 ? 1 : 0,
    hasHyphen: /-/.test(sld) ? 1 : 0,
    hasDigits: /[0-9]/.test(sld) ? 1 : 0,
    looksLikeBrandTyposquat: brandLooksFake ? 1 : 0,
    brandInSubdomain: brandList.some((brand) => brandInSubdomain.includes(brand)) ? 1 : 0,
    hasIpHost: hasIpHost ? 1 : 0,
    hasAtSymbol: hasAtSymbol ? 1 : 0,
    hasEncodedChars: hasEncoded ? 1 : 0,
    longUrl: hasLongUrl ? 1 : 0
  }
  const mlRisk = computeMlRisk(features)

  let status = 'safe'
  if (probability >= 65) status = 'phishing'
  else if (probability >= 35) status = 'suspicious'

  const detailedChecks = [
    {
      key: 'ssl',
      label: t.value.sslCheck,
      status: hasHttps ? 'pass' : 'fail',
      detail: hasHttps ? t.value.sslPass : t.value.sslFail
    },
    {
      key: 'host',
      label: t.value.hostCheck,
      status: hostLooksOdd ? 'warn' : 'pass',
      detail: hostLooksOdd ? t.value.hostWarn : t.value.hostPass
    },
    {
      key: 'brand',
      label: t.value.brandCheck,
      status: brandLooksFake ? 'fail' : 'pass',
      detail: brandLooksFake ? t.value.brandFail : t.value.brandPass
    },
    {
      key: 'symbols',
      label: t.value.symbolsCheck,
      status: symbolWarning ? 'warn' : 'pass',
      detail: symbolWarning ? t.value.symbolsWarn : t.value.symbolsPass
    },
    {
      key: 'ml',
      label: t.value.mlCheck,
      status: mlRisk.label === 'low' ? 'pass' : mlRisk.label === 'medium' ? 'warn' : 'fail',
      detail:
        mlRisk.label === 'low'
          ? t.value.mlPass
          : mlRisk.label === 'medium'
            ? t.value.mlWarn
            : t.value.mlFail
    },
    {
      key: 'verdict',
      label: t.value.verdictCheck,
      status: status === 'safe' ? 'pass' : status === 'suspicious' ? 'warn' : 'fail',
      detail:
        status === 'safe'
          ? t.value.verdictSafe
          : status === 'suspicious'
            ? t.value.verdictSuspicious
            : t.value.verdictPhishing
    }
  ]

  const isSafe = status === 'safe'
  return {
    probability,
    isSafe,
    findings,
    guessedBrand,
    expected,
    host,
    status,
    protocol: parsed.protocol.replace(':', '').toUpperCase(),
    features,
    mlRisk,
    detailedChecks
  }
}

const applyOutcome = (outcome, { openAlert } = { openAlert: false }) => {
  if (!outcome) return
  result.value = {
    label:
      outcome.status === 'safe'
        ? t.value.statusSafe
        : outcome.status === 'suspicious'
          ? t.value.statusSuspicious
          : t.value.statusPhishing,
    severity:
      outcome.status === 'safe'
        ? 'success'
        : outcome.status === 'suspicious'
          ? 'warning'
          : 'danger',
    probability: outcome.probability
  }
  reasons.value = outcome.findings
  checks.value = outcome.detailedChecks
  detectedBrand.value = outcome.guessedBrand
  expectedDomain.value = outcome.expected
  normalizedInput.value = outcome.host
  normalizedProtocol.value = outcome.protocol
  mlScore.value = outcome.mlRisk
  learningStats.value = outcome.mlRisk.learning
  if (openAlert) showAlert.value = true
}

const checkWebsite = () => {
  const outcome = computeOutcome()
  if (!outcome) return
  isChecking.value = true
  setTimeout(() => {
    trainDeepLearningModel(outcome.features, outcome.probability)
    const refreshedOutcome = computeOutcome()
    applyOutcome(refreshedOutcome, { openAlert: true })
    isChecking.value = false
  }, 300)
}

watch(language, () => {
  if (!result.value && reasons.value.length === 0) return
  const outcome = computeOutcome()
  applyOutcome(outcome, { openAlert: false })
})
</script>

<template>
  <div class="page">
    <header class="hero">
      <div class="hero-top">
        <p class="eyebrow">{{ t.eyebrow }}</p>
        <div class="lang-switch" role="tablist" aria-label="Language switcher">
          <button
            type="button"
            class="lang-chip"
            :class="{ active: language === 'en' }"
            @click="language = 'en'"
          >
            English
          </button>
          <button
            type="button"
            class="lang-chip"
            :class="{ active: language === 'ru' }"
            @click="language = 'ru'"
          >
            Русский
          </button>
          <button
            type="button"
            class="lang-chip"
            :class="{ active: language === 'tk' }"
            @click="language = 'tk'"
          >
            Türkmençe
          </button>
        </div>
      </div>
      <h1>{{ t.title }}</h1>
      <p class="subtitle">
        {{ t.subtitle }}
      </p>
      <div class="hero-tags">
        <Tag severity="info" :value="t.tagTech" />
        <Tag severity="success" :value="t.tagOffline" />
        <Tag severity="warning" :value="t.tagDeterministic" />
      </div>
    </header>

    <Card class="panel">
      <template #title>{{ t.checkTitle }}</template>
      <template #content>
        <div class="form-row">
          <div class="field">
            <label class="label" for="url-input">{{ t.urlLabel }}</label>
            <InputText
              id="url-input"
              v-model="url"
              :placeholder="t.urlPlaceholder"
              class="input"
            />
          </div>
          <Button
            :label="t.buttonCheck"
            icon="pi pi-search"
            :loading="isChecking"
            @click="checkWebsite"
          />
        </div>
      </template>
    </Card>

    <div class="grid">
      <Card v-if="result" class="panel result">
        <template #title>{{ t.resultTitle }}</template>
        <template #content>
          <div class="result-header">
            <Tag :severity="result.severity" :value="result.label" />
            <span class="probability">{{ result.probability }}% {{ t.probability }}</span>
          </div>
          <ProgressBar :value="result.probability" :showValue="false" />
          <p class="note">{{ t.note }}</p>
        </template>
      </Card>

      <Card v-if="mlScore" class="panel ml-panel">
        <template #title>{{ t.mlTitle }}</template>
        <template #content>
          <div class="result-header">
            <Tag :severity="getMlSeverity(mlScore.label)" :value="getMlBadgeLabel(mlScore.label)" />
            <span class="probability">{{ mlScore.probability }}% {{ t.mlProbability }}</span>
          </div>
          <ProgressBar :value="mlScore.probability" :showValue="false" />
          <p class="note">{{ t.mlNote }}</p>
        </template>
      </Card>

      <Card v-if="mlScore" class="panel learning-panel">
        <template #title>{{ t.learningTitle }}</template>
        <template #content>
          <div class="learning-stats">
            <div class="learning-stat">
              <span class="learning-label">{{ t.learningCount }}</span>
              <strong>{{ learningStats.trainingCount }}</strong>
            </div>
            <div class="learning-stat">
              <span class="learning-label">{{ t.learningAdaptation }}</span>
              <strong>{{ learningStats.adaptation }}%</strong>
            </div>
            <div class="learning-stat">
              <span class="learning-label">{{ t.learningAverage }}</span>
              <strong>{{ learningStats.recentAverage }}%</strong>
            </div>
          </div>
        </template>
      </Card>

      <Card class="panel reasons">
        <template #title>{{ t.reasonsTitle }}</template>
        <template #content>
          <ul class="list">
            <li v-for="reason in reasons" :key="reason">
              <i class="pi pi-exclamation-triangle"></i>
              <span>{{ reason }}</span>
            </li>
          </ul>
        </template>
      </Card>
    </div>

    <Card class="panel tips">
      <template #title>{{ t.tipsTitle }}</template>
      <template #content>
        <div class="tips-grid">
          <div v-for="tip in t.tips" :key="tip" class="tip-item">
            <i class="pi pi-shield"></i>
            <span>{{ tip }}</span>
          </div>
        </div>
      </template>
    </Card>

    <Dialog v-model:visible="showAlert" modal :header="t.alertTitle" class="phishing-dialog">
      <div class="dialog-block">
        <span class="dialog-label">{{ t.alertDomainLabel }}</span>
        <div class="domain-pill" :class="getDomainPillClass()">{{ normalizedInput || '-' }}</div>
      </div>
      <div class="dialog-meta">
        <div class="meta-chip">
          <span class="dialog-label">{{ t.alertProtocolLabel }}</span>
          <strong>{{ normalizedProtocol || '-' }}</strong>
        </div>
        <div class="meta-chip">
          <span class="dialog-label">{{ t.alertStatusLabel }}</span>
          <Tag v-if="result" :severity="result.severity" :value="result.label" />
        </div>
      </div>
      <div class="dialog-block" v-if="expectedDomain">
        <span class="dialog-label">{{ t.alertExpectedLabel }}</span>
        <div class="domain-pill safe">{{ expectedDomain }}</div>
      </div>
      <div class="dialog-block" v-if="checks.length">
        <span class="dialog-label">{{ t.alertChecksLabel }}</span>
        <div class="check-list">
          <div v-for="check in checks" :key="check.key" class="check-item">
            <div class="check-head">
              <span class="check-title">{{ check.label }}</span>
              <Tag
                :severity="getCheckSeverity(check.status)"
                :value="getCheckStatusLabel(check.status)"
                :class="getCheckTagClass(check.status)"
              />
            </div>
            <p class="check-detail">{{ check.detail }}</p>
          </div>
        </div>
      </div>
      <div class="dialog-block" v-if="reasons.length">
        <span class="dialog-label">{{ t.alertReasonsLabel }}</span>
        <ul class="dialog-list">
          <li v-for="reason in reasons" :key="reason">{{ reason }}</li>
        </ul>
      </div>
      <div class="dialog-block">
        <span class="dialog-label">{{ t.alertTipsLabel }}</span>
        <ul class="dialog-list">
          <li v-for="tip in t.tips" :key="tip">{{ tip }}</li>
        </ul>
      </div>
      <template #footer>
        <Button :label="t.alertClose" @click="showAlert = false" />
      </template>
    </Dialog>
  </div>
</template>
