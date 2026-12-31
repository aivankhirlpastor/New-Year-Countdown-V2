import type React from "react";
import NYCWidgets from "./components/NYCWidgets";
import useRefetchOnTabRestore from "./hooks/useRefetchOnTabRestore";

import { useSignals } from "@preact/signals-react/runtime";
import { useEffect, useRef } from "react";
import { system, ctnset, timeoffset, user, clock } from "./exports/frameworks";
import { days, QUERY_KEY } from "./exports/constants";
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

    const NYCWidgetsRef = useRef<HTMLElement | null>(null);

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

        const supportsFulllScreen = (): void => {
            const isFSSupported: boolean = Boolean(
                doc.fullscreenElement ||
                doc.webkitFullscreenEnabled ||
                doc.mozFullscreenEnabled ||
                doc.msFullscreenEnabled
            );
            
            user.nyc.isFSSupported.value = isFSSupported;
        };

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

                document.addEventListener("pointermove", handlePointerMove);
                document.addEventListener("pointerdown", handlePointerMove);
                handlePointerMove();

            } else {
                user.nyc.fullscreen.value = false;
                user.nyc.mouseInFs.isMoving.value = false;

                document.removeEventListener("pointermove", handlePointerMove);
                document.removeEventListener("pointerdown", handlePointerMove);
            }
        };

        // handling pointer movement
        const handlePointerMove = () => {
            if (!user.nyc.mouseInFs.isMoving.value) user.nyc.mouseInFs.isMoving.value = true;

            console.log("CALLING POINTERS TO STOP MOVING!");
            
            clearTimeout(user.nyc.mouseInFs.timeout);
            user.nyc.mouseInFs.timeout = setTimeout(() => {
                user.nyc.mouseInFs.isMoving.value = false;
            }, 3000);
        };

        const handleHideUIThroughPointerDown = () => {
            setTimeout(() => {
                user.nyc.isUiHidden.value = !user.nyc.isUiHidden.value;
                console.log(user.nyc.isUiHidden.value);
            }, 150);
        };

        // === VARIABLE INITIALISE ===
        supportsFulllScreen();

        // === EVENT LISTENERS ===
        const root = NYCWidgetsRef?.current;

        document.addEventListener("fullscreenchange", handleFullScreenChange);
        if (!user.nyc.isFSSupported.value && root) root.addEventListener("pointerdown", handleHideUIThroughPointerDown);

        return () => {
            clearInterval(runner);
            clearInterval(offsetRecorder);

            // EVENT LISTENERS
            document.removeEventListener("fullscreenchange", handleFullScreenChange);
            document.removeEventListener("pointermove", handlePointerMove);
            document.removeEventListener("pointerdown", handlePointerMove);

            if (root) root.removeEventListener("pointerdown", handleHideUIThroughPointerDown);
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

            <div className="date-and-time" onClick={() => user.dev.showLogTicks.value = !user.dev.showLogTicks.value}>
                <b id="tk-date">{ clock.value.auto.date }</b>
                <span id="tk-month-and-year">{ days[Number(clock.value.auto.month ?? 14) - 1] + " " + clock.value.auto.year }</span>

                {
                    // console.log()
                    user.dev.showLogTicks.value ?
                    <div id="log-ticks">
                        <span className="process">process: { ctnset.value.auto[2].process }</span>
                        <span className="signal">signal: 1 | { !Number.isNaN(ctnset.value.server[0].d) ? 1 : 0 }</span>
                        <span className="offset">offset: { timeoffset.value }</span>
                        <span className="fullscreen">fullscreen: {user.nyc.isFSSupported.value === true ? document.fullscreenElement ? "true" : "false" : "unsupported"}</span>
                    </div>
                    : null
                }
            </div>

            <NYCWidgets ref={NYCWidgetsRef} type="box" />
            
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