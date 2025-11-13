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
  uri: string;
  title: string;
}

interface GroundingMapsSource {
    uri: string;
    title: string;
    placeAnswerSources?: {
        reviewSnippets?: {
            uri: string;
            title: string;
            text: string;
        }[];
    }[];
}

export interface GroundingChunk {
  web?: GroundingWebSource;
  maps?: GroundingMapsSource;
}