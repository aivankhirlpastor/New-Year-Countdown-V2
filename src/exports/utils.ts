export function randomRange(min: number, max: number, preserveDecimals: boolean = false): number {
    if (preserveDecimals) return Math.random() * (max - min) + min;
    return Math.floor(Math.random() * (max + 1 - min) + min);
}