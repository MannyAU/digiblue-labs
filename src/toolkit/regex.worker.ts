import { testPattern, type RegexInput } from './match'

self.onmessage = ({ data }: MessageEvent<RegexInput>) => {
  try {
    self.postMessage({ result: testPattern(data) })
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Unable to test the pattern.' })
  }
}
