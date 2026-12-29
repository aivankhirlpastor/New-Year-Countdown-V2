import type { DetailedHTMLProps, HTMLAttributes } from "react";

// interface block defines the customised HTML tag's attributes
interface NYCWidgetAttributes extends HTMLAttributes<HTMLElement> {
    type?: string;
}

interface NYCOrdinalAttributes extends HTMLAttributes<HTMLElement> {
    timeUnits?: "days" | "hours" | "minutes" | "seconds";
}

// define the IntrinsicElement for React 18+ / Vite
declare module "react/jsx-runtime" {
    namespace JSX {
        interface IntrinsicElements {
            "nyc-widgets": DetailedHTMLProps<
                NYCWidgetAttributes,
                HTMLElement
            >;
            // "nyc-days": DetailedHTMLProps<
            //     HTMLAttributes<HTMLElement>,
            //     HTMLElement
            // >;
            // "nyc-hours": DetailedHTMLProps<
            //     HTMLAttributes<HTMLElement>,
            //     HTMLElement
            // >;
            // "nyc-minutes": DetailedHTMLProps<
            //     HTMLAttributes<HTMLElement>,
            //     HTMLElement
            // >;
            // "nyc-seconds": DetailedHTMLProps<
            //     HTMLAttributes<HTMLElement>,
            //     HTMLElement
            // >;
            "nyc-ordinals": DetailedHTMLProps<
                NYCOrdinalAttributes,
                HTMLElement
            >;
            "nyc-editor-bar": DetailedHTMLProps<
                HTMLAttributes<HTMLElement>,
                HTMLElement
            >;
        }
    }
}