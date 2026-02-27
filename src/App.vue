<script setup>
import { computed, ref } from 'vue'

const url = ref('')
const isChecking = ref(false)
const result = ref(null)
const reasons = ref([])
const showAlert = ref(false)
const language = ref('ru')
const detectedBrand = ref(null)
const expectedDomain = ref('')
const normalizedInput = ref('')

const i18n = {
  en: {
    eyebrow: 'Academic Demo',
    title: 'Phishing Website Detection Portal',
    subtitle: 'A visual dashboard that simulates how a deep learning system flags risky websites.',
    tagTech: 'Vue 3 + PrimeVue',
    tagOffline: 'Offline Heuristics',
    tagDeterministic: 'Deterministic Checks',
    checkTitle: 'Check a Website',
    urlLabel: 'Website URL',
    urlPlaceholder: 'https://example.com',
    buttonCheck: 'Check website',
    resultTitle: 'Result Summary',
    probability: 'probability',
    note: 'Scores are computed locally from offline heuristics.',
    reasonsTitle: 'Why this looks suspicious',
    tipsTitle: 'How to avoid phishing',
    alertTitle: 'Why this domain looks like phishing',
    alertDomainLabel: 'Checked domain',
    alertExpectedLabel: 'Expected domain',
    alertReasonsLabel: 'Reasons',
    alertTipsLabel: 'How to protect your data',
    alertClose: 'Close',
    langLabel: 'Lang',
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
    subtitle: 'Визуальная панель, которая имитирует работу модели, выявляющей рискованные сайты.',
    tagTech: 'Vue 3 + PrimeVue',
    tagOffline: 'Оффлайн-эвристики',
    tagDeterministic: 'Детерминированные проверки',
    checkTitle: 'Проверка сайта',
    urlLabel: 'URL сайта',
    urlPlaceholder: 'https://example.com',
    buttonCheck: 'Проверить сайт',
    resultTitle: 'Итог',
    probability: 'вероятность',
    note: 'Оценка вычисляется локально на основе оффлайн-эвристик.',
    reasonsTitle: 'Почему это подозрительно',
    tipsTitle: 'Как избежать фишинга',
    alertTitle: 'Почему домен похож на фишинг',
    alertDomainLabel: 'Проверенный домен',
    alertExpectedLabel: 'Ожидаемый домен',
    alertReasonsLabel: 'Причины',
    alertTipsLabel: 'Как защитить данные',
    alertClose: 'Закрыть',
    langLabel: 'Язык',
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
    subtitle: 'Riskli websaýtlary belläp görkezýän ulgamynyň işleýşini görkezýän wizual panel.',
    tagTech: 'Vue 3 + PrimeVue',
    tagOffline: 'Offlaýn ewristikalar',
    tagDeterministic: 'Deterministik barlaglar',
    checkTitle: 'Websaýty barla',
    urlLabel: 'Websaýt URL-i',
    urlPlaceholder: 'https://example.com',
    buttonCheck: 'Websaýty barla',
    resultTitle: 'Netije',
    probability: 'ähtimallyk',
    note: 'Bahalar offlaýn ewristikalardan ýerli görnüşde hasaplanýar.',
    reasonsTitle: 'Näme üçin şübheli',
    tipsTitle: 'Fişingden nädip gaça durmaly',
    alertTitle: 'Näme üçin domen fişing ýaly görünýär',
    alertDomainLabel: 'Barlanan domen',
    alertExpectedLabel: 'Garaşylýan domen',
    alertReasonsLabel: 'Sebäpler',
    alertTipsLabel: 'Maglumatlary nädip goramaly',
    alertClose: 'Ýap',
    langLabel: 'Dil',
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
    if (language.value === 'ru') findings.push('Точное совпадение с доверенным доменом.')
    if (language.value === 'tk') findings.push('Ynanylan domen bilen doly gabat gelýär.')
    if (language.value === 'en') findings.push('Exact match to a known trusted domain.')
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

const checkWebsite = () => {
  const parsed = toUrl(url.value)
  if (!parsed) return

  isChecking.value = true

  const host = normalizeHost(parsed.hostname)
  const { score, findings, guessedBrand, expected } = scoreDomain(host)
  const probability = Math.min(95, Math.max(5, score))
  const isSafe = probability < 45

  setTimeout(() => {
    result.value = {
      label: isSafe ? 'Safe' : 'Phishing',
      severity: isSafe ? 'success' : 'danger',
      probability
    }
    reasons.value = findings
    detectedBrand.value = guessedBrand
    expectedDomain.value = expected
    normalizedInput.value = host
    if (!isSafe) showAlert.value = true
    isChecking.value = false
  }, 300)
}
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
        <div class="domain-pill danger">{{ normalizedInput || '-' }}</div>
      </div>
      <div class="dialog-block" v-if="expectedDomain">
        <span class="dialog-label">{{ t.alertExpectedLabel }}</span>
        <div class="domain-pill safe">{{ expectedDomain }}</div>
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
