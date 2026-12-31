// local storage
export const STORAGE_KEY: string = "key_data";
export const QUERY_KEY = ["server-data"] as const;

// server fetch
export const isFetchServerTimeAllowed: boolean = true;
export const MIN_OFFSET_TO_FETCH_AGAIN: number = 30000;

// singular or plural noun; empty string remains unchanged and forms as singular noun.
export const singularOccupation = [" ", "1"];

// months in array
export const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
]

// function stel<K>(s: K) {
// }

// const o: Date | null = null;

// type cost = typeof o;

// if (o instanceof cost) {

// }
