/**
 * Jest mock for `react-native-mmkv`.
 *
 * The real module binds to a native TurboModule that is unavailable in the
 * Jest environment. This provides an in-memory implementation of the small
 * surface the app uses (`createMMKV`, `useMMKVString`).
 */
const createMMKV = () => {
    const store = new Map();
    return {
        set: (key, value) => store.set(key, value),
        getString: key => store.get(key),
        getBoolean: key => store.get(key),
        getNumber: key => store.get(key),
        contains: key => store.has(key),
        remove: key => store.delete(key),
        delete: key => store.delete(key),
        clearAll: () => store.clear(),
        getAllKeys: () => Array.from(store.keys()),
    };
};

const useMMKVString = (key, instance) => {
    const value =
        instance && typeof instance.getString === 'function'
            ? instance.getString(key)
            : undefined;
    return [value, () => { }];
};

module.exports = {
    createMMKV,
    useMMKVString,
    MMKV: function MMKV() {
        return createMMKV();
    },
};
