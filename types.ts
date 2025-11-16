export interface HistoryItem {
  id: string;
  date: string;
  input: string;
  output: string;
  language: string;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}

interface GroundingWebSource {
  // fix: Made uri optional to align with the @google/genai library type.
  uri?: string;
  title: string;
}

interface GroundingMapsSource {
    // fix: Made uri optional to align with the @google/genai library type and its usage in the app.
    uri?: string;
    title: string;
    placeAnswerSources?: {
        reviewSnippets?: {
            // fix: Made uri and title optional to align with the @google/genai library type and their usage in the app.
            uri?: string;
            title?: string;
            text: string;
        }[];
    }[];
}

export interface GroundingChunk {
  web?: GroundingWebSource;
  maps?: GroundingMapsSource;
}
