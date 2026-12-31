import type React from "react";
import NYCWidgets from "./components/NYCWidgets";
import useRefetchOnTabRestore from "./hooks/useRefetchOnTabRestore";

import { useSignals } from "@preact/signals-react/runtime";
import { useEffect } from "react";
import { system, ctnset, timeoffset, user } from "./exports/frameworks";
import { QUERY_KEY } from "./exports/constants";
import { useQuery } from "@tanstack/react-query";
import { fetchServerTime } from "./exports/fetchServerTime";
import Toolbar from "./components/toolbar/Toolbar";
import { ClickableIcon } from "./components/Icons";

import * as Icons from "./assets/icons";
import ToolbarContainers from "./components/toolbar/ToolbarContainers";


interface DocumentFSSupports extends Document {
    webkitFullscreenEnabled: boolean;
    mozFullscreenEnabled: boolean;
    msFullscreenEnabled: boolean;
}

interface DocumentFSTracks extends Document {
    webkitFullscreenElement: boolean;
    mozFullscreenElement: boolean;
    msFullscreenElement: boolean;
}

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
        console.log(data);

        // main variable initialisation
        const doc = document as DocumentFSSupports & DocumentFSTracks;

        // clock and countdown
        const runner = setInterval(() => {
            system.t.timestamp.value = Math.round(performance.now());
            system.t.client.value = new Date();
        }, 1);

        // difference between client and server in number
        const offsetRecorder = setInterval(() => {
            timeoffset.value = system.t.server.value && system.t.client.value.getTime() - (system.t.server.value.getTime() + system.t.timestamp.value - system.t.serverTickStamped);
        }, 2500);

        const supportsFulllScreen = (): boolean => {
            const isFSSupported: boolean = Boolean(
                doc.fullscreenElement ||
                doc.webkitFullscreenEnabled ||
                doc.mozFullscreenEnabled ||
                doc.msFullscreenEnabled
            );
            
            user.nyc.isFSSupported.value = isFSSupported;
            return isFSSupported;
        }

        // handling full screen change
        const handleFullScreenChange = () => {
            // detect full screen
            if (
                document.fullscreenElement ||
                doc.webkitFullscreenElement ||
                doc.mozFullscreenElement ||
                doc.msFullscreenElement
            ) {
                user.nyc.fullscreen.value = true;
            } else {
                user.nyc.fullscreen.value = false;
            }
        }

        // === VARIABLE INITIALISE ===
        supportsFulllScreen();

        // === EVENT LISTENERS ===
        document.addEventListener("fullscreenchange", handleFullScreenChange);

        return () => {
            clearInterval(runner);
            clearInterval(offsetRecorder);

            // EVENT LISTENERS
            document.removeEventListener("fullscreenchange", handleFullScreenChange);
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
            <b>{`${ctnset.value.auto[2].process} | 1 ${!Number.isNaN(ctnset.value.server[0].d) ? 1 : 0} | offset: ${timeoffset.value} -- ${document.fullscreenElement && "fullscreen", user.nyc.fullscreen.value}`}</b>

            <NYCWidgets type="box" />
            
            <ToolbarContainers>
                <Toolbar name="Zoom" padBlock="0.4em" padInline="0.4em" bottom="1em" right="1em" gap="1em">
                    <ClickableIcon src={Icons.ZoomIn} size="2em" action={() => {
                        const z = user.nyc.scale.value;


                        if (z < 300) user.nyc.scale.value += 10;

                    }} />
                    <span className="zoom-tracker" style={{ width: "2.5em", textAlign: "center" }}>{ user.nyc.scale.value }%</span>
                    <ClickableIcon src={Icons.ZoomOut} size="2em" action={() => {
                        const z = user.nyc.scale.value;
                        if (z > 10) user.nyc.scale.value -= 10;
                    }} />
                </Toolbar>

                {/* request a full screen */}                
                {
                    user.nyc.isFSSupported.value &&
                    <Toolbar name="Fullscreen Mode" padBlock="0.4em" padInline="0.4em" top="1em" right="1em">
                        <ClickableIcon
                            src={!user.nyc.fullscreen.value ? Icons.Fullscreen : Icons.ExitFullscreen }
                            size="2em"
                            action={() => {
                                const root = document.documentElement;

                                if (!document.fullscreenElement) {
                                    root.requestFullscreen();
                                } else {
                                    document.exitFullscreen();
                                }
                            }}
                            />
                    </Toolbar>
                }
            </ToolbarContainers>

        </>
    );
}

export default App;