import { ServerFetchTimeError } from "../classes/classes";
import { isFetchServerTimeAllowed } from "./constants";
import { system } from "./frameworks";

interface ServerTypeData {
    serverTime: string;
    timestamp: number;   
}

// return type: boolean
function validateTypeData(obj: unknown): obj is ServerTypeData {
    if (obj !== null && typeof obj === "object") return "timestamp" in obj;

    return false;
}

export const fetchServerTime = async () => {
    if (isFetchServerTimeAllowed) {
        const controller = new AbortController();
        system.t.serverState = "ongoing-fetch";

        try {
            const response = await fetch("https://nyc-essential-timeserver.aivankhirlypastor.workers.dev/api/timeserver", {
                signal: controller.signal,
            });

            if (!response.ok) {
                system.t.serverStatus = response.status;
                throw new ServerFetchTimeError(`The response has given a status ${response.status}; the client time will be utilised instead.`);
            }

            // assign server variables by the data.
            const data: unknown = await response.json();

            if (validateTypeData(data)) {
                system.t.serverStatus = response.status;
                system.t.serverState = "fetched-successfully";
                system.t.serverTickStamped = Math.round(performance.now());
                system.t.server.value = new Date(data.timestamp);

                return new Date(data.timestamp);
            }
        } catch (err) {
            if (err instanceof Error && err.name === "TypeError") {
                console.error("Failed to connect to the corresponding URL. The system will use the client time instead.");
            } else {
                console.error(err);
            }

            system.t.serverError = String(err);
            system.t.serverState = "unsucessful";
        }

        console.log("data fetched process");
    };

    return null;
}