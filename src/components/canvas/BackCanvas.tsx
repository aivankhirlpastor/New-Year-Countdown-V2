import { useEffect, useRef } from "react"
import { BackCanvas, CanvasEngine, Particle } from "../../classes/classes";
import { easings, glowSprite, randomRange } from "../../exports/utils";
import { clock } from "../../exports/frameworks";


function BackCanva(): React.JSX.Element {
    const backcanvaRef = useRef<HTMLCanvasElement | null>(null);
    const backcanvaEngineRef = useRef<BackCanvas | null>(null);

    useEffect(() => {
        var j = -1;
        var drawBuffer = false;
        var canvas = backcanvaRef?.current;

        if (!canvas) return;

        let particleInterval: ReturnType<typeof setInterval> | undefined = undefined; 
        const particleCelebration = () => {
            engine.particles.push(new Particle(
                Math.random() * window.innerWidth, 100 + randomRange(-150, 100), 3, "#FFFFFF11", 0.01,
                {
                    x: 0, y: 0
                }, "gradualDescend", glowSprite("#FFFFFF66", 3)
            ));
        };

        // offscreen canvas buffer
        const trailBuffer = new CanvasEngine(document.createElement("canvas"), "image", false);
        trailBuffer.setLoop(() => {
            const btx = trailBuffer.ctx;

            btx.globalCompositeOperation = "destination-out";
            btx.fillStyle = "rgba(0, 0, 0, 0.20)";
            btx.fillRect(0, 0, trailBuffer.maincanvas.width, trailBuffer.maincanvas.height);
            btx.globalCompositeOperation = "lighter";
        });

        const engine = new BackCanvas(canvas);
        engine.setLoop(() => {

            if (drawBuffer) engine.ctx.drawImage(trailBuffer.maincanvas, 0, 0);

            // spawning fireworks
            if (Number(clock.value.auto.month) === 1 && Number(clock.value.auto.date) <= 2 && !engine.isNewYear) {
                engine.isNewYear = true;

                setTimeout(() => {
                    engine.launchFireworks(window.innerWidth / 4, 489, 1, "#4180e6", "30%");
                    
                    setTimeout(() => {
                        engine.launchFireworks(window.innerWidth / 2, 489, 1, "#e6df5e", "25%");

                        setTimeout(() => {
                            engine.launchFireworks((window.innerWidth * 3) / 4, 489, 1, "#5ee6b4", "40%");
                        }, 250);
                    }, 250);
                    
                }, 250);

                setTimeout(() => {
                    particleInterval = setInterval(particleCelebration, 350);
                }, 5000);

                // prevents fainted pixel
                setTimeout(() => {
                    trailBuffer.destroy();
                    drawBuffer = false;
                }, 15000);
            }

            // utilise loop for launching fireworks
            engine.trailFireworks.forEach((p, i) => {
                if (p.y > p.maxAltitude) {
                    p.update();
                    p.draw(engine.ctx);
                } else {
                    j++; /* adds to access other indexes */
                    engine.trailFireworks.splice(i, 1);
                    
                    // firework effect
                    const counts = 100;
                    
                    // dealing with two shells: inner, outer
                    const angleIncrement = Math.PI * 2 / counts; /* full angle of circle */

                    for (let i = 0; i < counts * 2; i++) {
                        const pl = i % counts;
                        const shellShape = [
                            [[1.5, 1], [randomRange(0.75, 1, true), randomRange(0.5, 1, true)]],
                            [[1, 0.8], [randomRange(0.8, 1, true), randomRange(0.5, 1, true)]],
                            [[1, 0.75], [randomRange(0.8, 1, true), randomRange(0.5, 1, true)]]
                        ];

                        const shellShapeVelocity = [
                            [5, randomRange(0.8, 3, true), 5, randomRange(0.8, 3, true)],
                            [5, randomRange(0.75, 4, true), 1, randomRange(0.75, 4, true)],
                            [2.5, randomRange(1, 4, true), 2.5, randomRange(1, 4, true)],
                        ]
                        
                        const shell = Math.floor(i / counts) === 0 ? "outer" : "inner";
                        const rd = shell === "outer" ? shellShape[j][0][0] : shellShape[j][0][1];
                        const alpha = shell === "outer"
                            ? shellShape[j][1][0]
                            : shellShape[j][1][1]

                        const v = {
                            x: shell === "outer"
                                ? Math.cos(angleIncrement * pl) * shellShapeVelocity[j][0] * 1.2
                                : Math.cos(angleIncrement * pl) * shellShapeVelocity[j][1] * 1.2,
                            y: shell === "outer"
                                ? Math.sin(angleIncrement * pl) * shellShapeVelocity[j][2] * 1.2
                                : Math.sin(angleIncrement * pl) * shellShapeVelocity[j][3] * 1.2,
                        };
                        
                        engine.particles.push(new Particle(
                            p.x, p.y, rd, p.colour, alpha, v, "light", glowSprite(p.colour, 8)
                        ));
                    }
                }

                // emit particles
                for (let t = 0; t < 3; t++) {
                    engine.particles.push(new Particle(
                        p.x, p.y, 1, "orange", 0.5,
                        {
                            x: randomRange(-2, 2, true),
                            y: randomRange(10, 15, true)
                        }
                    ));
                }
            });

            // also controls the Particles for the BackCanvas
            engine.particles.forEach((e, i) => {
                if (e.alpha > 0) {
                    e.update();
                    e.draw(engine.ctx, "includeGlow");
                    e.draw(trailBuffer.ctx, "excludeGlow");
                } else {
                    engine.particles.splice(i, 1);
                }
            });

        });

        
        backcanvaEngineRef.current = engine;
        console.log(engine.isNewYear);
        
        engine.initialise();
        trailBuffer.initialise();
        
        // setting up
        drawBuffer = !engine.isNewYear;
        if (engine.isNewYear) particleInterval = setInterval(particleCelebration, 350);

        return () => {
            engine.destroy();
            trailBuffer.destroy();

            if (particleInterval) clearInterval(particleInterval);
        };
    }, []);  

    // const i = new BackCanvas()

    return <canvas ref={backcanvaRef}></canvas>
}

export default BackCanva;