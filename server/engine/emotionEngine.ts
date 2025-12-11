interface VapiAudioFeatures {
  loudness: number;
  pitch: number;
  tempo: number;
  speakingRate: number;
  confidence: number;
}

export interface AudioEmotion {
  toneWarmth: number;
  tempoFlirt: number;
  cadenceSteady: number;
  vocalConfidence: number;
  pitchPlayful: number;
}

export function decodeAudioEmotion(features: VapiAudioFeatures): AudioEmotion {
  const { loudness, pitch, tempo, speakingRate, confidence } = features;

  return {
    toneWarmth: loudness > -18 ? 15 : 8,
    tempoFlirt: tempo > 140 ? 15 : 10,
    cadenceSteady: speakingRate < 1.5 ? 18 : 10,
    vocalConfidence: confidence > 0.7 ? 18 : 9,
    pitchPlayful: pitch > 210 ? 16 : 10
  };
}
