export const easings = {
    "easeOut": (t: number) => 1 - (1 - t) * (1 - t),
    "easeIn": (t: number) => t * t
};

export function randomRange(min: number, max: number, preserveDecimals: boolean = false): number {
    if (preserveDecimals) return Math.random() * (max - min) + min;
    return Math.floor(Math.random() * (max + 1 - min) + min);
}

// glow particles
export function glowSprite(colour: string, r: number): HTMLCanvasElement | undefined {
    const spr = document.createElement("canvas");
    const size = r * 2;
    spr.width = size;
    spr.height = size;

    const sctx = spr.getContext("2d");
    const gradient = sctx?.createRadialGradient(r, r, 0, r, r, r);

    if (sctx !== null && gradient !== undefined) {
        /* hot white core */
        gradient?.addColorStop(0, "#FFFFFFE6");
    
        /* vibrant inner glow */
        gradient?.addColorStop(0.2, colour);
    
        /* outerior fade */
        gradient?.addColorStop(1, "#00000000");
    
        sctx.fillStyle = gradient;
        sctx.fillRect(0, 0, size, size);

        // return a ready-composed, prerendered canvas
        return spr;
    };

    // none if nothing
    return undefined;
}