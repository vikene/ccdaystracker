import { createMMKV, useMMKVString } from 'react-native-mmkv';

const storage = createMMKV();

type LiteralUnion<T extends U, U = string> = T | (U & {});

type StorageKey = LiteralUnion<"authenticationToken" | "appearance">;

export const useStorage = (
    key: StorageKey,
    defaultValue?: string
): [string, (value: string | ((prevValue: string) => string)) => void] => {
    const [value, setValue] = useMMKVString(key, storage);

    const resolvedValue = value ?? defaultValue ?? '';

    const setter = (next: string | ((prevValue: string) => string)) => {
        if (typeof next === 'function') {
            setValue((prev) => next(prev ?? defaultValue ?? ''));
        } else {
            setValue(next);
        }
    };

    return [resolvedValue, setter];
};

export const removeStorageItem = (key: StorageKey): void => {
    storage.remove(key);
};