import type { DetailedHTMLProps, HTMLAttributes } from "react";

// interface block defines the customised HTML tag's attributes
interface NYCWidgetAttributes extends React.HTMLAttributes<HTMLElement> {
    type?: string;
}

interface NYCOrdinalAttributes extends React.HTMLAttributes<HTMLElement> {
    timeUnits?: "days" | "hours" | "minutes" | "seconds";
}

// (property) JSX.IntrinsicElements.span: React.DetailedHTMLProps<React.HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>

// define the IntrinsicElement for React 18+ / Vite
declare module "react/jsx-runtime" {
    namespace JSX {
        interface IntrinsicElements {
            "nyc-widgets": React.DetailedHTMLProps<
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
            "nyc-ordinals": React.DetailedHTMLProps<
                NYCOrdinalAttributes,
                HTMLElement
            >;
            "nyc-editor-bar": React.DetailedHTMLProps<
                React.HTMLAttributes<HTMLElement>,
                HTMLElement
            >;
        }
    }
}