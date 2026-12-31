import { computed, signal } from "@preact/signals-react";
// import * as Constants from "./constants";

// export const countdownScale = signal<|number|>(1);
// type TimeProperties = {
//     client: Signal<Date>;
//     clientEntry: Date;
//     countdownDemo: Date;
//     maxOffsetUntilFetch: number;
//     server: Signal<Date | null>;
//     serverError: string;
//     serverState: string;
//     serverStatus: number;
//     serverTickStamped: number;
//     timestamp: Signal<number>;
// }

// interface SystemObject {
//     t: TimeProperties;
// }

export const system = {
    t: {
        client: signal<Date>(new Date()),
        clientEntry: new Date(),
        countdownDemo: new Date(2026, 11, 31, 23, 58, 0, 0),
        overrideStationary: false,
        server: signal<Date | null>(null),
        serverError: "none",
        serverState: "none",
        serverStatus: -1,
        serverTickStamped: NaN,
        timestamp: signal<number>(0)
    },
}

export const user = {
    nyc: {
        hideSeconds: false,
        kindSeparator: signal<string>("dot-middle"),
        textColour: {
            day: signal("#FFFFFF"),
            hour: signal("#FFFFFF"),
            minute: signal("#A5E7F4"),
            second: signal("#D2F365"),
        },
        typeframe: "box",
        fullscreen: signal<boolean>(false),
        isFSSupported: signal<boolean>(false),
        isUiHidden: signal<boolean>(false), /* used for unsupported fullscreen browsers as alternatives */
        mouseInFs: {
            isMoving: signal<boolean>(false),
            timeout: 0
        },
        scale: signal<number>(100)
    },
    dev: {
        showLogTicks: signal<boolean>(false)
    }
}

// temporary
export const timeoffset = signal<number | null>(null);

const overrideTime: any = null;
// const overrideTime: any = new Date(2026, 11, 30, 23, 59, 53, 0);
export const countdownWeights = signal<number[]>([400, 400, 500, 700]);

function countdownFormat(v: number): number[] {
    return [
        Math.floor(v / (1000 * 60 * 60 * 24)),
        Math.floor((v % (1000 * 60 * 60 * 24) / (1000 * 60 * 60))),
        Math.floor((v % (1000 * 60 * 60)) / (1000 * 60)),
        Math.floor((v % (1000 * 60)) / 1000)
    ];
}


// formatted in string in countdown that trims leading zeros
function completeFormat([cd, ch, cm, cs]: number[]) {
    return {
        d: cd >= 1 && String(cd),
        h: cd >= 1 ?
            String(ch).padStart(2, "0") :
            ch >= 1 && String(ch),
        m: cd >= 1 || ch >= 1 ?
            String(cm).padStart(2, "0") :
            cm >= 1 && String(cm),
        s: cd >= 1 || ch >= 1 || cm >= 1 ?
            String(cs).padStart(2, "0") :
            String(cs),
    };
}

// computed functions & high frequency values
type TimeSector<G, GS = "nil"> = { d: G, h: G, m: G, s: GS extends "cfm" ? string : G };
type TimeFormat = [
    TimeSector<number>,
    TimeSector<string | false, "cfm">,
    { process: string }
];

interface TimesetPacks<T> {
    client: T;
    server: T;
    auto: T;
}

function obtainNextYear(currentYear: number): Date {
    return new Date(currentYear + 1, 0, 1, 0, 0, 0, 999);
}

// 0 = raw, 1 = strips
function buildRawsAndStrips(a: number[] | null, process: string): TimeFormat {
    return [
        {
            d: a !== null ? a[0] : NaN,
            h: a !== null ? a[1] : NaN,
            m: a !== null ? a[2] : NaN,
            s: a !== null ? a[3] : NaN
        },
        a !== null ? completeFormat(a) : {
            d: false,
            h: false,
            m: false,
            s: "-"
        },
        { process: process }
    ];
}

type ClockUnits = "process" | "year" |
    "date" | "day" |
    "month" | "hr" |
    "m" | "s" |
    "ms";
type ClockFormat<T> = number | T | undefined; 

function packClockValues<K>(b: Date | null, process: K): Record<ClockUnits, ClockFormat<K>> {
    return {
        process: process,
        year: b?.getFullYear(),
        date: b?.getDate(),
        day: b?.getDay(),
        month: b ? b.getMonth() + 1 : undefined,
        hr: b?.getHours(),
        m: b?.getMinutes(),
        s: b?.getSeconds(),
        ms: b?.getMilliseconds()
    }
}

function automatedTimeDesignation(client: Date, server: Date | null, automated: Date | null): string {
    if (automated !== null) {
        return "override";

    } else if (server !== null) {

        // offset between client and server by 500 in milliseconds
        let offset = client.getTime() - server.getTime();
        if (offset > 0 && offset < 500) {
            return "client";
        } else {
            return "server";
        }
    } else {
        return "client";
    }
}


// both the client and server packed as object
export const ctnset = computed((): TimesetPacks<TimeFormat> => {
    let identifiedProcess = "";
    let x: number[] | null = null,
        s: number[] | null = null,
        k: number[] | null = null,
        automated: number[] | null = null;

    // CLIENT
    const cl = system.t.client.value;
    const cny: Date = obtainNextYear(cl.getFullYear());
    x = countdownFormat(cny.getTime() - cl.getTime());

    // SERVER
    const sr = system.t.server.value && new Date(system.t.server.value.getTime() + system.t.timestamp.value - system.t.serverTickStamped);
    if (sr !== null) {
        const sny: Date = obtainNextYear(sr.getFullYear());
        s = countdownFormat(sny.getTime() - sr.getTime());
    }

    // OVERRIDEN TIME STAMP
    if (overrideTime && overrideTime instanceof Date && !isNaN(Number(overrideTime))) {
        const od = new Date(overrideTime.getTime() + (!system.t.overrideStationary ? system.t.timestamp.value : 0));
        const ony: Date = obtainNextYear(od.getFullYear());
        k = countdownFormat(ony.getTime() - od.getTime());
    }

    // AUTOMATION
    identifiedProcess = automatedTimeDesignation(cl, sr, overrideTime);
    switch (identifiedProcess) {
        case "client":
            automated = x;
            break;
        case "server":
            automated = s;
            break;
        case "override":
            automated = k;
            break;
    }

    return {
        client: buildRawsAndStrips(x, "client"),
        server: buildRawsAndStrips(s, "server"),
        auto: buildRawsAndStrips(automated, identifiedProcess)
    };
});

export const clock = computed(() => {
    let identifiedProcess = "";
    let clockAutomated: Date | null = null;

    // two time processors
    const clockClient: Date = system.t.client.value;
    const clockServer: Date | null = system.t.server.value && new Date(system.t.server.value.getTime() + system.t.timestamp.value - system.t.serverTickStamped);

    identifiedProcess = automatedTimeDesignation(clockClient, clockServer, overrideTime);
    switch (identifiedProcess) {
        case "client":
            clockAutomated = clockClient;
            break;
        case "server":
            clockAutomated = clockServer;
            break;
        case "override":
            clockAutomated = new Date(overrideTime.getTime() + (!system.t.overrideStationary ? system.t.timestamp.value : 0));
            break;
    }

    return {
        client: packClockValues(clockClient, "client"),
        server: packClockValues(clockServer, "server"),
        auto: packClockValues(clockAutomated, identifiedProcess),
    }
});