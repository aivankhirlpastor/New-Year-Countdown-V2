import React, { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type HTMLAttributes } from "react";
import type { NYCOrdinalAttributes, NYCWidgetAttributes } from "../types/custom-elements";
import { useSignals } from "@preact/signals-react/runtime";
import { signal } from "@preact/signals-react";
import { clock, user, countdownWeights, ctnset } from "../exports/frameworks";
import FrontCanva from "./canvas/FrontCanvas";
import { motion } from "motion/react";
import BackCanva from "./canvas/BackCanvas";
import { singularOccupation } from "../exports/constants";

interface NYCWidgetProps extends NYCWidgetAttributes {
    ref?: React.Ref<HTMLElement>;
}
interface NYCOrdinalProps extends NYCOrdinalAttributes { }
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

        }, 2000);
    }, 1000);

    setTimeout(() => {
        cues.value = -1;
    }, 7000);
}

// motion elements
const MotionWidget = motion.create(OrdinalYearDisplay);
const container = {
    hidden: {
        gap: "0em",
    },
    visible: {
        gap: "0.2em",
        transition: {
            staggerChildren: 0.1,
            duration: 2,
            delay: 0.25
        }
    }
};
const numeral = {
    hidden: {
        filter: "blur(0.3em)",
        opacity: 0,
        scale: 0.4,
        rotate: 45,
        bottom: "0.3em"
    },
    visible: {
        filter: "none",
        opacity: 1,
        scale: 1.2,
        rotate: 0,
        bottom: "0em"
    }
}


// give classes to frames via their cues
function defineSignsByCues(s: number) {
    const corecues = "startup";
    if (s % 10 === 0) return [corecues];

    switch (s) {
        case 1:
            return [corecues, "fall-ds"];
        case 2:
            return [corecues, "fall-ds", "drop"];
        case 11:
            return [corecues, "fall-ho"];
        case 12:
            return [corecues, "fall-ho", "drop"];
        case 11:
            return [corecues, "fall-ho"];
        case 12:
            return [corecues, "fall-ho", "drop"];
        case 21:
            return [corecues, "fall-mi"];
        case 22:
            return [corecues, "fall-mi", "drop"];
        default:
            return ["steady"];
    }
}


function cueAnimateOnWidth(): string {
    let passWidth = ""
    const { d, h, m, s }: { [u: string]: number } = ctnset.value.auto[0];

    // days turning from 10 to 9
    if (cues.value === 5) {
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
    }

    return passWidth;
}


// signals that the new year is about to approach
function minutePhrases() {
    let r: string[] = [];

    const { m, s } = ctnset.value.auto[0]

    // first index
    r[0] = (checkExacts(0, 0, 5, 0) || checkExacts(0, 0) && m === 4 && s > 55 ) ? "five-minutes"
        : (checkExacts(0, 0, 3, 0) || checkExacts(0, 0) && m === 2 && s > 55 ) ? "three-minutes"
        : (checkExacts(0, 0, 2, 0) || checkExacts(0, 0) && m === 1 && s > 48 ) ? "two-minutes"
        : checkExacts(0, 0, 0) || checkExacts(0, 0, 1, 0) ? "last-minute"
        : "";
    
    if (checkExacts(0, 0, 1, 0) || checkExacts(0, 0, 0) && s > 46) r.push("impulse-animation");
    if (checkExacts(0, 0, 0) && s <= 10) r.push(`lc-${s}`);

    // new year mechanics
    if (Number(clock.value.auto.month) === 1 && Number(clock.value.auto.date) === 1) r.push("lc-happy-new-year");
    if (Number(clock.value.auto.month) === 1 &&
        Number(clock.value.auto.date) === 1 &&
        Number(clock.value.auto.hr) === 0 &&
        Number(clock.value.auto.m) === 0 &&
        Number(clock.value.auto.s) < 10) r.push("cue-ny-anim");

    return r.join(" ").trim();
}


function defineClassFrames() {
    const c = [];

    c[0] = cueAnimateOnWidth();
    c[1] = defineSignsByCues(cues.value).join(" ");
    c[2] = minutePhrases();

    return c.join(" ").trim();
}


function startCues() {
    if (cues.value === -1) {
        if (checkExacts(1, 0, 0, 0) && !user.nyc.hideSeconds) {
            cues.value = 0;
            cueStartUp();

        } else if (checkExacts(0, 1, 0, 0)) {
            cues.value = 10;
            cueStartUp();

        } else if (checkExacts(0, 0, 1, 0)) {
            cues.value = 20;
            cueStartUp();

        } else if (
            checkExacts(10, 0, 0, 0) ||
            checkExacts(0, 10, 0, 0) ||
            checkExacts(0, 0, 10, 0)
        ) {
            cues.value = 5;

            setTimeout(() => {
                cues.value = -1;
            }, 5000);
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

    const openFlash = (ctnset.value.auto[0].d >= 1 && ctnset.value.auto[0].s % 2 === 0) ||
        (ctnset.value.auto[0].d === 0 && clock.value.auto.ms && Number(clock.value.auto.ms) < 500)
        ? "open" : "hide"


    // .trim() removes the trialling space.
    return (
        <div
            className={`sprr ${openFlash}`.concat(" ", props.className ?? "").trim()}>
            {separatorContext()}
        </div>
    );
}


function NYCOrdinalRoot(props: NYCOrdinalProps): React.JSX.Element {
    function initialiseWidthTrack() {
        // assign them to the parent ref
        const l = parentRef.current;
        const range = document.createRange();

        if (l) {
            // obtain the nodes in the parent
            range.selectNodeContents(l)
            const r: number = range.getBoundingClientRect().width;

            setWidth(r / (user.nyc.scale.value / 100));
        }
    }


    function applyWidthForAnimationCues() {
        // apply the width to the --nyc-ordinals-width
        if (applyWidthViaCues) widthReferrer.value = width + "px";
    }

    const [width, setWidth] = useState(0);
    const [widthIdentifier, setWidthIdentifier] = useState<string>("w-1");
    const parentRef = useRef<HTMLSpanElement | null>(null);
    const { timeUnits, className } = props;

    let applyWidthViaCues: boolean = (cues.value >= 0 && cues.value < 10 && timeUnits === "days") ||
        (cues.value >= 10 && cues.value < 20 && timeUnits === "hours") ||
        (cues.value >= 20 && cues.value < 30 && timeUnits === "minutes");

    let i = timeUnits === "days" ? 0
        : timeUnits === "hours" ? 1
            : timeUnits === "minutes" ? 2
                : 3;

    let ordinalStyles: React.CSSProperties = {
        fontWeight: countdownWeights.value[i],
        width: width ? width + "px" : "auto"
    }

    let burstOnLastMinute = checkExacts(0, 0, 0) &&
        ctnset.value.auto[0].s <= 10 &&
        Number(clock.value.auto.ms) < 250 ? "second-pulse" : "";
    
    useLayoutEffect(() => {
        const handleResizePage = () => initialiseWidthTrack();
        window.addEventListener("resize", handleResizePage);
        
        initialiseWidthTrack();
        setTimeout(() => initialiseWidthTrack(), 300);

        return () => window.removeEventListener("resize", handleResizePage);
    }, []);
    
    // main width tracking
    useLayoutEffect(() => {
        const { d, h, m }: { [u: string]: number } = ctnset.value.auto[0];

        // evaluate time units when the width of ordinals is about to change.
        let pass: boolean = (timeUnits === "days" && d === 9 && h === 23 && m === 59) ||
            (timeUnits === "hours" && d === 0 && h === 9 && m === 59) ||
            (timeUnits === "minutes" && d === 0 && h === 0 && m === 9);

        if (applyWidthViaCues) applyWidthForAnimationCues();
        if (!pass) return;

        initialiseWidthTrack();
        setWidthIdentifier("w-2");

    }, [props.children]);

    // triggers by day cues due to the minimum font shifts
    useLayoutEffect(() => {
        initialiseWidthTrack();
    }, [ctnset.value.auto && checkExacts(0, 23, 59, 53)]);

    return (
        <nyc-ordinals
            ref={parentRef}
            style={ordinalStyles}
            className={`${className ?? ""} ${widthIdentifier} ${burstOnLastMinute}`.trim()}
            {...props}
        >
            {props.children}
        </nyc-ordinals>
    );
}


function OrdinalYearDisplay(props: ComponentProps<"nyc-ordinals">) {
    const year = String(clock.value.auto.year);

    return (
        <nyc-ordinals
            className="year-display"
            ref={props.ref}
        >
            {
                // Separable characters from year
                [...year].map((v, ind) => (
                    // <span key={ind}>{v}</span>
                    <motion.span
                    style={{
                            animation: "inherit",
                            display: "inline-block",
                            fontFamily: "inherit",
                            fontSize: "inherit",
                            fontWeight: 600,
                            position: "relative",
                        }}
                        key={ind}
                        variants={numeral}
                        transition={{
                            type: "spring",
                            stiffness: 30,
                            damping: 6,
                            ease: "backIn"
                        }}
                    >
                        {v}
                    </motion.span>
                ))
            }
        </nyc-ordinals>
    );
}


export default function NYCWidgets(props: NYCWidgetProps): React.JSX.Element {
    const isNewYear: boolean = Number(clock.value.auto.month) === 1 && Number(clock.value.auto.date) <= 2;
    const [display, setDisplay] = useState(
        { days: true, hours: true, minutes: true, seconds: true }
    );

    const UIState = user.nyc.isFSSupported.value
        ? user.nyc.fullscreen.value
            ? `fullscreen ${!user.nyc.mouseInFs.isMoving.value && "pointer-idle"}`
            : ""
        : user.nyc.isUiHidden.value ? "hide-ui" : ""

    // props.ref

    const yearOrdinalMotion =
        Number(clock.value.auto.month) === 1 &&
        Number(clock.value.auto.date) === 1 &&
        Number(clock.value.auto.hr) === 0 &&
        Number(clock.value.auto.m) === 0 &&
        Number(clock.value.auto.s) < 10 &&
    {
        variants: container,
        initial: "hidden",
        animate: "visible"
    };

    useEffect(() => {
        setDisplay(() => ({
            days: ctnset.value.auto[0].d !== 0,
            hours: ctnset.value.auto[0].h !== 0,
            minutes: ctnset.value.auto[0].m !== 0,
            seconds: !isNewYear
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
        "--ctn-scale": user.nyc.scale.value / 100,

        // labels
        "--nyc-ord-lb-days": `"Day${(typeof ctnset.value.auto[1].d === "string" && !singularOccupation.includes(ctnset.value.auto[1].d) ? "s" : "")}"`.trim(),
        "--nyc-ord-lb-hours": `"Hour${(typeof ctnset.value.auto[1].h === "string" && !singularOccupation.includes(ctnset.value.auto[1].h) ? "s" : "")}"`.trim(),
        "--nyc-ord-lb-minutes": `"Minute${(typeof ctnset.value.auto[1].m === "string" && !singularOccupation.includes(ctnset.value.auto[1].m) ? "s" : "")}"`.trim(),
        "--nyc-ord-lb-seconds": `"Second${(typeof ctnset.value.auto[1].s === "string" && !singularOccupation.includes(ctnset.value.auto[1].s) ? "s" : "")}"`.trim()

    };

    return (
        <div id="nyc-container" className={UIState.trim()}>
            {
                // back canvas
                <BackCanva />
            }

            <nyc-widgets ref={props.ref} type={props.type} style={ctnRud as React.CSSProperties}>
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
                        <textarea name="nyc-label" placeholder="Type custom label here..."></textarea>
                    </div>
                    <div
                        id="nyc-frames"
                        className={defineClassFrames()}
                        style={{ "--nyc-ordinals-width": widthReferrer.value } as React.CSSProperties}
                    >
                        {
                            // Days
                            (!isNewYear && !checkExacts(0) === true || (cues.value >= 0 && display.days && ctnset.value.auto[0].h === 23)) &&
                            <>
                                <NYCOrdinalRoot
                                    timeUnits="days"
                                    onTransitionEnd={(e) => {
                                        if (e.propertyName === "opacity" && e.currentTarget.attributes.getNamedItem("timeunits")?.value === "days") {
                                            setDisplay(e => ({ ...e, days: false }));
                                        }
                                    }}
                                >
                                    {ctnset.value.auto[1].d}
                                </NYCOrdinalRoot>
                                <Separator kind="dot-middle" className="c-1" />
                            </>
                        }
                        {
                            // Hours
                            (!isNewYear && !checkExacts(0, 0) === true || (cues.value >= 0 && display.hours && ctnset.value.auto[0].m === 59)) &&
                            <>
                                <NYCOrdinalRoot
                                    timeUnits="hours"
                                    onTransitionEnd={(e) => {
                                        if (e.propertyName === "opacity" && e.currentTarget.attributes.getNamedItem("timeunits")?.value === "hours") {
                                            setDisplay(e => ({ ...e, hours: false }));
                                        }
                                    }}
                                >
                                    {ctnset.value.auto[1].h}
                                </NYCOrdinalRoot>
                                <Separator kind="dot-middle" className="c-2" />
                            </>
                        }
                        {
                            // Minutes
                            (!isNewYear && !checkExacts(0, 0, 0) === true || (cues.value >= 0 && display.minutes)) &&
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
                                    {ctnset.value.auto[1].m}
                                </NYCOrdinalRoot>

                            </>
                        }
                        {
                            // Seconds
                            (
                                (!user.nyc.hideSeconds || ctnset.value.auto[0].d === 0) && display.seconds
                            ) &&
                            <>
                                {
                                    (!isNewYear &&!checkExacts(0, 0, 0) === true && !user.nyc.hideSeconds || ctnset.value.auto[0].d === 0) &&
                                    <Separator kind="dot-middle" className="c-3" />
                                }
                                <NYCOrdinalRoot
                                    timeUnits="seconds"
                                    onAnimationEnd={(e) => {
                                        console.log(e);

                                        if (e.animationName === "drop-seconds-on-new-year") {
                                            setDisplay(e => ({ ...e, seconds: false }));
                                        }
                                    }}
                                    >
                                    {!isNewYear ? ctnset.value.auto[1].s : 0}
                                </NYCOrdinalRoot>
                                
                            </>
                        }
                        {
                            // Year Display
                            (isNewYear) && (
                                (yearOrdinalMotion) ?
                                <MotionWidget {...yearOrdinalMotion} />   
                                : <OrdinalYearDisplay />
                            )
                        }
                    </div>
                </div>
            </nyc-widgets>

            {
                // front canvas
                checkExacts(0, 0, 0) || isNewYear && Number(clock.value.auto.s) < 14 ?
                <FrontCanva />
                : null
            }
        </div>
    );
}