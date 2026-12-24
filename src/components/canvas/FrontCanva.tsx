import { useEffect, useRef, useState } from "react";

interface FrontCanvaDimension {
    width: number;
    height: number;
}

function FrontCanva(): React.JSX.Element {
    const [ dimension, setDimension ] = useState<FrontCanvaDimension>({ width: 0, height: 0 });
    const frontcanvaRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        // canvas assembly
        var canvas = frontcanvaRef.current;
        var ctx = canvas?.getContext("2d");

        // inexisting ctx
        if (!canvas || !ctx) return;

        // Handling high-definition display with dpr
        var dpr = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        setDimension({ width: window.innerWidth, height: window.innerHeight });

        console.log("TEST LOG", dimension);
    }, []);

    return (
        <canvas
            ref={frontcanvaRef}
            // style={{
            //     width: dimension.width + "px",
            //     height: dimension.height + "px"
            // }}
            
        />
    );
}

export default FrontCanva;