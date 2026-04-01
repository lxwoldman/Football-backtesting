import { parseCsvToMatches, parseMatchesJson } from '../services/importParsers';
import { MatchData } from '../types';

type ImportWorkerRequest = {
  id: string;
  file: File;
};

type ImportWorkerSuccess = {
  id: string;
  type: 'success';
  matches: MatchData[];
};

type ImportWorkerError = {
  id: string;
  type: 'error';
  error: string;
};

self.onmessage = async (event: MessageEvent<ImportWorkerRequest>) => {
  const { id, file } = event.data;

  try {
    const text = await file.text();
    const matches = file.name.toLowerCase().endsWith('.json')
      ? parseMatchesJson(text, file.name)
      : await parseCsvToMatches(text, file.name);

    const response: ImportWorkerSuccess = {
      id,
      type: 'success',
      matches,
    };
    self.postMessage(response);
  } catch (error) {
    const response: ImportWorkerError = {
      id,
      type: 'error',
      error: error instanceof Error ? error.message : String(error),
    };
    self.postMessage(response);
  }
};

export {};
