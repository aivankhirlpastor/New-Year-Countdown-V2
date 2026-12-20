import type React from "react";
import NYCWidgets from "./components/NYCWidgets";
import useRefetchOnTabRestore from "./hooks/useRefetchOnTabRestore";
import { useSignals } from "@preact/signals-react/runtime";
import { useEffect } from "react";
import { system, ctnset, timeoffset } from "./exports/frameworks";
import { QUERY_KEY } from "./exports/constants";
import { useQuery } from "@tanstack/react-query";
import { fetchServerTime } from "./exports/fetchServerTime";


function App(): React.JSX.Element {
    const { data } = useQuery({
        queryKey: QUERY_KEY,
        queryFn: fetchServerTime,
        staleTime: 0,
        refetchOnWindowFocus: false
    });

    useSignals();
    useRefetchOnTabRestore();
    
    // runner for essentials
    useEffect(() => {
        const runner = setInterval(() => {
            system.t.timestamp.value = Math.round(performance.now());
            system.t.client.value = new Date();
        }, 1);

        const offsetRecorder = setInterval(() => {
            timeoffset.value = system.t.server.value && system.t.client.value.getTime() - (system.t.server.value.getTime() + system.t.timestamp.value - system.t.serverTickStamped);
        }, 2500);

        console.log(data);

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
            <b>{`${ctnset.value.auto[2].process} | 1 ${!Number.isNaN(ctnset.value.server[0].d) ? 1 : 0} | offset: ${timeoffset.value}`}</b>

            <NYCWidgets type="box" />
        </>
    );
}

export default App;