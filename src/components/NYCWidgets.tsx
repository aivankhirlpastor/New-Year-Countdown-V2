import React, { useEffect, useState, type HTMLAttributes } from "react";
import type { NYCWidgetAttributes } from "../types/custom-elements";
import { useSignals } from "@preact/signals-react/runtime";
import { signal } from "@preact/signals-react";
import { clock, user, countdownWeights, ctnset } from "../exports/frameworks";

interface NYCWidgetProps extends NYCWidgetAttributes {}
interface NYCSeparator extends HTMLAttributes<HTMLElement> {
    kind?: "vertical-line" | "dot" | "dot-middle" | "colon";
}

// signals
const cues = signal(-1);
function cueStartUp() {
    setTimeout(() => {
        cues.value += 1; /* trigger the days unit to drop down */

        setTimeout(() => {
            cues.value += 1; /* adjust the frames to appropriate alignment */

        }, 2500);
    }, 1000);

    setTimeout(() => {
        cues.value = -1;
    }, 6500);
}


// give classes to frames via their cues
function defineClassByCues(s: number) {
    if (s % 10 === 0) return ["startup"];

    switch (s) {
        case 1:
            return ["startup", "fall-ds"];
        case 2:
            return ["startup", "fall-ds", "drop"];
        case 11:
            return ["startup", "fall-ho"];
        case 12:
            return ["startup", "fall-ho", "drop"];
        default:
            return ["steady"];
    }
}


function startCues() {
    if (cues.value === -1) {        
        if (checkExacts(1, 0, 0, 0)) {
            cues.value = 0;
            cueStartUp();   
        }
        else if (checkExacts(0, 1, 0, 0)) {
            cues.value = 10;
            cueStartUp();
        }
    }
}


// checks the provided timestamp against the current client or server time
function checkExacts(d: number, h?: number, m?: number, s?: number): boolean {
    return (
        ctnset.value.auto[0].d === d &&
        (h !== undefined ? ctnset.value.auto[0].h === h : true) &&
        (m !== undefined ? ctnset.value.auto[0].m === m : true) &&
        (s !== undefined ? ctnset.value.auto[0].s === s : true)
    );;
}


function Separator(props: NYCSeparator): React.JSX.Element {
    function separatorContext() {
        switch (props.kind) {
            case "vertical-line":
                return (
                    <>
                        <div className="top"></div>
                        <div className="middle"></div>
                        <div className="bottom"></div>
                    </>
                );
            case "dot-middle":
                return <hr />;
            case "colon":
                return (
                    <>
                        <div className="top-dot"></div>
                        <div className="bottom-dot"></div>
                    </>
                );
            default:
                return ":";
        }
    }

    // .trim() removes the trialling space.
    return (
        <div
            className={`sprr ${typeof ctnset.value.auto[0].s === "number" && ctnset.value.auto[0].s % 2 === 0 && "open"}`.concat(" ", props.className ?? "").trim()}>
            { separatorContext() }
        </div>
    );
}


export default function NYCWidgets(props: NYCWidgetProps): React.JSX.Element {
    const [display, setDisplay] = useState(
        { days: true, hours: true, minutes: true, seconds: true }
    );

    useEffect(() => {
        setDisplay(() => ({
            days: checkExacts(0),
            hours: checkExacts(0, 0),
            minutes: checkExacts(0, 0, 0),
            seconds: true
        }));
    }, []);

    useEffect(() => {
        startCues();
    }, [ctnset.value.auto]);

    useSignals();
    
    // colour styles for text in hex value
    let ctnRud = {
        "--ctn-day-clr": user.nyc.textColour.day.value,
        "--ctn-hour-clr": user.nyc.textColour.hour.value,
        "--ctn-minute-clr": user.nyc.textColour.minute.value,
        "--ctn-second-clr": user.nyc.textColour.second.value,
        "--ctn-dh-ol": user.nyc.textColour.day.value + "30",
        "--ctn-hh-ol": user.nyc.textColour.hour.value + "30",
        "--ctn-mh-ol": user.nyc.textColour.minute.value + "30",
        "--ctn-sh-ol": user.nyc.textColour.second.value + "30",
    };

    return (
        <nyc-widgets type={props.type} style={ctnRud as React.CSSProperties}>
            <div className="nyc-container">
                <div id="time-and-labels">
                    {/* Time Zone // Custom Input Label */}
                    <span>
                        {[
                            clock.value.auto.hr, ":",
                            String(clock.value.auto.m).padStart(2, "0"), ":",
                            String(clock.value.auto.s).padStart(2, "0")
                        ]}
                    </span>
                    <input name="nyc-label" id="nyc-label" placeholder="Type your custom label here..."/>
                </div>
                <div id="nyc-frames" className={ defineClassByCues(cues.value).join(" ") }>
                    {
                        // Days
                        (!checkExacts(0) === true || (cues.value >= 0 && display.days)) &&
                        <>
                            <nyc-ordinals
                                timeUnits="days"
                                style={{fontWeight: countdownWeights.value[0]}}                                
                                onTransitionEnd={(e) => {
                                    // console.log((e.currentTarget.attributes as NYCOrdinalAttributes).timeUnits.value);
                                    if (e.propertyName === "opacity" && e.currentTarget.attributes.getNamedItem("timeunits")?.value === "days") {
                                        setDisplay(e => ({ ...e, days: false }));
                                    }
                                }}
                            >
                                { ctnset.value.auto[1].d }
                            </nyc-ordinals>
                            <Separator kind="dot-middle" className="c-1" />
                        </>
                    }
                    {
                        // Hours
                        (!checkExacts(0, 0) === true || (cues.value >= 0 && display.hours)) &&
                        <>
                            <nyc-ordinals
                                timeUnits="hours"
                                style={{fontWeight: countdownWeights.value[1]}}
                                onTransitionEnd={(e) => {
                                    if (e.propertyName === "opacity" && e.currentTarget.attributes.getNamedItem("timeunits")?.value === "hours") {
                                        setDisplay(e => ({ ...e, hours: false }));
                                    }
                                }}
                            >
                                { ctnset.value.auto[1].h }
                            </nyc-ordinals>
                            <Separator kind="dot-middle" className="c-2" />
                        </>
                    }
                    {
                        // Minutes
                        (!checkExacts(0, 0, 0) === true || (cues.value >= 0 && display.minutes)) &&
                        <>
                            <nyc-ordinals timeUnits="minutes" style={{fontWeight: countdownWeights.value[2]}}>
                                { ctnset.value.auto[1].m }
                            </nyc-ordinals>

                            {
                                (!checkExacts(0) === true && !user.nyc.hideSeconds) &&
                                <Separator kind="dot-middle" className="c-3" />
                            }

                        </>
                    }

                    {
                        // Seconds
                        (!checkExacts(0) === true && !user.nyc.hideSeconds) &&
                        <nyc-ordinals timeUnits="seconds" style={{fontWeight: countdownWeights.value[3]}}>
                            { ctnset.value.auto[1].s }
                        </nyc-ordinals>
                    }
                </div>
            </div>
        </nyc-widgets>
    );
}