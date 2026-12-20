import React, { useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes } from "react";
import type { NYCOrdinalAttributes, NYCWidgetAttributes } from "../types/custom-elements";
import { useSignals } from "@preact/signals-react/runtime";
import { signal } from "@preact/signals-react";
import { clock, user, countdownWeights, ctnset } from "../exports/frameworks";

interface NYCWidgetProps extends NYCWidgetAttributes {}
interface NYCOrdinalProps extends NYCOrdinalAttributes {}
interface NYCSeparator extends HTMLAttributes<HTMLElement> {
    kind?: "vertical-line" | "dot" | "dot-middle" | "colon";
}

// signals
const widthReferrer = signal("");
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
function defineSignsByCues(s: number) {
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


function cueAnimateOnWidth(): string {
    let passWidth = ""
    const { d, h, m, s }: {[u: string]: number} = ctnset.value.auto[0];

    // days turning from 10 to 9
    if (
        d === 9 && h === 23 && m === 59 &&
        (s < 60 && s > 55)
    ) {
        passWidth = "animate-width"

    // hours turning from 10 to 9
    } else if (
        d === 0 && h === 9 && m === 59 &&
        (s < 60 && s > 55)
    ) {
        passWidth = "animate-width"
    // minutes turning from 10 to 9
    } else if (
        d === 0 && h === 0 && m === 9 &&
        (s < 60 && s > 55)
    ) {
        passWidth = "animate-width"
    }

    return passWidth;
}


function defineClassFrames() {
    const c = [];
    
    c[0] = cueAnimateOnWidth();
    c[1] = defineSignsByCues(cues.value).join(" ");

    return c.join(" ").trim();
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


function NYCOrdinalRoot(props: NYCOrdinalProps): React.JSX.Element {
    function initialiseWidthTrack() {
        // assign them to the parent ref
        const l = parentRef.current;
        const range = document.createRange();

        if (l) {
            // get the inner Width of the pagae
            let pageWidth: number = window.innerWidth;
            let styles: CSSStyleDeclaration = getComputedStyle(document.documentElement);

            let mainSize: number = parseInt(styles.getPropertyValue("--nyc-font-size"), 10);
            let minSize: number = parseInt(styles.getPropertyValue("--nyc-min-size"), 10);
            let maxSize: number = parseInt(styles.getPropertyValue("--nyc-max-size"), 10);
            let renderedSize: number = parseInt((pageWidth * (mainSize / 100)).toFixed(3));

            // obtain the nodes in the parent
            range.selectNodeContents(l)
            const r: number = range.getBoundingClientRect().width;

            // estimation in 'em' units
            let ordinalWidth: number = renderedSize < minSize ? r / minSize
                                       : renderedSize > maxSize ? r / maxSize
                                       : r / renderedSize;
                                       
                                       setWidth(ordinalWidth);
                                    }
                                }
                                
    function applyWidthForAnimationCues() {
        // apply the width to the --nyc-ordinals-width
        if (applyWidthViaCues) widthReferrer.value = width + "em";
    }

    const [width, setWidth] = useState(0);
    const [widthIdentifier, setWidthIdentifier] = useState<string>("w-1");
    const parentRef = useRef<HTMLSpanElement | null>(null);
    const { timeUnits, className } = props;
    let applyWidthViaCues: boolean = (cues.value >= 0 && cues.value < 10 && timeUnits === "days") ||
                                     (cues.value >= 10 && cues.value < 20 && timeUnits === "hours");

    let i = timeUnits === "days" ? 0
            : timeUnits === "hours" ? 1
            : timeUnits === "minutes" ? 2
            : 3;

    // let compressWidthSize = compressWidthViaTxtLength();
    let ordinalStyles: React.CSSProperties = {
        fontWeight: countdownWeights.value[i],
        width: width ? width + "em" : "auto"
    }

    useEffect(() => {
        const handleResizePage = () => initialiseWidthTrack();

        window.addEventListener("resize", handleResizePage);

        return () => window.removeEventListener("resize", handleResizePage);
    }, []);

    useLayoutEffect(() => {
        initialiseWidthTrack();

        setTimeout(() => {
            initialiseWidthTrack();            
        }, 100);

    }, []);

    useLayoutEffect(() => {
        const { d, h, m, s }: {[u: string]: number} = ctnset.value.auto[0];

        // evaluate time units when the width of ordinals is about to change.
        let pass: boolean = (timeUnits === "days" && [9, 10].includes(d)) ||
                            (timeUnits === "hours" && d === 0 && [9, 10].includes(h)) ||
                            (timeUnits === "minutes" && d === 0 && h === 0 && [9, 10].includes(m)) ||
                            (timeUnits === "seconds" && d === 0 && h === 0 && m === 0 && s < 10);

        if (applyWidthViaCues) applyWidthForAnimationCues();
        if (!pass) return;

        initialiseWidthTrack();
        setWidthIdentifier("w-2");

        // console.log(applyWidthViaCues);
    }, [props.children]);

    return (
        <nyc-ordinals
            ref={parentRef}
            style={ordinalStyles}
            className={`${className ?? ""} ${widthIdentifier}`.trim()}
            {...props}
        >
            { props.children }
        </nyc-ordinals>
    );
}


export default function NYCWidgets(props: NYCWidgetProps): React.JSX.Element {
    const [display, setDisplay] = useState(
        { days: true, hours: true, minutes: true, seconds: true }
    );

    useEffect(() => {
        setDisplay(() => ({
            days: ctnset.value.auto[0].d !== 0,
            hours: ctnset.value.auto[0].h !== 0,
            minutes: ctnset.value.auto[0].m !== 0,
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
                <div
                    id="nyc-frames"
                    className={ defineClassFrames() }
                    style={{"--nyc-ordinals-width": widthReferrer.value} as React.CSSProperties}
                >
                    {
                        // Days
                        (!checkExacts(0) === true || (cues.value >= 0 && display.days && ctnset.value.auto[0].h === 23)) &&
                        <>
                            <NYCOrdinalRoot
                                timeUnits="days"
                                onTransitionEnd={(e) => {
                                    if (e.propertyName === "opacity" && e.currentTarget.attributes.getNamedItem("timeunits")?.value === "days") {
                                        setDisplay(e => ({ ...e, days: false }));
                                    }
                                }}
                            >
                                { ctnset.value.auto[1].d }
                            </NYCOrdinalRoot>
                            <Separator kind="dot-middle" className="c-1" />
                        </>
                    }
                    {
                        // Hours
                        (!checkExacts(0, 0) === true || (cues.value >= 0 && display.hours && ctnset.value.auto[0].m === 59)) &&
                        <>
                            {/* <nyc-ordinals
                                timeUnits="hours"
                                style={{fontWeight: countdownWeights.value[1]}}
                                onTransitionEnd={(e) => {
                                    if (e.propertyName === "opacity" && e.currentTarget.attributes.getNamedItem("timeunits")?.value === "hours") {
                                        setDisplay(e => ({ ...e, hours: false }));
                                    }
                                }}
                            >
                                { ctnset.value.auto[1].h }
                            </nyc-ordinals> */}
                            <NYCOrdinalRoot
                                timeUnits="hours"
                                onTransitionEnd={(e) => {
                                    if (e.propertyName === "opacity" && e.currentTarget.attributes.getNamedItem("timeunits")?.value === "hours") {
                                        setDisplay(e => ({ ...e, hours: false }));
                                    }
                                }}
                            >
                                { ctnset.value.auto[1].h }
                            </NYCOrdinalRoot>
                            <Separator kind="dot-middle" className="c-2" />
                        </>
                    }
                    {
                        // Minutes
                        (!checkExacts(0, 0, 0) === true || (cues.value >= 0 && display.minutes)) &&
                        <>
                            {/* <nyc-ordinals timeUnits="minutes" style={{fontWeight: countdownWeights.value[2]}}>
                                { ctnset.value.auto[1].m }
                            </nyc-ordinals> */}

                            <NYCOrdinalRoot
                                timeUnits="minutes"
                                onTransitionEnd={(e) => {
                                    if (e.propertyName === "opacity" && e.currentTarget.attributes.getNamedItem("timeunits")?.value === "minutes") {
                                        setDisplay(e => ({ ...e, minutes: false }));
                                    }
                                }}
                            >
                                { ctnset.value.auto[1].m }
                            </NYCOrdinalRoot>

                            {
                                (!checkExacts(0, 0, 0) === true && !user.nyc.hideSeconds) &&
                                <Separator kind="dot-middle" className="c-3" />
                            }

                        </>
                    }

                    {
                        // Seconds
                        (!user.nyc.hideSeconds) &&
                        <>
                            {/* <nyc-ordinals timeUnits="seconds" style={{fontWeight: countdownWeights.value[3]}}>
                                { ctnset.value.auto[1].s }
                            </nyc-ordinals> */}
                            <NYCOrdinalRoot timeUnits="seconds">
                                { ctnset.value.auto[1].s }
                            </NYCOrdinalRoot>
                        </>
                    }
                </div>
            </div>
        </nyc-widgets>
    );
}