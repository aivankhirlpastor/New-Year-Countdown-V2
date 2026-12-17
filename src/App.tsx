import type React from "react";
import NYCWidgets from "./components/NYCWidgets";
import { useSignals } from "@preact/signals-react/runtime";
import { useEffect } from "react";
import { system, ctnset, timeoffset } from "./exports/frameworks";
import { ServerFetchTimeError } from "./classes/classes";
import { isFetchServerTimeAllowed } from "./exports/constants";



function App(): React.JSX.Element {
    useSignals();

    // runner for essentials
    useEffect(() => {
        const runner = setInterval(() => {
            system.t.timestamp.value = Math.round(performance.now());
            system.t.client.value = new Date();
        }, 1);

        const offsetRecorder = setInterval(() => {
            timeoffset.value = system.t.server.value && system.t.client.value.getTime() - (system.t.server.value.getTime() + system.t.timestamp.value - system.t.serverTickStamped);
        }, 2500);

        // fetching for server time
        const controller = new AbortController();
        const fetchServerTime = async () => {
            if (isFetchServerTimeAllowed) {
                try {                
                    system.t.serverState = "ongoing-fetch";
    
                    const response = await fetch("https://nyc-essential-timeserver.aivankhirlypastor.workers.dev/api/timeserver", {
                        signal: controller.signal
                    });
    
                    if (!response.ok) {
                        system.t.serverStatus = response.status;
    
                        throw new ServerFetchTimeError(`The response has given a status ${response.status}; the client time will be utilised instead.`);
                    } 
    
                    // assign server variables by the data.
                    const data: { serverTime: string, timestamp: number } = await response.json();
                    system.t.serverStatus = response.status;
                    system.t.serverState = "fetched-successfully";
                    system.t.serverTickStamped = Math.round(performance.now());
                    system.t.server.value = new Date(data.timestamp);
    
                } catch (err) {
                    if (err instanceof Error && err.name === "TypeError") {
                        console.error("Failed to connect to the corresponding URL. The system will use the client time instead.");
                    } else {
                        console.error(err);
                    }
                    
                    system.t.serverError = String(err);
                    system.t.serverState = "unsucessful";
                }
            }
        };

        fetchServerTime();

        return () => {
            clearInterval(runner);
            clearInterval(offsetRecorder);
        };
    }, []);

    return (
        <>
            {/* <p>Hello World!!!</p>
            <ol>
                <li>Andrew</li>
                <li>Famous TikToker?</li>
                <li>Famous Person In The World?</li>
                <li>CHRISTMAS CAROL</li>
                <li>Espan~ol</li>
            </ol> */}
            {/* <b>{ Number(system.t.client.value) }</b> */}
            <b>{ `${ctnset.value.auto[2].process} | 1 ${ctnset.value.server[0].d !== "-" ? 1 : 0} | offset: ${timeoffset.value}`}</b>

            <NYCWidgets type="box" />
        </>
    );
}

export default App;