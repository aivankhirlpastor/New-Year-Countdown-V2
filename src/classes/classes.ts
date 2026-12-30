import { clock } from "../exports/frameworks";
import { easings, randomRange } from "../exports/utils";

export class ServerFetchTimeError extends Error {
    constructor(message: string) {
        super();

        this.message = message;
    }
}

type ParticleTypeBehaviour =
    "light" | "gravityControlled" | "gradualDescend" | "never";

// Particles
export class Particle {
    x: number;
    y: number;
    initX: number;
    initY: number;
    radius: number;
    colour: string;
    alpha: number;
    velocity: { x: number; y: number; };
    type: ParticleTypeBehaviour = "light";
    timestamp: number = performance.now();
    glow: HTMLCanvasElement | null = null;

    friction: number = 0.97;
    gravity: number = 0.97;

    constructor(
        x: number,
        y: number,
        radius: number,
        colour: string,
        alpha: number,
        velocity: { x: number; y: number; },
        behaviourtype?: ParticleTypeBehaviour,
        glow?: HTMLCanvasElement
    ) {
        this.x = x;
        this.y = y;
        this.initX = x;
        this.initY = y;
        this.radius = radius;
        this.colour = colour;
        this.alpha = alpha
        this.velocity = velocity;

        if (behaviourtype !== undefined) this.type = behaviourtype;
        if (glow !== undefined) this.glow = glow;
    }

    get opacity(): number {
        return Math.max(0, this.alpha);
    }

    private velocityEstimation(): [number, number] {
        if (this.type === "light") {
            return [
                (this.velocity.x * this.friction) + (Math.random() * (0.01 - (-0.01)) + -0.01),
                (this.velocity.y * this.gravity) + 0.01
            ];
        } else {
            return [
                (this.velocity.x * 0.99) + (Math.random() * (0.02 - (-0.02)) + -0.02),
                this.velocity.y + 0.03
            ];
        }
    }

    public configPhysics(
        friction: number,
        gravity: number,
    ): void {
        this.friction = friction;
        this.gravity = gravity;
    }

    draw(ctx: CanvasRenderingContext2D, glow?: "excludeGlow" | "includeGlow"): void {
        try {
            ctx.save();
            ctx.beginPath();
            ctx.globalAlpha = this.opacity;
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.colour;
            ctx.fill();
            ctx.closePath();

            if (this.glow && glow === "includeGlow") {
                const sz = this.glow.width * this.radius;
                ctx.drawImage(this.glow, this.x - sz / 2, this.y - sz / 2, sz, sz);
            }

            ctx.restore();

        } catch (e) {
            if (e instanceof Error) {
                console.error("An error has occurred during an attempt to draw:", e);
            } else {
                console.error(e);
            }
        }
    }

    update(): void {
        try {
            // a particle, whose type behaviour is "never", may require specialised own loop if needed to animate.
            if (this.type !== "never" && this.type !== "gradualDescend") {
                // update something...
                [this.velocity.x, this.velocity.y] = this.velocityEstimation();
                this.x += this.velocity.x;
                this.y += this.velocity.y;
                this.alpha -= 0.0025;

            } else if (this.type === "gradualDescend") {
                const tm = this.timestamp / 1000;
                const current = performance.now() / 1000;

                const opacity = current - tm < 5 ? 1 * ((current - tm) / 5) :
                    current - tm >= 5 && current - tm < 30 ? 1 - easings.easeIn((current - tm) / 25)
                    : 0;

                this.alpha = opacity;                
                this.y += 0.4;
                this.x = this.initX + (Math.cos(current - tm) * 5);
            }
        } catch (updateError) {
            if (updateError instanceof Error) {
                console.error("An error has occurred during an attempt to update:", updateError);
            } else {
                console.error(updateError);
            }
        }
    }
}

export class TrailFireworks {
    y: number = window.innerHeight;
    private initialY: number = window.innerHeight;
    private distance: number;
    private timestamp: number = performance.now();
    private time: number;

    x: number;
    radius: number;
    colour: string;
    dy: number;
    glow: HTMLCanvasElement | null = null;

    // measured in pixels; percentage for string
    maxAltitude: number = 12;

    constructor(
        x: number,
        dy: number,
        radius: number,
        colour: string,
        maxAltitide?: number | string,
        glow?: HTMLCanvasElement,
    ) {
        this.x = x;
        this.dy = dy;
        this.radius = radius
        this.colour = colour;
        
        // max altitude
        if (typeof maxAltitide === "string") {
            const n = parseFloat(maxAltitide);

            this.maxAltitude = maxAltitide.charAt(maxAltitide.length - 1) === "%"
                ? window.innerHeight * (n / 100)
                : n
        } else if (typeof maxAltitide === "number") {
            this.maxAltitude = maxAltitide;
        }

        // distance in pixels
        this.distance = this.initialY - this.maxAltitude;

        // time in seconds
        this.time = this.distance / dy;

        // glow emission
        if (glow !== undefined) this.glow = glow;

        // console.log(this.timestamp);
    }

    draw(ctx: CanvasRenderingContext2D, glow?: "excludeGlow" | "includeGlow"): void {
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.colour;
        ctx.fill();
        ctx.closePath();

        if (this.glow && glow === "includeGlow") {
            const sz = this.glow.width * this.radius;
            ctx.drawImage(this.glow, this.x - sz / 2, this.y - sz / 2, sz, sz);
        }
        
        ctx.restore();

        // console.log(this.time);
        // console.log(this.timestamp);
    }

    update(): void {
        const tick = (((performance.now() / 1000) - (this.timestamp / 1000)) / this.time);
        /* math min avoids the launcher to descend */
        const maps = Math.min(tick, 1);

        this.y = Math.max(this.initialY - (this.distance * easings.easeOut(maps)), this.maxAltitude);
    }
}

type CanvaConnector = "image" | "dom";

// Canvas Engine
export class CanvasEngine {
    protected animationFrame: number | null = null;
    protected canvas: HTMLCanvasElement;
    protected c: CanvasRenderingContext2D;
    private loopFx: () => void = () => {};
    private clearRect: boolean;
    private connector: CanvaConnector;

    constructor(canvas: HTMLCanvasElement, connector: CanvaConnector = "dom", clearRect: boolean = true) {
        this.canvas = canvas;
        this.clearRect = clearRect;
        this.connector = connector;
        
        const checkForCtx = canvas.getContext("2d");
        
        if (checkForCtx) {
            this.c = checkForCtx;
            this.resizeCanva();
            
            // handle resizes of the window
            window.addEventListener("resize", this.resizeCanva);

            // bind only for extending the methods
            this.setLoop = this.setLoop.bind(this);
            this.initialise = this.initialise.bind(this);
            this.stop = this.stop.bind(this);
            this.destroy = this.destroy.bind(this);
        } else {
            throw new Error("Cannot read the canvas for context.");
        }
    }

    get ctx(): CanvasRenderingContext2D {
        return this.c;
    }

    get maincanvas(): HTMLCanvasElement {
        return this.canvas;
    }

    private obtainDimension(): [number, number, "window" | "bound"] {
        const r = this.canvas.getBoundingClientRect();

        if (r.width !== 0 && r.height !== 0) {
            return [r.width, r.height, "bound"];
        } else {
            console.warn("The canva was not mounted on the DOM, so the dimension of the window will be utilised.");

            return [window.innerWidth, window.innerHeight, "window"];
        }
    }

    // "private": fx that can only be accessed internally (i.e. access inside this class scope).
    private loop = () => {
        // fill sector
        if (this.clearRect) this.c.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // looping section
        this.loopFx();
        this.animationFrame = requestAnimationFrame(this.loop);
    }

    private resizeCanva = () => {
        const [w, h, area] = this.obtainDimension();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;

        if (area === "bound") {
            // ignores window element if it is not in the DOM.
            this.c.setTransform(dpr, 0, 0, dpr, 0, 0);

        } else if (area === "window" && this.connector === "dom") {
            // bounds the scale of dpr if the canva is attached to the DOM.
            this.c.scale(dpr, dpr);
        }
        // console.log("resizing", this.canvas);
    }

    // CONTROLS
    public setLoop(runner: () => void): void {
        this.loopFx = runner;
    }

    public initialise(): void {
        if (this.animationFrame !== null) return;

        // begin looping by requesting for animation frame.
        this.loop();
    }
    
    // "public": fx that can be accessed outside this class scope.
    public stop(): void {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    }

    public destroy(): void {
        this.stop();
        window.removeEventListener("resize", this.resizeCanva);
    }
}

export class FrontCanvas extends CanvasEngine {
    isNewYear: boolean = false;
    particles: Particle[] = [];

    override initialise(): void {
        this.isNewYear = Number(clock.value.auto.month) === 1 && Number(clock.value.auto.date) <= 2

        super.initialise();
        // add some codes below...

    }

    override destroy(): void {
        super.destroy(); /* calls the original destroy Fx from 'CanvasEngine' class */
        // add some codes below...
        this.particles = [];
    }
}

export class BackCanvas extends CanvasEngine {
    isNewYear: boolean = false;
    particles: Particle[] = [];
    public trailFireworks: TrailFireworks[] = []; /* upon exact hit to zero */
    public launchFireworks(
        x: number,
        dy: number,
        radius: number,
        colour: string,
        maxAltitide: number | string,
        glow?: HTMLCanvasElement
    ) {
        this.trailFireworks.push(new TrailFireworks(
            x, dy, radius, colour, maxAltitide, glow
        ));
    }

    override initialise(): void {
        this.isNewYear = Number(clock.value.auto.month) === 1 && Number(clock.value.auto.date) <= 2

        super.initialise();
    }

    override destroy(): void {
        super.destroy();
    }
}

// const j = new FrontCanvas(document.createElement("canvas"));

// j.initialise();
