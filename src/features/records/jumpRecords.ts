import { getJSON, setJSON, STORAGE_KEYS } from '@/utils/storage';

/** 제자리멀리뛰기 기록. 기기 안에만 저장한다. */
export interface JumpRecord {
  id: string;
  cm: number;
  date: string;
}

/** 이 범위를 벗어나면 단위를 잘못 넣은 것으로 본다 (예: 2.35m 를 2.35 로 입력) */
export const JUMP_MIN_CM = 50;
export const JUMP_MAX_CM = 400;

export function parseJumpCm(raw: string): number | null {
  const text = raw.trim();
  if (!/^\d+(\.\d)?$/.test(text)) return null;
  const cm = Number(text);
  return cm >= JUMP_MIN_CM && cm <= JUMP_MAX_CM ? cm : null;
}

export const jumpRecordStorage = {
  /** 최근 기록이 앞에 온다 */
  async list(): Promise<JumpRecord[]> {
    return getJSON<JumpRecord[]>(STORAGE_KEYS.performanceRecords, []);
  },
  async add(cm: number, now: Date = new Date()): Promise<JumpRecord[]> {
    const next = [{ id: `${now.getTime()}`, cm, date: now.toISOString() }, ...(await this.list())];
    await setJSON(STORAGE_KEYS.performanceRecords, next);
    return next;
  },
  async remove(id: string): Promise<JumpRecord[]> {
    const next = (await this.list()).filter((r) => r.id !== id);
    await setJSON(STORAGE_KEYS.performanceRecords, next);
    return next;
  },
};
