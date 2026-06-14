const sigmoid = (value) => 1 / (1 + Math.exp(-value))

const STORAGE_KEY = 'webphising-deep-learning-state'
const TRAINING_RATE = 0.08
const MAX_HISTORY = 40

const baseWeights = {
  bias: -2.2,
  usesHttps: -1.1,
  trustedDomain: -1.4,
  suspiciousTld: 1.55,
  manySubdomains: 0.95,
  hasHyphen: 0.8,
  hasDigits: 0.72,
  looksLikeBrandTyposquat: 1.9,
  brandInSubdomain: 1.35,
  hasIpHost: 1.75,
  hasAtSymbol: 1.25,
  hasEncodedChars: 0.65,
  longUrl: 0.88
}

const featureKeys = Object.keys(baseWeights).filter((key) => key !== 'bias')

const cloneWeights = (weights) => ({ ...weights })

const average = (values) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0

const normalizeWeights = (candidate) => {
  const normalized = { bias: Number(candidate.bias ?? baseWeights.bias) }
  for (const key of featureKeys) {
    normalized[key] = Number(candidate[key] ?? baseWeights[key])
  }
  return normalized
}

const buildDefaultState = () => ({
  weights: cloneWeights(baseWeights),
  trainingCount: 0,
  recentProbabilities: []
})

const canUseStorage = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

const readState = () => {
  if (!canUseStorage()) return buildDefaultState()

  try {
    const rawState = window.localStorage.getItem(STORAGE_KEY)
    if (!rawState) return buildDefaultState()

    const parsed = JSON.parse(rawState)
    return {
      weights: normalizeWeights(parsed.weights || {}),
      trainingCount: Number(parsed.trainingCount || 0),
      recentProbabilities: Array.isArray(parsed.recentProbabilities)
        ? parsed.recentProbabilities.slice(-MAX_HISTORY).map((value) => Number(value)).filter(Number.isFinite)
        : []
    }
  } catch {
    return buildDefaultState()
  }
}

const persistState = (state) => {
  if (!canUseStorage()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

const scoreWithWeights = (weights, features) => {
  let linearScore = weights.bias
  for (const key of featureKeys) {
    linearScore += weights[key] * (features[key] || 0)
  }
  return linearScore
}

const getLabel = (probability) => {
  if (probability >= 70) return 'high'
  if (probability >= 40) return 'medium'
  return 'low'
}

const getPseudoTarget = (heuristicProbability) => {
  if (heuristicProbability >= 65) return 1
  if (heuristicProbability >= 35) return 0.65
  return 0
}

export const getLearningSnapshot = () => {
  const state = readState()
  const adaptation = Math.min(100, Math.round((state.trainingCount / 25) * 100))
  const recentAverage = Math.round(average(state.recentProbabilities))

  return {
    trainingCount: state.trainingCount,
    adaptation,
    recentAverage
  }
}

export const computeMlRisk = (features) => {
  const state = readState()
  const linearScore = scoreWithWeights(state.weights, features)
  const probability = Math.round(sigmoid(linearScore) * 100)

  return {
    probability,
    label: getLabel(probability),
    linearScore: Number(linearScore.toFixed(3)),
    learning: getLearningSnapshot()
  }
}

export const trainDeepLearningModel = (features, heuristicProbability) => {
  const state = readState()
  const prediction = sigmoid(scoreWithWeights(state.weights, features))
  const target = getPseudoTarget(heuristicProbability)
  const error = target - prediction

  state.weights.bias += TRAINING_RATE * error
  for (const key of featureKeys) {
    state.weights[key] += TRAINING_RATE * error * (features[key] || 0)
  }

  state.trainingCount += 1
  state.recentProbabilities.push(heuristicProbability)
  state.recentProbabilities = state.recentProbabilities.slice(-MAX_HISTORY)

  persistState(state)

  return getLearningSnapshot()
}
