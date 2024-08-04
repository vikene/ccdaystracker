import { MMKVInstance, MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage";
const MMKV: MMKVInstance = new MMKVLoader().initialize();
type LiteralUnion<T extends U, U = string> = T | (U & {});


export const useStorage = (
    key: LiteralUnion<"authenticationToken">,
    defaultValue?: string
): [string, (value: string | ((prevValue: string) => string)) => void] => {
    const [value, setValue] = useMMKVStorage(key, MMKV, defaultValue);
    return [value, setValue];
}

export const removeStorageItem = (key: LiteralUnion<"authenticationToken">): void => {
    MMKV.removeItem(key);
}